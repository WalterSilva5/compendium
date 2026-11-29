#!/usr/bin/env bash
# [DESCONTINUADO] Preparava o shell Electron (legado removido).
# O caminho desktop nativo agora é o Tauri: ./scripts/build-tauri.sh
set -euo pipefail

echo "❌ Shell Electron descontinuado (pasta electron/ removida)."
echo "   Use o caminho nativo:"
echo "   ./scripts/build-tauri.sh && (cd desktop-tauri && npm run dev)"
exit 1
