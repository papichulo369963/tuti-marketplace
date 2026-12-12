# Demo data (data/seed)

`tuti_seed.json` holds fake data used to run and test the app: 6 users, 18 products, 7 orders, chats, claims and notifications, set in Santa Cruz.

The server loads it on start. While running, the server saves its changes to `data/runtime/tuti_state.json`, which is ignored by Git. Delete that file (or call `POST /api/dev/reset`) to start over from the seed.

Never put real user data here: this repo is public.
