use anchor_lang::prelude::*;
use anchor_spl::token::{self, CloseAccount, Mint, Token, TokenAccount, TransferChecked};

use crate::{constants::*, error::EscrowError, instructions::dispute::check_outcome, state::*};

/// Every step that pays money out of the vault uses the same accounts.
#[derive(Accounts)]
pub struct Settle<'info> {
    /// Who asks for this step; each step checks who may.
    pub signer: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Box<Account<'info, Config>>,
    #[account(address = config.mint)]
    pub mint: Box<Account<'info, Mint>>,
    #[account(mut, seeds = [ESCROW_SEED, escrow.order_key.as_ref()], bump = escrow.bump)]
    pub escrow: Box<Account<'info, Escrow>>,
    #[account(mut, seeds = [VAULT_SEED, escrow.key().as_ref()], bump = escrow.vault_bump)]
    pub vault: Box<Account<'info, TokenAccount>>,
    #[account(mut, token::mint = mint, constraint = buyer_account.owner == escrow.buyer @ EscrowError::WrongOwner)]
    pub buyer_account: Box<Account<'info, TokenAccount>>,
    #[account(mut, token::mint = mint, constraint = seller_account.owner == escrow.seller @ EscrowError::WrongOwner)]
    pub seller_account: Box<Account<'info, TokenAccount>>,
    #[account(mut, token::mint = mint, constraint = fee_account.owner == config.fee_owner @ EscrowError::WrongOwner)]
    pub fee_account: Box<Account<'info, TokenAccount>>,
    /// Gets back the small deposit the vault needed; always the server.
    /// CHECK: only receives lamports; address is checked against the config.
    #[account(mut, address = config.operator @ EscrowError::WrongOwner)]
    pub operator: UncheckedAccount<'info>,
    pub token_program: Program<'info, Token>,
}

/// The side that gives up the money may settle at any time before the team decides,
/// also with a claim open: the buyer can pay after all, the seller can give the money back.
fn require_still_agreeable(escrow: &Escrow) -> Result<()> {
    require!(
        matches!(escrow.status, Status::Funded | Status::Disputed),
        EscrowError::WrongState
    );
    Ok(())
}

pub fn handle_release(ctx: Context<Settle>) -> Result<()> {
    require_keys_eq!(ctx.accounts.signer.key(), ctx.accounts.escrow.buyer, EscrowError::Unauthorized);
    require_still_agreeable(&ctx.accounts.escrow)?;
    pay_out(ctx, Outcome::ReleaseSeller, Status::Released)
}

pub fn handle_refund_by_seller(ctx: Context<Settle>) -> Result<()> {
    require_keys_eq!(ctx.accounts.signer.key(), ctx.accounts.escrow.seller, EscrowError::Unauthorized);
    require_still_agreeable(&ctx.accounts.escrow)?;
    pay_out(ctx, Outcome::RefundBuyer, Status::Refunded)
}

pub fn handle_cancel_late(ctx: Context<Settle>) -> Result<()> {
    require_keys_eq!(ctx.accounts.signer.key(), ctx.accounts.escrow.buyer, EscrowError::Unauthorized);
    require!(ctx.accounts.escrow.status == Status::Funded, EscrowError::WrongState);
    let now = Clock::get()?.unix_timestamp;
    require!(now > ctx.accounts.escrow.handover_deadline, EscrowError::DeadlineNotReached);
    pay_out(ctx, Outcome::RefundBuyer, Status::Refunded)
}

/// Anyone may trigger this (in practice the server), but only after the appeal window.
pub fn handle_execute_decision(ctx: Context<Settle>) -> Result<()> {
    let escrow = &ctx.accounts.escrow;
    require!(escrow.status == Status::Decided, EscrowError::WrongState);
    let now = Clock::get()?.unix_timestamp;
    require!(now > escrow.appeal_deadline, EscrowError::AppealWindowOpen);
    let outcome = escrow.decision.ok_or(EscrowError::WrongState)?;
    pay_out(ctx, outcome, Status::Settled)
}

pub fn handle_decide_appeal(ctx: Context<Settle>, outcome: Outcome) -> Result<()> {
    let signer = ctx.accounts.signer.key();
    require!(ctx.accounts.config.is_arbiter(&signer), EscrowError::Unauthorized);
    let escrow = &ctx.accounts.escrow;
    require!(escrow.status == Status::Appealed, EscrowError::WrongState);
    require_keys_neq!(signer, escrow.decided_by, EscrowError::SameArbiter);
    check_outcome(escrow, outcome)?;
    pay_out(ctx, outcome, Status::Settled)
}

/// Splits the vault as the outcome says, closes the vault and records the result.
fn pay_out(ctx: Context<Settle>, outcome: Outcome, end: Status) -> Result<()> {
    let escrow = &ctx.accounts.escrow;
    let total = escrow.total;
    let (to_buyer, to_seller, to_fee) = match outcome {
        Outcome::RefundBuyer => (total, 0, 0),
        Outcome::ReleaseSeller => (0, escrow.seller_payout(), escrow.platform_fee()),
        Outcome::Split { buyer_amount } => (buyer_amount, total - buyer_amount, 0),
    };
    // The three parts always add up to exactly what the vault holds.
    require!(to_buyer + to_seller + to_fee == total, EscrowError::Overflow);

    let order_key = escrow.order_key;
    let bump = [escrow.bump];
    let seeds: &[&[u8]] = &[ESCROW_SEED, order_key.as_ref(), &bump];
    let signer_seeds = &[seeds];

    let decimals = ctx.accounts.mint.decimals;
    for (amount, to) in [
        (to_buyer, ctx.accounts.buyer_account.to_account_info()),
        (to_seller, ctx.accounts.seller_account.to_account_info()),
        (to_fee, ctx.accounts.fee_account.to_account_info()),
    ] {
        if amount == 0 {
            continue;
        }
        token::transfer_checked(
            CpiContext::new_with_signer(
                Token::id(),
                TransferChecked {
                    from: ctx.accounts.vault.to_account_info(),
                    mint: ctx.accounts.mint.to_account_info(),
                    to,
                    authority: ctx.accounts.escrow.to_account_info(),
                },
                signer_seeds,
            ),
            amount,
            decimals,
        )?;
    }

    token::close_account(CpiContext::new_with_signer(
        Token::id(),
        CloseAccount {
            account: ctx.accounts.vault.to_account_info(),
            destination: ctx.accounts.operator.to_account_info(),
            authority: ctx.accounts.escrow.to_account_info(),
        },
        signer_seeds,
    ))?;

    let escrow = &mut ctx.accounts.escrow;
    escrow.status = end;
    escrow.final_outcome = Some(outcome);
    Ok(())
}
