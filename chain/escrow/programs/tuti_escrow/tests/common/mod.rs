//! Shared test setup: a fresh in-memory Solana with the program, a test currency
//! with 2 decimals (like centavos) and keys generated on the spot (never saved).
#![allow(dead_code)]

use anchor_lang::{
    prelude::{Clock, Pubkey},
    solana_program::{instruction::Instruction, system_program},
    AccountDeserialize, InstructionData, ToAccountMetas,
};
use litesvm::LiteSVM;
use litesvm_token::{get_spl_account, CreateAccount, CreateMint, MintTo};
use solana_keypair::Keypair;
use solana_message::{Message, VersionedMessage};
use solana_signer::Signer;
use solana_transaction::versioned::VersionedTransaction;
use tuti_escrow::{state::*, ConfigParams};

pub const DAY: i64 = 86_400;
/// Bs 280,00 in centavos.
pub const PRICE: u64 = 28_000;
/// 0.5 % of Bs 280 = Bs 1,40.
pub const FEE: u64 = 140;
pub const TOTAL: u64 = PRICE + FEE;

pub struct World {
    pub svm: LiteSVM,
    pub admin: Keypair,
    pub operator: Keypair,
    pub fee_owner: Keypair,
    pub arbiter_a: Keypair,
    pub arbiter_b: Keypair,
    pub buyer: Keypair,
    pub seller: Keypair,
    pub mint: Pubkey,
    pub operator_tokens: Pubkey,
    pub buyer_tokens: Pubkey,
    pub seller_tokens: Pubkey,
    pub fee_tokens: Pubkey,
    pub config: Pubkey,
}

pub fn pda(seeds: &[&[u8]]) -> Pubkey {
    Pubkey::find_program_address(seeds, &tuti_escrow::id()).0
}

pub fn escrow_pda(order_key: &[u8; 32]) -> Pubkey {
    pda(&[tuti_escrow::ESCROW_SEED, order_key])
}

pub fn vault_pda(escrow: &Pubkey) -> Pubkey {
    pda(&[tuti_escrow::VAULT_SEED, escrow.as_ref()])
}

impl World {
    pub fn new() -> Self {
        let mut svm = LiteSVM::new();
        let bytes = include_bytes!(concat!(env!("CARGO_TARGET_TMPDIR"), "/../deploy/tuti_escrow.so"));
        svm.add_program(tuti_escrow::id(), bytes).unwrap();

        let admin = Keypair::new();
        let operator = Keypair::new();
        let fee_owner = Keypair::new();
        let arbiter_a = Keypair::new();
        let arbiter_b = Keypair::new();
        let buyer = Keypair::new();
        let seller = Keypair::new();
        for k in [&admin, &operator, &arbiter_a, &arbiter_b, &buyer, &seller] {
            svm.airdrop(&k.pubkey(), 10_000_000_000).unwrap();
        }

        let mint = CreateMint::new(&mut svm, &operator).decimals(2).send().unwrap();
        let operator_tokens = CreateAccount::new(&mut svm, &operator, &mint).owner(&operator.pubkey()).send().unwrap();
        let buyer_tokens = CreateAccount::new(&mut svm, &operator, &mint).owner(&buyer.pubkey()).send().unwrap();
        let seller_tokens = CreateAccount::new(&mut svm, &operator, &mint).owner(&seller.pubkey()).send().unwrap();
        let fee_tokens = CreateAccount::new(&mut svm, &operator, &mint).owner(&fee_owner.pubkey()).send().unwrap();
        MintTo::new(&mut svm, &operator, &mint, &operator_tokens, 10_000_000).send().unwrap();

        let config = pda(&[tuti_escrow::CONFIG_SEED]);
        let mut w = World {
            svm, admin, operator, fee_owner, arbiter_a, arbiter_b, buyer, seller,
            mint, operator_tokens, buyer_tokens, seller_tokens, fee_tokens, config,
        };
        let params = w.params(50);
        let ix = Instruction::new_with_bytes(
            tuti_escrow::id(),
            &tuti_escrow::instruction::InitializeConfig { params }.data(),
            tuti_escrow::accounts::InitializeConfig {
                admin: w.admin.pubkey(),
                config: w.config,
                mint: w.mint,
                system_program: system_program::ID,
            }
            .to_account_metas(None),
        );
        let admin = w.admin.insecure_clone();
        w.send(ix, &[&admin]).unwrap();
        w
    }

