# 21 — Desktop Tauri

Decisão: o caminho desktop do Compendium é **Tauri v2**, mantendo a UI Angular e o
sidecar NestJS — é o único shell desktop do produto. Objetivo da transição, comparativos
de recursos e histórico: [23-migracao-nativa.md](23-migracao-nativa.md).

## Por que Tauri

- **Sem Chromium embutido**: usa o WebView do sistema (WebKitGTK no Linux, WebView2 no Windows,
  WKWebView no macOS). O shell é um binário Rust pequeno.
- **Reaproveita 100%** da UI Angular e da API NestJS — não reescreve o produto.
- **Tray/updater/instância única** via plugins Tauri (tray fica para a fase 2 neste ambiente:
  falta `libayatana-appindicator3`).
- Mesmo padrão do Relay: shell fino + UI servida pelo backend na mesma origem.

## Arquitetura

```
+---------------------------+        HTTP 127.0.0.1:9778       +---------------------------+
|      Tauri (Rust)         |  ----------------------------->  |      Sidecar NestJS       |
|  janela · single-instance |                                  |  /api + UI Angular (/)    |
|  healthcheck · ciclo      |  <-----------------------------  |  Prisma · SQLite · conteúdo|
+---------------------------+                                  +---------------------------+
```

- **Tauri** (`desktop-tauri/src-tauri`): cria a janela depois do healthcheck, mantém instância
  única e mata o sidecar no exit. Não contém regra de produto.
- **NestJS** (`back/`): serve API + UI na mesma origem (`UI_DIR`), com SQLite, acervo e backup.
- **Dados**: `~/.config/Compendium/compendium.db`, backups em `~/.config/Compendium/backups`,
  log em `~/.config/Compendium/tauri-sidecar.log`.
- **Dev**: Tauri usa o `node` do sistema (ou `COMPENDIUM_NODE`); os resources (conteúdo/UI/
  template) são copiados pelo CLI para `src-tauri/target/debug/`.

## Rodar em dev

```bash
./scripts/build-tauri.sh          # acervo + Angular + NestJS + template.db + CLI Tauri
cd desktop-tauri && npm run dev
```

## Atalho no KDE

```bash
./scripts/install-kde-shortcut.sh
```

Instala:

- entrada no menu: `~/.local/share/applications/compendium.desktop`
- atalho na área de trabalho (`xdg-user-dir DESKTOP`, ex.: `~/Área de trabalho`)
- ícones em `~/.local/share/icons/hicolor/*/apps/compendium.png`
- comando `compendium` em `~/.local/bin` (se estiver no PATH)

O `.desktop` aponta para `scripts/compendium-desktop.sh`, que resolve o binário
release/debug do Tauri, valida `back/dist`, `front/dist` e `template.db`, e registra falhas em
`~/.config/Compendium/launcher.log` (com notificação do desktop). Para testar sem clicar:

```bash
gtk-launch compendium
```

O primeiro `npm run dev` compila Rust/crates (alguns minutos). O shell sempre usa o sidecar
(node do sistema, ou o binário apontado em `COMPENDIUM_NODE`).

## Estrutura reutilizável (para outros projetos)

```
desktop-tauri/
├── package.json                 # CLI Tauri (npm run dev/build)
├── web/index.html               # placeholder do frontendDist (UI real vem do sidecar)
└── src-tauri/
    ├── Cargo.toml               # tauri 2, single-instance, ureq
    ├── build.rs
    ├── tauri.conf.json          # identifier, resources, bundle
    ├── capabilities/default.json
    ├── icons/
    └── src/main.rs              # sidecar.rs + janela + healthcheck
```

Para replicar em outro projeto:
1. Copie `desktop-tauri/` e ajuste `productName`, `identifier` e portas.
2. No `main.rs`, ajuste `PORT` e os paths do sidecar (`sidecar/back/dist/main.js` ou binário).
3. No `tauri.conf.json`, aponte `bundle.resources` para o backend, conteúdo e UI do projeto.
4. O backend precisa aceitar `PORT`, `DATABASE_URL`, `CONTENT_DIR`, `UI_DIR`, `BACKUP_DIR`.
5. O frontend precisa chamar a API por **URL relativa** (`/api`) para funcionar same-origin.

## Empacotar

```bash
cd desktop-tauri
npm run build          # AppImage + deb (config em tauri.conf.json)
npx tauri build --no-bundle   # só o binário, mais rápido
```

O `bundle.resources` inclui `back/dist`, `back/node_modules`, `template.db`, `content/` e `ui/`.
Para produção, o próximo passo é reduzir o sidecar:

- **pkg/Node SEA** para um binário único do NestJS (sem `node_modules`), ou
- **bundle enxuto** com `npm ci --omit=dev` + poda de módulos, ou
- **backend lite** (só catálogo/progresso/objetivos/backup) para o app de aprendizado.

## Medição (dev, nesta máquina)

| Componente | RSS |
|---|---|
| Tauri shell (Rust, dev) | pequeno (processo próprio) |
| WebKitWebProcess + rede | ~380 MB |
| Sidecar NestJS completo | ~493 MB |
| **Total observado** | **~870 MB** |

O Tauri removeu o Chromium do **shell**, mas o sidecar NestJS completo (AI, mercado, insights,
scheduler etc.) virou o maior custo. O shell não é o gargalo.

## Próximos passos

1. **Backend lite para desktop**: importar só Auth/Tenants/Health/Catalog/Backup/Documents;
   estimativa de queda grande no RSS (sem AI SDK, market, insights, scheduler).
2. Tray (instalar `libayatana-appindicator3` e habilitar `tauri/tray-icon`).
3. Auto-update (`tauri-plugin-updater`) e assinatura.
4. Testar o WebView do sistema (WebKitGTK) com PrimeNG/ECharts em telas e temas.
5. Rodar `tauri build --no-bundle` em release e medir disco/binário.

## Limitações atuais

- Sem tray (dependência de sistema ausente).
- Empacotamento `deb`/AppImage não validado nesta máquina (só `cargo check` + `tauri dev`).
- Sidecar completo: recursos altos; ver "Próximos passos".
