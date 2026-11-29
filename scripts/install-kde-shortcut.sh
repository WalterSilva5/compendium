#!/usr/bin/env bash
# Instala o atalho do Compendium no menu do KDE (e na área de trabalho).
# Uso: ./scripts/install-kde-shortcut.sh [--no-desktop]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APPS="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
ICONS="${XDG_DATA_HOME:-$HOME/.local/share}/icons/hicolor"
DESKTOP_DIR="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"
LAUNCHER="$ROOT/scripts/compendium-desktop.sh"
ICON_SRC="$ROOT/desktop-tauri/src-tauri/icons"
CREATE_DESKTOP=1
[ "${1:-}" = "--no-desktop" ] && CREATE_DESKTOP=0

[ -f "$ICON_SRC/icon.png" ] || {
  echo "Ícones ausentes. Rode: cd $ROOT/desktop-tauri && npx tauri icon ../front/public/icons/icon-512x512.png" >&2
  exit 1
}

chmod +x "$LAUNCHER"
mkdir -p "$HOME/.local/bin"
ln -sf "$LAUNCHER" "$HOME/.local/bin/compendium"
mkdir -p "$APPS" \
  "$ICONS/32x32/apps" "$ICONS/64x64/apps" "$ICONS/128x128/apps" \
  "$ICONS/256x256/apps" "$ICONS/512x512/apps"

cp "$ICON_SRC/32x32.png" "$ICONS/32x32/apps/compendium.png"
cp "$ICON_SRC/64x64.png" "$ICONS/64x64/apps/compendium.png"
cp "$ICON_SRC/128x128.png" "$ICONS/128x128/apps/compendium.png"
cp "$ICON_SRC/128x128@2x.png" "$ICONS/256x256/apps/compendium.png"
cp "$ICON_SRC/icon.png" "$ICONS/512x512/apps/compendium.png"

# Remove entradas legadas do app antigo para o menu não exibir dois nomes.
for legacy in "$APPS/wsi-invest-ai.desktop" "$DESKTOP_DIR/wsi-invest-ai.desktop"; do
  if [ -f "$legacy" ]; then
    mv "$legacy" "$legacy.bak.$(date +%s)"
    echo "Atalho antigo movido: $legacy"
  fi
done

cat > "$APPS/compendium.desktop" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=Compendium
GenericName=Plataforma de aprendizado
Comment=Catálogo de aulas, progresso, objetivos e backup offline
Exec="$LAUNCHER" %U
Icon=compendium
Terminal=false
Categories=Education;
Keywords=aprender;cursos;estudo;tutoriais;
StartupNotify=true
StartupWMClass=compendium-desktop
EOF
chmod +x "$APPS/compendium.desktop"

if [ "$CREATE_DESKTOP" = "1" ] && [ -d "$DESKTOP_DIR" ]; then
  cp "$APPS/compendium.desktop" "$DESKTOP_DIR/compendium.desktop"
  chmod +x "$DESKTOP_DIR/compendium.desktop"
fi

if command -v kbuildsycoca6 >/dev/null 2>&1; then
  kbuildsycoca6 >/dev/null 2>&1 || true
elif command -v kbuildsycoca5 >/dev/null 2>&1; then
  kbuildsycoca5 >/dev/null 2>&1 || true
fi
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$APPS" >/dev/null 2>&1 || true
fi
if command -v gtk-update-icon-cache >/dev/null 2>&1; then
  gtk-update-icon-cache -q "$ICONS" >/dev/null 2>&1 || true
fi

echo "Atalho instalado: $APPS/compendium.desktop"
if [ -f "$DESKTOP_DIR/compendium.desktop" ]; then
  echo "Atalho na área de trabalho: $DESKTOP_DIR/compendium.desktop"
fi
echo "Comando: compendium (se ~/.local/bin estiver no PATH) ou clique em Compendium no menu"
