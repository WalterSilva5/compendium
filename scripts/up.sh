#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "▶ acervo (content/index.json)"
node "$ROOT/scripts/build-content.mjs" >/dev/null

echo "▶ banco SQLite (back/prisma/dev.db) — sem servidor externo"

echo "▶ API lite (porta 3000, em background → /tmp/compendium-api.log)"
cd back
PORT=3000 nohup node dist-lite/main-lite.js > /tmp/compendium-api.log 2>&1 &
cd "$ROOT"

echo "▶ frontend (porta 4200)"
cd front
npm start -- --host 0.0.0.0
