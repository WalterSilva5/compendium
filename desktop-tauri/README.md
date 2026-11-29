# Compendium Desktop (Tauri v2)

Shell **Tauri** fino sobre a UI Angular + sidecar **NestJS**. O Tauri não reimplementa produto:
ele abre a janela, espera o sidecar ficar saudável e carrega `http://127.0.0.1:9778` (API + UI na
mesma origem). Mesmo padrão do Relay, trocando o Electron pelo WebView do sistema.

## Rodar em dev

```bash
# na raiz do repositório
./scripts/build-tauri.sh          # acervo + Angular + NestJS LITE + template.db + CLI
cd desktop-tauri && npm run dev
```

O primeiro build Rust baixa crates e compila (alguns minutos). O banco fica em
`~/.config/Compendium/compendium.db`; os backups em `~/.config/Compendium/backups`.

## Sidecar LITE

O shell usa **apenas o backend lite** (`back/dist-lite`, gerado por `npm run build:lite` no
`back/`): mesma porta 9778, serve a UI e a `/api`. O backend completo (`back/dist`) **não é mais
empacotado nem executado** pelo shell:

- `scripts/build-tauri.sh` roda `npm run build:lite` e **falha com erro explícito** se
  `back/dist-lite/main-lite.js` não aparecer (não cai silenciosamente no completo).
- O shell resolve a entrada em `dist-lite/` (aceita `main-lite.js` ou `main.js` dentro do
  `dist-lite`, nunca `back/dist`), com cwd em `back/` para achar o `node_modules`.
- Env do sidecar: `PORT=9778`, `DATABASE_URL`, `CONTENT_DIR`, `UI_DIR` (build do front),
  `BACKUP_DIR`, `AUTH_ENABLED=false`, `ENABLE_CRON=true`. Log em
  `~/.config/Compendium/tauri-sidecar.log`.

## Tray de sistema (feature opcional `tray`)

O tray é uma **feature Rust opcional** porque depende de `libayatana-appindicator` no ambiente —
que não está instalada nesta máquina. O build default segue verde sem ela.

```bash
# dependência de runtime (não instalada aqui; sem ela o tray apenas não aparece)
sudo apt install libayatana-appindicator3-1

# validar/rodar com tray
cd src-tauri && cargo check --features tray
cd .. && npm run dev:tray     # ou npm run build:tray
```

Comportamento: tray icon (ícone default do app) com menu **Mostrar** (foca a janela, igual ao
single-instance) e **Sair** (encerra o app; o `RunEvent::Exit` já derruba o sidecar). Sem
libayatana em runtime, a criação do tray falha e o shell só loga `tray indisponível` — o app
continua funcionando normalmente. A compilação não exige a lib (o `libappindicator-sys` usa
`libloading`/dlopen em runtime).

## Estrutura

- `src-tauri/src/main.rs` — janela, instância única, healthcheck, ciclo do sidecar e tray (cfg).
- `src-tauri/tauri.conf.json` — identifier, resources (lite) e bundle deb/AppImage.
- `web/index.html` — placeholder exigido pelo `frontendDist`; a UI real é servida pelo NestJS.
- `src-tauri/icons/` — ícones (gerados com `npx tauri icon`).

## Empacotar

```bash
npm run build                  # AppImage + deb
npx tauri build --no-bundle    # só o binário
```

O bundle inclui `back/dist-lite`, `back/node_modules`, `template.db`, `content/` e `ui/`
(`shortDescription`: "Compendium — acervo de estudo offline").

## Limitações

- Tray exige `libayatana-appindicator3` instalada em runtime (feature `tray`, opcional).
- O `node` do sidecar é o do sistema (ou `COMPENDIUM_NODE`/resource `sidecar/node`); um binário
  único com `pkg` seguiria como passo futuro.
- Empacotamento validado só em `cargo check` (com e sem `tray`) + `tauri dev`.
