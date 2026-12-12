# One container for the hosted preview: web screens (Next.js) + server (FastAPI).
# Built automatically by the host on each deploy. See deploy/README.md.

# 1) Build the web screens
FROM node:22-bookworm-slim AS web
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# Empty = call the server on the same address (/api/...)
ENV NEXT_PUBLIC_API_URL=""
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# 2) Final image: Python server + Node runtime for the web screens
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
COPY deploy/start.sh deploy/start.sh
ENV PORT=10000 NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PYTHONUNBUFFERED=1
EXPOSE 10000
CMD ["sh", "deploy/start.sh"]
