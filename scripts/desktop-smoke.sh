#!/usr/bin/env bash
# Smoke test headless do caminho desktop: sobe o sidecar NestJS com o build do
# Angular na mesma origem, valida /api/health, / e a rota SPA /app/catalog.
# Não abre janela (não precisa de display/Electron).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${COMPENDIUM_PORT:-9888}"
NODE_BIN="${COMPENDIUM_NODE:-node}"
DB="$(mktemp /tmp/compendium-smoke-XXXXXX.db)"
BACKUP="$(mktemp -d /tmp/compendium-smoke-backup-XXXXXX)"
LOG="/tmp/compendium-desktop-smoke.log"

cleanup() {
  [ -n "${PID:-}" ] && kill "$PID" 2>/dev/null || true
  rm -f "$DB"
  rm -rf "$BACKUP"
}
trap cleanup EXIT

[ -f "$ROOT/back/prisma/template.db" ] || {
  echo "template.db ausente — rode ./scripts/build-tauri.sh" >&2
  exit 1
}
cp "$ROOT/back/prisma/template.db" "$DB"

(cd "$ROOT/back" && \
  PORT="$PORT" \
  DATABASE_URL="file:$DB" \
  CONTENT_DIR="$ROOT/content" \
  BACKUP_DIR="$BACKUP" \
  UI_DIR="$ROOT/front/dist/front/browser" \
  AUTH_ENABLED=false \
  ENABLE_CRON=false \
  "$NODE_BIN" dist-lite/main-lite.js > "$LOG" 2>&1) &
PID=$!

for _ in $(seq 1 60); do
  curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1 && break
  sleep 0.5
done

health="$(curl -fsS "http://127.0.0.1:$PORT/api/health")"
home="$(curl -fsS "http://127.0.0.1:$PORT/")"
spa="$(curl -fsS "http://127.0.0.1:$PORT/app/catalog")"

case "$health" in *'"status":"ok"'*) ;; *) echo "health falhou: $health" >&2; exit 1;; esac
case "$home" in *'<title>Compendium</title>'*) ;; *) echo "UI não servida em /" >&2; exit 1;; esac
case "$spa" in *'<title>Compendium</title>'*) ;; *) echo "SPA fallback falhou em /app/catalog" >&2; exit 1;; esac

echo "smoke ok: health + UI + SPA fallback (porta $PORT)"
