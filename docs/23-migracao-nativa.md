# 23 — Migração nativa (fim do shell legado)

Documento da migração do Compendium para o **app nativo**: o desktop passa a ser
exclusivamente **Tauri v2 + sidecar NestJS lite**, e o shell legado (Electron 38) foi
**descontinuado e removido** do repositório. Este doc registra a decisão, os comparativos de
recursos e o caminho de build/dev do app nativo.

## Objetivo e decisão

1. **Shell nativo e leve.** O Electron embarca um Chromium inteiro no pacote do shell. O
   Tauri usa o **WebView do sistema** (WebKitGTK no Linux, WebView2 no Windows, WKWebView no
   macOS): o shell é um binário Rust pequeno, sem navegador embutido. Detalhes do shell:
   [21-tauri.md](21-tauri.md).
2. **Sidecar lite para o produto.** O backend completo carrega market, insights, scheduler,
   paper, banking etc. que o Compendium não usa. O **lite** carrega saúde + modo local + acervo +
   backup + notas (Documents) + provedores de IA + tutor + Obsidian, com o SDK da OpenAI e o
   `pdf-parse` **sob demanda**; o RSS fica em ~137 MB.
3. **Um único caminho desktop.** Manter dois shells dobrava o custo de empacotamento e
   validação. O Tauri ficou maduro o suficiente (janela após healthcheck, instância única,
   ciclo de vida do sidecar) e o legado foi desligado.

### Estado do Electron

**Descontinuado, pasta removida.** O primeiro caminho desktop do Compendium foi um shell
Electron 38 no padrão do Relay (shell fino + sidecar + UI same-origin, com
`ELECTRON_RUN_AS_NODE=1` no pacote). Substituído pelo Tauri, foi mantido como legado até a
paridade de empacotamento; com a paridade atingida, `electron/` e `docs/20-electron.md` foram
removidos do repositório e **o smoke antigo do Electron (health + UI + janela oculta
`rendered=true`) não se aplica mais**. A validação do desktop agora é `cargo check` +
`tauri dev` (ver § "Como rodar em dev").

## Comparativo de shell: Tauri vs Electron

| | Electron 38 (descontinuado) | Tauri v2 (atual) |
|---|---|---|
| Engine de render | Chromium embutido no shell | **WebView do sistema** (WebKitGTK no Linux) |
| RSS do shell (Linux) | ~380–450 MB — **estimativa de referência, não medido nesta máquina** (shell descontinuado antes da medição final) | WebKitWebProcess + rede ~380 MB — **medido em dev nesta máquina** (doc 22 §11 / doc 21 § "Medição"); binário Rust do shell: **a medir no build final** |
| Pacote | centenas de MB de Chromium embutido no AppImage/deb | binário Rust pequeno + resources (sidecar, conteúdo, UI) — **a medir no build final** |
| Dependência de sistema | nenhuma (tudo embutido) | WebKitGTK (Linux) / WebView2 (Windows) / WKWebView (macOS) |

Leitura honesta dos números: no **Linux** o ganho de RSS do Tauri é modesto, porque o
WebKitGTK também é pesado; o ganho grande aparece no **tamanho do pacote** (sem Chromium
embutido), no Windows (WebView2 do sistema, mais leve que WebKitGTK) e na superfície de
atualização (WebView acompanha o SO). Números sem origem marcada como medido devem ser
tratados como "a medir no build final".

## Sidecar: completo vs lite

| Sidecar | Módulos carregados | RSS |
|---|---|---|
| Completo (`back/dist`) | tudo: AI SDK, market, insights, scheduler, auth, catálogo, backup — **legado da base, fora do produto** | **~493 MB** — medido em dev nesta máquina (doc 22 §11 / doc 21 § "Medição") |
| **Lite (`back/dist-lite`)** | saúde + modo local + acervo + backup + notas + provedores IA + tutor + Obsidian (SDK/PDF lazy) | **~137 MB medidos** (140.636 KB, `node dist-lite/main-lite.js`) — ~72% abaixo do completo (~493 MB) |

## Caminho do build nativo

```bash
# raiz do repo
./scripts/build-tauri.sh     # acervo (content/index.json) → UI Angular → back lite → template.db → CLI Tauri

cd desktop-tauri
npm run build                # tauri build → bundle .deb + AppImage (targets em tauri.conf.json)
npx tauri build --no-bundle  # opcional: só o binário, mais rápido
```

- O `scripts/build-tauri.sh` agora constrói o **back lite** (`npm run build:lite` →
  `back/dist-lite`) no lugar do build completo; os `bundle.resources` do `tauri.conf.json`
  embarcam o sidecar lite, o conteúdo, a UI e o `template.db`.
- **Build lite mínimo.** O `tsconfig.build-lite.json` compila apenas o grafo alcançável a partir
  de `main-lite.ts`: o `dist-lite` (~688 KB, 141 arquivos) não contém `market`, `portfolio`,
  `prediction`, `auth` nem os demais módulos de investimento.
- **Tray via feature flag.** O tray do shell é opcional e fica atrás de uma feature flag do
  Cargo (`--features tray` no `src-tauri`), porque a dependência de sistema
  (`libayatana-appindicator3`) não está disponível em todas as máquinas. O build padrão
  compila e roda **sem tray**; com a flag, o tray entra junto do ciclo de janela/tray do
  shell.

## Como rodar em dev

```bash
(cd back && npm run build:lite)          # gera back/dist-lite
PORT=9778 node back/dist-lite/main-lite.js    # sidecar lite: UI + /api em 127.0.0.1:9778
(cd desktop-tauri && npm run dev)        # shell Rust: healthcheck na 9778 e abre a janela
```

O sidecar aceita as mesmas variáveis do shell: `PORT`, `DATABASE_URL`, `CONTENT_DIR`,
`UI_DIR`, `BACKUP_DIR` (ver [21-tauri.md](21-tauri.md)). Dados em
`~/.config/Compendium/` (SQLite, backups, log).

## Próximos passos

1. **AppImage/deb publicados**: rodar `tauri build` até o bundle final, validar instalação e
   preencher as células restantes "a medir" (RSS do binário do shell, tamanho do
   pacote).
2. **Auto-update**: `tauri-plugin-updater` com assinatura dos artefatos.
3. **Quirks do WebKitGTK**: validar telas e temas (PrimeNG, ECharts, claro/escuro) no WebView
   do sistema — render pode divergir do Chromium em detalhes.
