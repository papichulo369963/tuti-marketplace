# 0003 · Solana escrow stays behind the server

**Date:** 2026-12-12 · **Status:** approved

## Decision
A Solana program locks, releases, refunds and splits payments. Only the server talks to it, signing for users with wallets they never see. The phone app never shows a wallet, token or transaction.

## Why
Users must not know Tuti uses crypto: they pay in bolivianos and receive the product. `services/api/app/domain/settlement.py` is already the one place where this plugs in.

## Rejected
Users holding their own crypto wallets: exposes crypto.

## Still open
How bolivianos become value on Solana and back (partner, stablecoin, legality) is not decided. Until it is, the server keeps the simulated escrow and the Solana program runs on the test network (devnet) only.