    pub fn params(&self, fee_bps: u16) -> ConfigParams {
        ConfigParams {
            operator: self.operator.pubkey(),
            fee_owner: self.fee_owner.pubkey(),
            fee_bps_per_side: fee_bps,
            handover_secs: 5 * DAY,
            appeal_secs: 3 * DAY,
            arbiters: [self.arbiter_a.pubkey(), self.arbiter_b.pubkey(), Pubkey::default()],
        }
    }

    /// Sends one instruction; the server (operator) always pays the network cost.
    pub fn send(&mut self, ix: Instruction, signers: &[&Keypair]) -> Result<(), String> {
        let payer = self.operator.insecure_clone();
        let mut all: Vec<&Keypair> = vec![&payer];
        for s in signers {
            if s.pubkey() != payer.pubkey() {
                all.push(s);
            }
        }
        self.svm.expire_blockhash();
        let msg = Message::new_with_blockhash(&[ix], Some(&payer.pubkey()), &self.svm.latest_blockhash());
        let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), &all).unwrap();
        self.svm.send_transaction(tx).map(|_| ()).map_err(|e| format!("{:?}", e.meta.logs))
    }

    pub fn open(&mut self, order_key: [u8; 32]) -> Result<(), String> {
        let escrow = escrow_pda(&order_key);
        let ix = Instruction::new_with_bytes(
            tuti_escrow::id(),
            &tuti_escrow::instruction::OpenEscrow {
                order_key,
                buyer: self.buyer.pubkey(),
                seller: self.seller.pubkey(),
                price: PRICE,
                shipping: 0,
            }
            .data(),
            tuti_escrow::accounts::OpenEscrow {
                operator: self.operator.pubkey(),
                config: self.config,
                mint: self.mint,
                source: self.operator_tokens,
                escrow,
                vault: vault_pda(&escrow),
                token_program: anchor_spl::token::ID,
                system_program: system_program::ID,
            }
            .to_account_metas(None),
        );
        let op = self.operator.insecure_clone();
        self.send(ix, &[&op])
    }

    pub fn settle_accounts(&self, order_key: &[u8; 32], signer: Pubkey) -> Vec<anchor_lang::prelude::AccountMeta> {
        let escrow = escrow_pda(order_key);
        tuti_escrow::accounts::Settle {
            signer,
            config: self.config,
            mint: self.mint,
            escrow,
            vault: vault_pda(&escrow),
            buyer_account: self.buyer_tokens,
            seller_account: self.seller_tokens,
            fee_account: self.fee_tokens,
            operator: self.operator.pubkey(),
            token_program: anchor_spl::token::ID,
        }
        .to_account_metas(None)
    }

    pub fn settle(&mut self, order_key: &[u8; 32], data: Vec<u8>, who: &Keypair) -> Result<(), String> {
        let ix = Instruction::new_with_bytes(tuti_escrow::id(), &data, self.settle_accounts(order_key, who.pubkey()));
        self.send(ix, &[who])
    }

    pub fn act(&mut self, order_key: &[u8; 32], data: Vec<u8>, who: &Keypair) -> Result<(), String> {
        let ix = Instruction::new_with_bytes(
            tuti_escrow::id(),
            &data,
            tuti_escrow::accounts::Act { signer: who.pubkey(), config: self.config, escrow: escrow_pda(order_key) }
                .to_account_metas(None),
        );
        self.send(ix, &[who])
    }

    pub fn balance(&self, account: &Pubkey) -> u64 {
        get_spl_account::<litesvm_token::spl_token::state::Account>(&self.svm, account).unwrap().amount
    }

    pub fn escrow(&self, order_key: &[u8; 32]) -> Escrow {
        let acc = self.svm.get_account(&escrow_pda(order_key)).unwrap();
        Escrow::try_deserialize(&mut acc.data.as_slice()).unwrap()
    }

    pub fn vault_exists(&self, order_key: &[u8; 32]) -> bool {
        self.svm
            .get_account(&vault_pda(&escrow_pda(order_key)))
            .map(|a| a.lamports > 0)
            .unwrap_or(false)
    }

    /// Moves the clock forward, like waiting days.
    pub fn wait(&mut self, secs: i64) {
        let mut clock: Clock = self.svm.get_sysvar();
        clock.unix_timestamp += secs;
        self.svm.set_sysvar(&clock);
    }
}

pub fn key(n: u8) -> [u8; 32] {
    [n; 32]
}

pub fn clone(k: &Keypair) -> Keypair {
    k.insecure_clone()
}
