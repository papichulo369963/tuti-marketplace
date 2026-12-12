#!/bin/sh
# Starts the Python server and the older web screens (both private, inside the container),
# then the front door (deploy/server.mjs) on the public $PORT.
set -e
cd /app/services/api
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 &
cd /app/web
PORT=3000 HOSTNAME=127.0.0.1 node server.js &
cd /app
exec node deploy/server.mjs
