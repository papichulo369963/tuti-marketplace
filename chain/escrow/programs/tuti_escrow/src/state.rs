use anchor_lang::prelude::*;

use crate::constants::MAX_ARBITERS;

/// Settings shared by every order. One per program.
#[account]
#[derive(InitSpace)]
pub struct Config {
    /// Can change these settings.
    pub admin: Pubkey,
    /// The Tuti server key that funds orders and pays network costs.
    pub operator: Pubkey,
    /// Owner of the token account that receives Tuti's fee.
    pub fee_owner: Pubkey,
    /// The only currency token accepted.
    pub mint: Pubkey,
    /// Fee charged to EACH side, in basis points (50 = 0.5 %).
    pub fee_bps_per_side: u16,
    /// Seconds the seller has to hand over the product.
    pub handover_secs: i64,
    /// Seconds either side has to appeal a claim decision.
    pub appeal_secs: i64,
    /// Team members allowed to decide claims (unused slots = default key).
    pub arbiters: [Pubkey; MAX_ARBITERS],
    pub bump: u8,
}

impl Config {
    pub fn is_arbiter(&self, key: &Pubkey) -> bool {
        *key != Pubkey::default() && self.arbiters.iter().any(|a| a == key)
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, Debug, InitSpace)]
pub enum Status {
    /// Money held, waiting for the product to be in the buyer's hands.
    Funded,
    /// Buyer confirmed: seller paid.
    Released,
    /// Buyer got everything back.
    Refunded,
    /// Buyer opened a claim: money frozen.
    Disputed,
    /// Team decided; appeal window open.
    Decided,
    /// Someone appealed; waiting for a different team member.
    Appealed,
    /// Decision paid out.
    Settled,
}

/// How a claim ends.
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, Debug, InitSpace)]
pub enum Outcome {
    /// Buyer gets everything back.
    RefundBuyer,
    /// Seller is paid as if the buyer had confirmed (fees apply).
    ReleaseSeller,
    /// Buyer gets `buyer_amount`, seller gets the rest; no fee is charged.
    Split { buyer_amount: u64 },
}

/// One order's held payment.
#[account]
#[derive(InitSpace)]
pub struct Escrow {
    /// Hash of the server's order id (the id itself never goes on chain).
    pub order_key: [u8; 32],
    pub buyer: Pubkey,
    pub seller: Pubkey,
    pub mint: Pubkey,
    /// Amounts in the token's smallest unit.
    pub price: u64,
    pub shipping: u64,
    /// Fee on each side, fixed when the order is opened.
    pub fee_per_side: u64,
    /// What the vault holds: price + buyer fee + shipping.
    pub total: u64,
    pub status: Status,
    pub opened_at: i64,
    pub handover_deadline: i64,
    pub decision: Option<Outcome>,
    pub decided_by: Pubkey,
    pub appeal_deadline: i64,
    pub appealed: bool,
    pub final_outcome: Option<Outcome>,
    pub bump: u8,
    pub vault_bump: u8,
}

impl Escrow {
    /// What the seller receives on a normal release.
    pub fn seller_payout(&self) -> u64 {
        // price - fee + shipping; open_escrow guarantees fee <= price.
        self.price - self.fee_per_side + self.shipping
    }

    /// Tuti's fee on a normal release (both sides).
    pub fn platform_fee(&self) -> u64 {
        self.fee_per_side * 2
    }
}
