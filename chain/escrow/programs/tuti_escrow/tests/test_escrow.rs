//! Every path of a protected payment, run against the compiled program.

mod common;

use anchor_lang::InstructionData;
use common::*;
use tuti_escrow::{instruction as ix, state::*};

#[test]
fn buyer_confirms_and_seller_is_paid_minus_fee() {
    let mut w = World::new();
    let k = key(1);
    w.open(k).unwrap();
    assert_eq!(w.balance(&common::vault_pda(&escrow_pda(&k))), TOTAL);

    let buyer = clone(&w.buyer);
    w.settle(&k, ix::Release {}.data(), &buyer).unwrap();

    assert_eq!(w.balance(&w.seller_tokens), PRICE - FEE); // Bs 278,60
    assert_eq!(w.balance(&w.fee_tokens), 2 * FEE); // Bs 2,80
    assert_eq!(w.balance(&w.buyer_tokens), 0);
    assert!(!w.vault_exists(&k), "vault is closed after paying out");
    let e = w.escrow(&k);
    assert_eq!(e.status, Status::Released);
    assert_eq!(e.final_outcome, Some(Outcome::ReleaseSeller));
}

#[test]
fn only_the_buyer_can_release() {
    let mut w = World::new();
    let k = key(2);
    w.open(k).unwrap();
    for who in [clone(&w.seller), clone(&w.operator), clone(&w.arbiter_a)] {
        assert!(w.settle(&k, ix::Release {}.data(), &who).is_err());
    }
    assert_eq!(w.escrow(&k).status, Status::Funded);
}

#[test]
fn cannot_pay_twice() {
    let mut w = World::new();
    let k = key(3);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    w.settle(&k, ix::Release {}.data(), &buyer).unwrap();
    assert!(w.settle(&k, ix::Release {}.data(), &buyer).is_err());
    let seller = clone(&w.seller);
    assert!(w.settle(&k, ix::RefundBySeller {}.data(), &seller).is_err());
}

#[test]
fn same_order_cannot_be_opened_twice() {
    let mut w = World::new();
    let k = key(4);
    w.open(k).unwrap();
    assert!(w.open(k).is_err());
}

#[test]
fn seller_cancels_and_buyer_gets_everything_back() {
    let mut w = World::new();
    let k = key(5);
    w.open(k).unwrap();
    let seller = clone(&w.seller);
    w.settle(&k, ix::RefundBySeller {}.data(), &seller).unwrap();
    assert_eq!(w.balance(&w.buyer_tokens), TOTAL);
    assert_eq!(w.balance(&w.fee_tokens), 0);
    assert_eq!(w.escrow(&k).status, Status::Refunded);
}

#[test]
fn buyer_can_cancel_only_after_the_handover_deadline() {
    let mut w = World::new();
    let k = key(6);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    assert!(w.settle(&k, ix::CancelLate {}.data(), &buyer).is_err(), "too early");
    w.wait(5 * DAY + 1);
    w.settle(&k, ix::CancelLate {}.data(), &buyer).unwrap();
    assert_eq!(w.balance(&w.buyer_tokens), TOTAL);
}

#[test]
fn a_claim_freezes_the_money() {
    let mut w = World::new();
    let k = key(7);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    let seller = clone(&w.seller);
    assert!(w.act(&k, ix::OpenDispute {}.data(), &seller).is_err(), "only the buyer opens a claim");
    w.act(&k, ix::OpenDispute {}.data(), &buyer).unwrap();
    assert_eq!(w.escrow(&k).status, Status::Disputed);
    // Nobody can take the money for themselves.
    assert!(w.settle(&k, ix::Release {}.data(), &seller).is_err());
    assert!(w.settle(&k, ix::RefundBySeller {}.data(), &buyer).is_err());
    w.wait(6 * DAY);
    assert!(w.settle(&k, ix::CancelLate {}.data(), &buyer).is_err());
}

#[test]
fn seller_can_give_the_money_back_during_a_claim() {
    let mut w = World::new();
    let k = key(20);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    let seller = clone(&w.seller);
    w.act(&k, ix::OpenDispute {}.data(), &buyer).unwrap();
    w.settle(&k, ix::RefundBySeller {}.data(), &seller).unwrap();
    assert_eq!(w.balance(&w.buyer_tokens), TOTAL);
}

#[test]
fn buyer_can_pay_after_all_during_a_claim() {
    let mut w = World::new();
    let k = key(21);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    w.act(&k, ix::OpenDispute {}.data(), &buyer).unwrap();
    w.settle(&k, ix::Release {}.data(), &buyer).unwrap();
    assert_eq!(w.balance(&w.seller_tokens), PRICE - FEE);
}

