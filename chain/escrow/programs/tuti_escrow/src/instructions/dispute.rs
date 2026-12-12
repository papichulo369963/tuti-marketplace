use anchor_lang::prelude::*;

use crate::{constants::*, error::EscrowError, state::*};

/// A step that changes the order's state without moving money.
#[derive(Accounts)]
pub struct Act<'info> {
    pub signer: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(mut, seeds = [ESCROW_SEED, escrow.order_key.as_ref()], bump = escrow.bump)]
    pub escrow: Account<'info, Escrow>,
}

pub fn handle_open_dispute(ctx: Context<Act>) -> Result<()> {
    let escrow = &mut ctx.accounts.escrow;
    require_keys_eq!(ctx.accounts.signer.key(), escrow.buyer, EscrowError::Unauthorized);
    require!(escrow.status == Status::Funded, EscrowError::WrongState);
    escrow.status = Status::Disputed;
    Ok(())
}

pub fn handle_decide(ctx: Context<Act>, outcome: Outcome) -> Result<()> {
    let signer = ctx.accounts.signer.key();
    require!(ctx.accounts.config.is_arbiter(&signer), EscrowError::Unauthorized);
    let escrow = &mut ctx.accounts.escrow;
    require!(escrow.status == Status::Disputed, EscrowError::WrongState);
    check_outcome(escrow, outcome)?;
    let now = Clock::get()?.unix_timestamp;
    escrow.decision = Some(outcome);
    escrow.decided_by = signer;
    escrow.appeal_deadline = now
        .checked_add(ctx.accounts.config.appeal_secs)
        .ok_or(EscrowError::Overflow)?;
    escrow.status = Status::Decided;
    Ok(())
}

pub fn handle_appeal(ctx: Context<Act>) -> Result<()> {
    let escrow = &mut ctx.accounts.escrow;
    let signer = ctx.accounts.signer.key();
    require!(signer == escrow.buyer || signer == escrow.seller, EscrowError::Unauthorized);
    require!(escrow.status == Status::Decided && !escrow.appealed, EscrowError::WrongState);
    let now = Clock::get()?.unix_timestamp;
    require!(now <= escrow.appeal_deadline, EscrowError::AppealWindowClosed);
    escrow.appealed = true;
    escrow.status = Status::Appealed;
    Ok(())
}

pub fn check_outcome(escrow: &Escrow, outcome: Outcome) -> Result<()> {
    if let Outcome::Split { buyer_amount } = outcome {
        require!(buyer_amount <= escrow.total, EscrowError::SplitTooLarge);
    }
    Ok(())
}
