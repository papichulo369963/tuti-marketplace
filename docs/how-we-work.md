# How we work

Three people (Julio Cesar, Pedro, Aaron) and Claude work in this one repo. Four rules keep us from stepping on each other.

## 1. Every task is a GitHub Issue
- Open one with **Issues → New issue → Task**. Fill in what, why and "done when".
- Each issue has one owner.
- All issues sit on one GitHub Project board with columns **To do, In progress, In review, Done**.

## 2. Nobody edits `main` directly
1. Make a branch for the task (for example `feat/feed-scroll` or `fix/checkout-total`).
2. Do the work there.
3. Open a pull request (a request to merge). The template asks what changed, why and how to check it.
4. The automatic checks must pass (server tests, web build, secret scan).
5. One other person reviews and approves. Then it is merged.

Claude's work arrives the same way, so you review it like anyone else's.

## 3. The log
When a pull request is merged, add one line at the top of [`LOG.md`](LOG.md): date, who, what changed, link.

## 4. Daily review
Each day Claude posts a short list: what finished, what needs review, what is blocked, and the next tasks it proposes. Julio Cesar approves, rejects or reorders.

## Public repo
Anyone can read this repo. Never commit passwords, keys, `.env` files or real user data.
