# Tuti in one container: the server (FastAPI) also delivers the website. See deploy/README.md.
#   /         the app, web version (Expo)
#   /conoce/  the landing page
#   /api/     the server

# 1) App, web version. Without EXPO_PUBLIC_API_URL it calls the server on its own address.
FROM node:22-bookworm-slim AS app
WORKDIR /src
COPY packages/ui/ packages/ui/
COPY apps/mobile/package.json apps/mobile/package-lock.json apps/mobile/
RUN cd apps/mobile && npm ci
COPY apps/mobile/ apps/mobile/
RUN cd apps/mobile && npx expo export --platform web --output-dir /out

# 2) Landing page
FROM python:3.12-slim-bookworm AS landing
WORKDIR /src
COPY packages/ui/ packages/ui/
COPY apps/landing/ apps/landing/
COPY tools/landing/ tools/landing/
RUN python tools/landing/build.py

# 3) The server, with both sites inside
FROM python:3.12-slim-bookworm
WORKDIR /app
COPY services/api/requirements.txt services/api/requirements.txt
RUN pip install --no-cache-dir -r services/api/requirements.txt
COPY services/api/ services/api/
COPY data/seed/ data/seed/
COPY --from=app /out/ site/app/
COPY --from=landing /src/apps/landing/dist/ site/conoce/
# Settings that are not secret live here, so a merge can change them. Secrets live only in Render.
ENV TUTI_STATIC_ROOT=/app/site PORT=10000 PYTHONUNBUFFERED=1
# "solana" once the program is published on the test network (chain/escrow/README.md).
ENV TUTI_SETTLEMENT=simulated TUTI_SOLANA_RPC=https://api.devnet.solana.com
# Short time limits, so the team can try a late delivery, a claim and an appeal in one sitting.
# The real rules (5 days, 72 hours, 72 hours) are in services/api/app/domain/rules.py.
ENV TUTI_HANDOVER_MINUTES=30 TUTI_CLAIM_ANSWER_MINUTES=30 TUTI_APPEAL_MINUTES=10
EXPOSE 10000
WORKDIR /app/services/api
CMD ["sh", "-c", "exec python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT"]
