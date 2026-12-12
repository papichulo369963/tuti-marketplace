# Rules for Claude in this repo

Read this before changing anything.

## The product
- Tuti is the final product, for Bolivia only. Never call it an "MVP", "prototype" or "demo" in code, docs or UI.
- App language: plain Spanish by default, with English as the only other option, switchable in Settings. Code, comments and file names are in English. Existing Spanish comments may stay.
- Targets: Android and browser only. iPhone comes later; do not build for it now.
- Payment: buyers pay by bank QR code. Users only ever see amounts in bolivianos (Bs).
- Fee stays at 0.5% buyer + 0.5% seller until the team designs the business model.
- Users must never see crypto: no words like crypto, blockchain, Solana, wallet address, token, USDC, gas or transaction in any screen, notification or error message. Users see "Pago protegido", bolivianos (Bs) and plain order states.
- Solana code lives only in `chain/escrow/` and behind `services/api/app/domain/settlement.py`. The phone app never talks to Solana.
- Keep running costs low: prefer free tiers and managed services; do not add paid services without the team's approval.

## How to work
- Never invent facts (prices, laws, partners, rules, numbers). If something is unknown, ask Julio Cesar and write it as an open question.
- Small pieces: one task per branch, one pull request per task, small files with one job each.
- Every folder has a README in plain language. Update it when you change what the folder does.
- Explain changes for a non-coder in the pull request: what changed, why, and how to check it.
- After a piece is merged, add one line to `docs/LOG.md`.
- Big decisions get a short page in `docs/decisions/`.
- Never commit secrets or real user data. Settings go in `.env` (ignored); document new settings in `.env.example` with empty values.
- Run the server tests (`cd services/api && python -m pytest`) before opening a pull request that touches the server.

## Visual rules
- Illustrations and animations are SVG, light and consistent. No heavy PNGs for new artwork.
- Follow `docs/design/` once it is written; until then follow the existing screens in `frontend/`.
