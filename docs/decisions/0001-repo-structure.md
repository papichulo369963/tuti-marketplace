# 0001 · One repo, folders split by job

**Date:** 2026-12-12 · **Status:** approved

## Decision
Keep everything in one repo, with one folder per job: `apps/mobile` (phone app), `services/api` (server), `chain/escrow` (Solana program), `packages/ui` (shared visuals), `data/seed` (demo data), `docs` (pages for people).

## Why
A newcomer finds any piece from its folder name, and three people can work in different folders without conflicts.

## Rejected
Several repos: harder to keep in step for a team of three.
