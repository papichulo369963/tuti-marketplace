use anchor_lang::prelude::*;
use anchor_spl::token::Mint;

use crate::{constants::*, error::EscrowError, state::Config};

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct ConfigParams {
    pub operator: Pubkey,
    pub fee_owner: Pubkey,
    pub fee_bps_per_side: u16,
    pub handover_secs: i64,
    pub appeal_secs: i64,
    pub arbiters: [Pubkey; MAX_ARBITERS],
}

#[derive(Accounts)]
pub struct InitializeConfig<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,
    #[account(init, payer = admin, space = 8 + Config::INIT_SPACE, seeds = [CONFIG_SEED], bump)]
    pub config: Account<'info, Config>,
    pub mint: Account<'info, Mint>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UpdateConfig<'info> {
    pub admin: Signer<'info>,
    #[account(mut, seeds = [CONFIG_SEED], bump = config.bump, has_one = admin @ EscrowError::Unauthorized)]
    pub config: Account<'info, Config>,
}

fn apply(config: &mut Config, p: ConfigParams) -> Result<()> {
    require!(p.fee_bps_per_side <= MAX_FEE_BPS, EscrowError::FeeTooHigh);
    require!(p.handover_secs > 0 && p.appeal_secs > 0, EscrowError::BadDeadline);
    config.operator = p.operator;
    config.fee_owner = p.fee_owner;
    config.fee_bps_per_side = p.fee_bps_per_side;
    config.handover_secs = p.handover_secs;
    config.appeal_secs = p.appeal_secs;
    config.arbiters = p.arbiters;
    Ok(())
}

pub fn handle_initialize(ctx: Context<InitializeConfig>, params: ConfigParams) -> Result<()> {
    let config = &mut ctx.accounts.config;
    config.admin = ctx.accounts.admin.key();
    config.mint = ctx.accounts.mint.key();
    config.bump = ctx.bumps.config;
    apply(config, params)
}

/// Changes apply to orders opened afterwards; open orders keep their own fee and deadline.
pub fn handle_update(ctx: Context<UpdateConfig>, params: ConfigParams) -> Result<()> {
    apply(&mut ctx.accounts.config, params)
}
