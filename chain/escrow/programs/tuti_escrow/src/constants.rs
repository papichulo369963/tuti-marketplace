use anchor_lang::prelude::*;

#[constant]
pub const CONFIG_SEED: &[u8] = b"config";

#[constant]
pub const ESCROW_SEED: &[u8] = b"escrow";

#[constant]
pub const VAULT_SEED: &[u8] = b"vault";

/// 10_000 basis points = 100 %.
pub const BPS_DENOMINATOR: u64 = 10_000;

/// Highest fee per side the program accepts (5 %), a guard against typing mistakes.
pub const MAX_FEE_BPS: u16 = 500;

/// Up to three team members can decide claims.
pub const MAX_ARBITERS: usize = 3;
