# Scripts

- `install.sh` — dependências, `.env`, acervo, banco e build do backend **lite**.
- `up.sh` — sobe a API **lite** (porta 3000, em background) e o frontend (porta 4200) no ambiente local.
- `build-desktop.sh` — **descontinuado** (Electron removido): aponta para o caminho nativo `build-tauri.sh`.
- `build-tauri.sh` — prepara o app Tauri (principal): acervo, Angular, NestJS **lite**, template do SQLite, CLI e ícones.
- `compendium-desktop.sh` — lançador do app Tauri (atalho KDE); resolve release/debug e valida `dist-lite`, UI e `template.db`.
- `install-kde-shortcut.sh` — instala o Compendium no menu do KDE, na área de trabalho e o comando `compendium`.
- `desktop-smoke.sh` — smoke headless do caminho desktop NATIVO (health + UI + SPA fallback) com o sidecar **lite** (`dist-lite`).
- `backup.sh` — copia o banco SQLite (`back/prisma/dev.db`) para `backups/` com retenção de 7 dias.
- `restore.sh` — restaura o banco a partir de um arquivo de backup em `backups/`.
- `self-maintenance.sh` — degrau L6: cria worktree isolado, roda testes/builds (back+front), corrige via OpenCode CLI em caso de falha e gera relatório para PR manual (sem push/merge automático; ver `docs/15-self-maintenance.md`).
