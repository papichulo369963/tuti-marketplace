//! Fee rounding and setting guards.

use tuti_escrow::fee_for;

#[test]
fn fee_matches_the_server_rounding() {
    // Same cases as services/api/tests (0.5 % per side, half up, in centavos).
    assert_eq!(fee_for(28_000, 50).unwrap(), 140); // Bs 280 -> Bs 1,40
    assert_eq!(fee_for(125_000, 50).unwrap(), 625); // Bs 1.250 -> Bs 6,25
    assert_eq!(fee_for(100, 50).unwrap(), 1); // Bs 1 -> 0,005 rounds up to 0,01
    assert_eq!(fee_for(99, 50).unwrap(), 0); // 0,00495 rounds down
    assert_eq!(fee_for(28_000, 0).unwrap(), 0); // fee can be switched off
}

#[test]
fn fee_never_overflows() {
    assert!(fee_for(u64::MAX, 500).is_ok());
}
