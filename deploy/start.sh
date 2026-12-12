#!/bin/sh
# Starts the server (private, inside the container) and the web screens (public, on $PORT).
set -e
cd /app/services/api
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 &
cd /app/web
HOSTNAME=0.0.0.0 exec node server.js
