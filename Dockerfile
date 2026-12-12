# One container for the hosted preview. See deploy/README.md.
#   /         the app's web version (Expo), with its built-in test data
#   /conoce/  the landing page
#   /web/     the older web screens (Next.js), for journeys the app does not cover yet
#   /api/     the server (FastAPI)
#   deploy/server.mjs routes each address to the right part.

# 1) App, web version, served at /
FROM node:22-bookworm-slim AS mobile
WORKDIR /src
COPY packages/ui/ packages/ui/
COPY data/seed/ data/seed/
COPY frontend/public/products/ frontend/public/products/
COPY apps/mobile/package.json apps/mobile/package-lock.json apps/mobile/
RUN cd apps/mobile && npm ci
COPY apps/mobile/ apps/mobile/
RUN cd apps/mobile && EXPO_PUBLIC_API_URL="" npx expo export --platform web --output-dir /out

# 2) Landing page, served under /conoce
FROM python:3.12-slim-bookworm AS landing
WORKDIR /src
COPY packages/ui/ packages/ui/
COPY apps/landing/ apps/landing/
COPY tools/landing/ tools/landing/
RUN python tools/landing/build.py

# 3) Older web screens (Next.js), served under /web
FROM node:22-bookworm-slim AS web
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# Shared drawings, copied into public/art by scripts/sync-art.mjs during the build
COPY packages/ui/art/ /packages/ui/art/
# Empty = call the server on the same address (/api/...)
ENV NEXT_PUBLIC_API_URL=""
ENV TUTI_WEB_BASE_PATH=/web
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# 4) Final image: Python server + Node runtime for the web screens
FROM python:3.12-slim-bookworm
COPY --from=web /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
COPY services/api/requirements.txt services/api/requirements.txt
RUN pip install --no-cache-dir -r services/api/requirements.txt
COPY services/api/ services/api/
COPY data/seed/ data/seed/
COPY --from=web /web/.next/standalone/ web/
COPY --from=web /web/.next/static/ web/.next/static/
COPY --from=web /web/public/ web/public/
COPY --from=mobile /out/ static/app/
COPY --from=landing /src/apps/landing/dist/ static/conoce/
COPY deploy/start.sh deploy/server.mjs deploy/
ENV PORT=10000 NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PYTHONUNBUFFERED=1
EXPOSE 10000
CMD ["sh", "deploy/start.sh"]
