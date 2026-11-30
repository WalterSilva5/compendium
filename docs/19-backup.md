# 19 — Backup do tracking (SQLite)

O tracking de estudos (aulas concluídas, tentativas e objetivos) fica no **SQLite local**
(`back/prisma/dev.db`). O Compendium faz backup periódico do banco inteiro para um diretório
escolhido pelo usuário.

## Configuração

Tela: **`/app/backup`** (menu Sistema → Backup).

| Ajuste | Padrão | Descrição |
|---|---|---|
| Ativar backup | `true` | Liga/desliga o backup automático |
| Diretório | `<repo>/backups` | Aceita caminho absoluto, relativo ao repo ou `~/...` |
| Frequência | `daily` | `daily` (24h) ou `weekly` (7 dias) |
| Cópias mantidas | `7` | Backups mais antigos são removidos |

As configurações ficam na tabela `AppSetting` (chave/valor), dentro do próprio banco — então
também são levadas no backup.

## Como funciona

- Um cron **de hora em hora** (`BackupScheduler`) verifica se o intervalo configurado venceu.
- O snapshot usa **`VACUUM INTO`**, que gera um arquivo consistente mesmo com a API rodando
  (sem parar o banco). Se o SQLite não suportar, há fallback para cópia direta do arquivo.
- O arquivo é nomeado `compendium-YYYYMMDD-HHmmss.db`; se houver colisão no mesmo segundo,
  ganha sufixo `-1`, `-2`…
- Após gerar, aplica a retenção (mantém as N cópias mais recentes) e registra:
  `backup.lastAt`, `backup.lastFile`, `backup.lastError`.
- `ENABLE_CRON=false` desliga o agendador (o botão "Fazer backup agora" continua funcionando).

## Endpoints

| Método | Rota | O que faz |
|---|---|---|
| GET | `/api/backup/settings` | Configuração + status (`due`, `nextDueAt`, `dbFile`) |
| PUT | `/api/backup/settings` | Salva `enabled`, `dir`, `frequency`, `retention` |
| POST | `/api/backup/run` | Executa um backup agora |
| GET | `/api/backup/files` | Lista os backups do diretório |

Em modo local (`AUTH_ENABLED=false`) qualquer usuário local acessa. Com autenticação ligada,
o `BackupGuard` restringe a `ADMIN_EMAILS` (o backup é global, não por tenant).

## Restaurar

1. Pare a API (`Ctrl+C` ou encerre o processo na porta 3000).
2. Rode:
   ```bash
   ./scripts/restore.sh /caminho/compendium-YYYYMMDD-HHmmss.db
   ```
3. Suba de novo com `./scripts/up.sh`.

## Backup manual por CLI

```bash
./scripts/backup.sh            # usa BACKUP_DIR ou <repo>/backups
BACKUP_DIR=/mnt/disco/backup ./scripts/backup.sh
```

## Observações

- O diretório precisa ser gravável pelo usuário que roda a API.
- O backup é do banco inteiro: inclui progresso, objetivos, notas, configurações e credenciais de IA.
- Como o app é local-first, o arquivo nunca sai da máquina — a menos que o diretório escolhido
  seja um mount de rede/serviço de sincronização.
