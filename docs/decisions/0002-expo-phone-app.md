# 0002 · Installable phone app built with Expo

**Date:** 2026-12-12 · **Status:** approved

## Decision
Build the app with Expo (React Native, TypeScript). One codebase gives the Android app and the browser version for the domain. Android and browser are the only targets for now; iPhone comes later from the same code.

## Why
Bolivians install apps on their phones rather than browse websites. The swipe-up product feed feels smoother as a native app. The team already writes TypeScript and React in `frontend/`, so screens can be ported.

## Rejected
Wrapping the current Next.js website as an app: it would feel like a web page. A separate web app: double the work.