#[test]
fn once_the_team_decided_the_parties_cannot_settle() {
    let mut w = World::new();
    let k = key(22);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    let seller = clone(&w.seller);
    let a = clone(&w.arbiter_a);
    w.act(&k, ix::OpenDispute {}.data(), &buyer).unwrap();
    w.act(&k, ix::Decide { outcome: Outcome::RefundBuyer }.data(), &a).unwrap();
    assert!(w.settle(&k, ix::Release {}.data(), &buyer).is_err());
    assert!(w.settle(&k, ix::RefundBySeller {}.data(), &seller).is_err());
}

#[test]
fn only_team_members_decide_claims() {
    let mut w = World::new();
    let k = key(8);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    w.act(&k, ix::OpenDispute {}.data(), &buyer).unwrap();
    for who in [clone(&w.buyer), clone(&w.seller), clone(&w.operator), clone(&w.admin)] {
        let data = ix::Decide { outcome: Outcome::RefundBuyer }.data();
        assert!(w.act(&k, data, &who).is_err());
    }
}

#[test]
fn decision_is_paid_after_the_appeal_window() {
    let mut w = World::new();
    let k = key(9);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    let a = clone(&w.arbiter_a);
    let op = clone(&w.operator);
    w.act(&k, ix::OpenDispute {}.data(), &buyer).unwrap();
    w.act(&k, ix::Decide { outcome: Outcome::Split { buyer_amount: 10_000 } }.data(), &a).unwrap();

    assert!(w.settle(&k, ix::ExecuteDecision {}.data(), &op).is_err(), "window still open");
    w.wait(3 * DAY + 1);
    w.settle(&k, ix::ExecuteDecision {}.data(), &op).unwrap();

    assert_eq!(w.balance(&w.buyer_tokens), 10_000);
    assert_eq!(w.balance(&w.seller_tokens), TOTAL - 10_000);
    assert_eq!(w.balance(&w.fee_tokens), 0, "no fee on a split");
    assert_eq!(w.escrow(&k).status, Status::Settled);
}

#[test]
fn one_appeal_decided_by_a_different_team_member() {
    let mut w = World::new();
    let k = key(10);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    let seller = clone(&w.seller);
    let a = clone(&w.arbiter_a);
    let b = clone(&w.arbiter_b);
    w.act(&k, ix::OpenDispute {}.data(), &buyer).unwrap();
    w.act(&k, ix::Decide { outcome: Outcome::ReleaseSeller }.data(), &a).unwrap();
    w.act(&k, ix::Appeal {}.data(), &buyer).unwrap();
    assert!(w.act(&k, ix::Appeal {}.data(), &seller).is_err(), "only one appeal");

    let refund = ix::DecideAppeal { outcome: Outcome::RefundBuyer }.data();
    assert!(w.settle(&k, refund.clone(), &a).is_err(), "same person cannot decide the appeal");
    w.settle(&k, refund, &b).unwrap();
    assert_eq!(w.balance(&w.buyer_tokens), TOTAL);
    assert_eq!(w.escrow(&k).final_outcome, Some(Outcome::RefundBuyer));
}

#[test]
fn appeal_after_the_window_is_refused() {
    let mut w = World::new();
    let k = key(11);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    let seller = clone(&w.seller);
    let a = clone(&w.arbiter_a);
    w.act(&k, ix::OpenDispute {}.data(), &buyer).unwrap();
    w.act(&k, ix::Decide { outcome: Outcome::RefundBuyer }.data(), &a).unwrap();
    w.wait(3 * DAY + 1);
    assert!(w.act(&k, ix::Appeal {}.data(), &seller).is_err());
}

#[test]
fn split_cannot_exceed_the_money_held() {
    let mut w = World::new();
    let k = key(12);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    let a = clone(&w.arbiter_a);
    w.act(&k, ix::OpenDispute {}.data(), &buyer).unwrap();
    let data = ix::Decide { outcome: Outcome::Split { buyer_amount: TOTAL + 1 } }.data();
    assert!(w.act(&k, data, &a).is_err());
}

#[test]
fn payout_to_someone_elses_account_is_refused() {
    let mut w = World::new();
    let k = key(13);
    w.open(k).unwrap();
    let buyer = clone(&w.buyer);
    // Try to send the seller's money to the buyer's own account.
    let mut metas = w.settle_accounts(&k, buyer.pubkey_of());
    metas[6].pubkey = w.buyer_tokens; // seller_account slot
    let ixn = anchor_lang::solana_program::instruction::Instruction::new_with_bytes(
        tuti_escrow::id(),
        &ix::Release {}.data(),
        metas,
    );
    assert!(w.send(ixn, &[&buyer]).is_err());
}

trait PubkeyOf {
    fn pubkey_of(&self) -> anchor_lang::prelude::Pubkey;
}
impl PubkeyOf for solana_keypair::Keypair {
    fn pubkey_of(&self) -> anchor_lang::prelude::Pubkey {
        solana_signer::Signer::pubkey(self)
    }
}
