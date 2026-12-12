# 0002 · Installable phone app built with Expo

**Date:** 2026-12-12 · **Status:** approved

## Decision
Build the app with Expo (React Native, TypeScript). One codebase gives an Android app, an iPhone app, and later the web version for the domain.

## Why
Bolivians install apps on their phones rather than browse websites. The swipe-up product feed feels smoother as a native app. The team already writes TypeScript and React in `frontend/`, so screens can be ported.

## Rejected
Wrapping the current Next.js website as an app: it would feel like a web page. A separate web app: double the work.
