# Tuti — Tu tiendita de confianza

Tuti is a marketplace app for Bolivia. People browse products in two ways:

- **Catálogo**: a searchable list, like Facebook Marketplace.
- **Descubrir**: a vertical feed where you swipe up to see the next product, like TikTok. Tuti shows product photos only; it does not host videos or live streams.

Every purchase uses **Pago protegido**: the buyer pays, the money stays locked until the buyer confirms the product is as described, then the seller is paid. The Tuti team steps in only when the buyer or seller files an appeal. The lock runs on the Solana blockchain behind Tuti's server, and users never see anything about crypto.

## Where things are

| Folder | What it holds | State today |
| --- | --- | --- |
| [`apps/mobile/`](apps/mobile/) | The installable phone app (Expo) for Android, later iPhone and web | Not started |
| [`services/api/`](services/api/) | The server: fees, orders, claims, wallet, chat, admin | Working, 11 tests pass |
| [`chain/escrow/`](chain/escrow/) | The Solana program that locks and releases money | Not started; the server simulates it today |
| [`packages/ui/`](packages/ui/) | Shared buttons, cards, SVG illustrations and animations | Not started |
| [`data/seed/`](data/seed/) | Demo data (users, products, orders) | Working |
| [`frontend/`](frontend/) | The first web version of the screens, kept as a reference until the phone app replaces it | Working, will be removed later |
| [`docs/`](docs/) | Product, design and decision pages, and the team log | Started |
| [`.github/`](.github/) | Task and pull-request templates, automatic checks | Working |

Each folder has its own README that says what it does in plain words.

## How we work

Read [`docs/how-we-work.md`](docs/how-we-work.md). In short: every task is a GitHub Issue, every change goes through a branch and a reviewed pull request, and every finished piece gets one line in [`docs/LOG.md`](docs/LOG.md).

## Team

| Person | GitHub |
| --- | --- |
| Julio Cesar | @JulioGB01 |
| Pedro | (to be added) |
| Aaron | @papichulo369963 (repo owner) |

## Run it on your computer

Keep the code **outside Google Drive** (for example `C:\dev\tuti`), because Drive sync and Git fight over the same files.

### Server (Python 3.12)

```powershell
cd services\api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Run its tests:

```powershell
cd services\api
.\.venv\Scripts\python.exe -m pytest -v
```

### Web reference screens (Node.js LTS)

In Windows PowerShell 5.1 use `npm.cmd`:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open http://localhost:3000. The team panel is at http://localhost:3000/admin.

## Never commit secrets

This repo is public. Never commit passwords, keys, `.env` files or real user data. Copy `.env.example` to `.env` for local settings; `.env` is ignored by Git. An automatic secret scan runs on every pull request.
