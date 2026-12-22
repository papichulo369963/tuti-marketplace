#!/bin/bash
# Turns on the package with a database, as Render does, and checks that the sites open and that an
# account still exists after the container is thrown away and created again.
# Usage: deploy/check.sh <image> <postgres url>
set -euo pipefail
IMAGE=$1 DATABASE_URL=$2 SITE=http://127.0.0.1:10000

start() {
  docker rm -f tuti-check >/dev/null 2>&1 || true
  docker run -d --name tuti-check --network host --memory 512m \
    -e DATABASE_URL="$DATABASE_URL" -e TUTI_SECRET=only-for-this-check -e TUTI_TEAM=ana:clave-ana "$IMAGE" >/dev/null
  for _ in $(seq 1 60); do curl -fs "$SITE/api/health" >/dev/null && return; sleep 1; done
  docker logs tuti-check; exit 1
}
trap 'docker rm -f tuti-check >/dev/null 2>&1 || true' EXIT

start
curl -fs "$SITE/api/health" | tee /dev/stderr | grep -q '"data_survives_restart":true'
curl -fs "$SITE/" | grep -q '<div id="root"'
curl -fs "$SITE/conoce/" | grep -qi tuti
phone=7$(shuf -i 1000000-9999999 -n 1)
curl -fsS "$SITE/api/auth/register" -H 'Content-Type: application/json' \
  -d "{\"phone\":\"$phone\",\"pin\":\"274913\",\"name\":\"Persona Prueba\",\"zone\":\"Equipetrol\"}" >/dev/null

start  # a new, empty container
curl -fsS "$SITE/api/auth/login" -H 'Content-Type: application/json' -d "{\"phone\":\"$phone\",\"pin\":\"274913\"}" >/dev/null
echo "OK: the sites open and the account survived the restart."
docker stats --no-stream --format 'Memory: {{.MemUsage}}' tuti-check
