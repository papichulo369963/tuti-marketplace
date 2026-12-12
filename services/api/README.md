# Server (services/api)

The Tuti server, written in Python with FastAPI. It owns all the money rules, so the phone app only shows what the server decides.

## What is inside

| Path | What it does |
| --- | --- |
| `app/main.py` | Starts the server and connects the route groups |
| `app/store.py` | Loads demo data from `data/seed/` and keeps the current state (a JSON file today, a real database later) |
| `app/domain/money.py` | Fee rules: 0.5% buyer + 0.5% seller, rounded half-up to centavos |
| `app/domain/settlement.py` | Escrow: lock, release, refund, partial refund. Simulated today; the Solana program plugs in here |
| `app/routers/` | One file per area: `auth` (phone code login), `products`, `chat`, `orders`, `claims`, `wallet`, `admin` |
| `tests/` | Automatic tests for fees, wallet, chat, offers, payment and claims |

## Run it

See the main [README](../../README.md#server-python-312).
