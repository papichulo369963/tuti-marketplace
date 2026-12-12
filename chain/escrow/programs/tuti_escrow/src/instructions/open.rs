use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, TransferChecked};

use crate::{constants::*, error::EscrowError, state::*};

#[derive(Accounts)]
#[instruction(order_key: [u8; 32])]
pub struct OpenEscrow<'info> {
    /// The Tuti server: pays network costs and moves the buyer's money in.
    #[account(mut)]
    pub operator: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump, has_one = operator @ EscrowError::Unauthorized, has_one = mint)]
    pub config: Account<'info, Config>,
    pub mint: Account<'info, Mint>,
    /// Where the buyer's payment is waiting (the server's account).
    #[account(mut, token::mint = mint, token::authority = operator)]
    pub source: Box<Account<'info, TokenAccount>>,
    #[account(
        init, payer = operator, space = 8 + Escrow::INIT_SPACE,
        seeds = [ESCROW_SEED, order_key.as_ref()], bump
    )]
    pub escrow: Box<Account<'info, Escrow>>,
    #[account(
        init, payer = operator,
        seeds = [VAULT_SEED, escrow.key().as_ref()], bump,
        token::mint = mint, token::authority = escrow
    )]
    pub vault: Box<Account<'info, TokenAccount>>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

/// Fee for one side, rounded half up: same rule as the server (services/api/app/domain/money.py).
pub fn fee_for(price: u64, bps: u16) -> Result<u64> {
    let raw = (price as u128)
        .checked_mul(bps as u128)
        .and_then(|v| v.checked_add((BPS_DENOMINATOR / 2) as u128))
        .ok_or(EscrowError::Overflow)?;
    Ok((raw / BPS_DENOMINATOR as u128) as u64)
}

pub fn handle_open(
    ctx: Context<OpenEscrow>,
    order_key: [u8; 32],
    buyer: Pubkey,
    seller: Pubkey,
    price: u64,
    shipping: u64,
) -> Result<()> {
    require!(price > 0, EscrowError::ZeroPrice);
    require_keys_neq!(buyer, seller, EscrowError::SameParty);

    let config = &ctx.accounts.config;
    let fee = fee_for(price, config.fee_bps_per_side)?;
    let total = price
        .checked_add(fee)
        .and_then(|v| v.checked_add(shipping))
        .ok_or(EscrowError::Overflow)?;
    let now = Clock::get()?.unix_timestamp;

    let escrow = &mut ctx.accounts.escrow;
    escrow.order_key = order_key;
    escrow.buyer = buyer;
    escrow.seller = seller;
    escrow.mint = config.mint;
    escrow.price = price;
    escrow.shipping = shipping;
    escrow.fee_per_side = fee;
    escrow.total = total;
    escrow.status = Status::Funded;
    escrow.opened_at = now;
    escrow.handover_deadline = now.checked_add(config.handover_secs).ok_or(EscrowError::Overflow)?;
    escrow.decision = None;
    escrow.decided_by = Pubkey::default();
    escrow.appeal_deadline = 0;
    escrow.appealed = false;
    escrow.final_outcome = None;
    escrow.bump = ctx.bumps.escrow;
    escrow.vault_bump = ctx.bumps.vault;

    token::transfer_checked(
        CpiContext::new(
            Token::id(),
            TransferChecked {
                from: ctx.accounts.source.to_account_info(),
                mint: ctx.accounts.mint.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
                authority: ctx.accounts.operator.to_account_info(),
            },
        ),
        total,
        ctx.accounts.mint.decimals,
    )
}
