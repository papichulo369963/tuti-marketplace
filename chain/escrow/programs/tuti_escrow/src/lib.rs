//! Tuti protected payment program.
//!
//! Holds the money of one order in a vault until one of these happens:
//! - the buyer confirms the product is in hand  -> seller is paid, minus the fee
//! - the seller cancels, or misses the hand-over deadline -> buyer gets everything back
//! - the buyer opens a claim -> a team member decides (refund, release or split),
//!   either side may appeal once, and a different team member decides the appeal.
//!
//! Only the Tuti server talks to this program; it signs for users with keys they never see.

pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("2VYuM5w4KqmvmwYV58GXjgG1oGkf1S7VjLG3GXq1ax8U");

#[program]
pub mod tuti_escrow {
    use super::*;

    pub fn initialize_config(ctx: Context<InitializeConfig>, params: ConfigParams) -> Result<()> {
        instructions::config::handle_initialize(ctx, params)
    }

    pub fn update_config(ctx: Context<UpdateConfig>, params: ConfigParams) -> Result<()> {
        instructions::config::handle_update(ctx, params)
    }

    pub fn open_escrow(
        ctx: Context<OpenEscrow>,
        order_key: [u8; 32],
        buyer: Pubkey,
        seller: Pubkey,
        price: u64,
        shipping: u64,
    ) -> Result<()> {
        instructions::open::handle_open(ctx, order_key, buyer, seller, price, shipping)
    }

    /// Buyer confirms the product is in hand: seller is paid.
    pub fn release(ctx: Context<Settle>) -> Result<()> {
        instructions::settle::handle_release(ctx)
    }

    /// Seller gives up the sale: buyer gets everything back.
    pub fn refund_by_seller(ctx: Context<Settle>) -> Result<()> {
        instructions::settle::handle_refund_by_seller(ctx)
    }

    /// Seller missed the hand-over deadline: buyer cancels and gets everything back.
    pub fn cancel_late(ctx: Context<Settle>) -> Result<()> {
        instructions::settle::handle_cancel_late(ctx)
    }

    /// Buyer reports a problem: the money is frozen until the team decides.
    pub fn open_dispute(ctx: Context<Act>) -> Result<()> {
        instructions::dispute::handle_open_dispute(ctx)
    }

    /// A team member decides a claim. Nothing moves yet: the appeal window opens.
    pub fn decide(ctx: Context<Act>, outcome: Outcome) -> Result<()> {
        instructions::dispute::handle_decide(ctx, outcome)
    }

    /// Buyer or seller appeals the decision, once, inside the window.
    pub fn appeal(ctx: Context<Act>) -> Result<()> {
        instructions::dispute::handle_appeal(ctx)
    }

    /// No appeal arrived in time: the first decision is paid out.
    pub fn execute_decision(ctx: Context<Settle>) -> Result<()> {
        instructions::settle::handle_execute_decision(ctx)
    }

    /// A different team member decides the appeal; the result is paid out at once.
    pub fn decide_appeal(ctx: Context<Settle>, outcome: Outcome) -> Result<()> {
        instructions::settle::handle_decide_appeal(ctx, outcome)
    }
}
