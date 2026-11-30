#!/usr/bin/env bash
# Instalação fácil do Compendium: dependências, acervo, banco e backend lite.
# Uso: ./scripts/install.sh   (idempotente — pode rodar de novo)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "==> Compendium: instalação"

# 1) Pré-requisitos
if ! command -v node >/dev/null 2>&1; then
  echo "❌ Node.js não encontrado. Instale Node 20+: https://nodejs.org" >&2
  exit 1
fi
NODE_MAJOR="$(node -v | sed 's/v\([0-9]*\).*/\1/')"
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "⚠️  Node $(node -v) — recomendado 20+. Continuando mesmo assim."
fi

# 2) Variáveis de ambiente
if [ ! -f "$ROOT/back/.env" ]; then
  cp "$ROOT/back/.env.example" "$ROOT/back/.env"
  echo "==> back/.env criado a partir do .env.example"
  echo "    Configure sua OPENCODE_API_KEY (ou outro provedor de IA) para usar o tutor."
else
  echo "==> back/.env já existe — mantido."
fi

# 3) Dependências
echo "==> Instalando dependências do back..."
(cd "$ROOT/back" && npm install --no-fund --no-audit --silent) || true
echo "==> Instalando dependências do front..."
(cd "$ROOT/front" && npm install --no-fund --no-audit --silent) || true

# 4) Acervo (Markdown → content/index.json, 100% offline)
echo "==> Validando e indexando o acervo (content/)..."
node "$ROOT/scripts/build-content.mjs" --check
node "$ROOT/scripts/build-content.mjs" >/dev/null

# 5) Banco (SQLite em arquivo — sem Docker)
echo "==> Sincronizando banco (prisma db push)..."
(cd "$ROOT/back" && npx prisma db push --skip-generate >/dev/null)
(cd "$ROOT/back" && npx prisma generate >/dev/null)

# 6) Build do backend educacional (lite: acervo, notas, tutor, Obsidian e backup)
echo "==> Compilando o backend lite..."
(cd "$ROOT/back" && npm run build:lite --silent >/dev/null)

echo
echo "✅ Instalação concluída."
echo "   Para subir:   ./scripts/up.sh"
echo "   Web:  http://localhost:4200   API: http://localhost:3000/api   Docs: http://localhost:3000/api/docs"
