# Escrow program (chain/escrow)

The Solana program that locks a buyer's payment, then releases it to the seller, refunds the buyer, or splits it after an appeal.

**State:** not started. Today the server simulates it in `services/api/app/domain/settlement.py`. It will run on the Solana test network (devnet) until the payment questions are answered. See decision [0003](../../docs/decisions/0003-escrow-behind-server.md).

Only the server talks to this program. Nothing here is ever shown to users.
