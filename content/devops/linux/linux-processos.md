---
id: "linux-processos"
category: "devops"
course: "linux"
emoji: "⚙️"
title: "Processos e systemd"
summary: "Ver o que roda com ps, sinalizar com kill e gerenciar serviços com systemctl e journalctl."
level: "iniciante"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Listar e filtrar processos"
  - "Encerrar processos com sinais adequados"
  - "Controlar serviços e ler seus logs"
takeaways:
  - "ps aux + grep localiza; kill -15 pede, kill -9 impõe"
  - "systemctl gerencia serviços; enable liga no boot"
  - "journalctl -u mostra o log do serviço"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Por que preferir kill -15 a kill -9?","hint":"Um pede, o outro impõe.","choices":["Porque é mais rápido","Porque o -15 deixa o programa limpar antes de sair","Porque -9 não funciona"],"answer":"Porque o -15 deixa o programa limpar antes de sair","explanation":"SIGTERM (-15) pede encerramento educado: o programa salva estado e fecha conexões. SIGKILL (-9) mata na hora, arriscando dados pela metade."}
---

## O que está rodando?

```bash
ps aux | grep nginx
top   # visão viva: CPU, memória, ordenado
```

O `ps aux` lista todos os processos; o `grep` filtra. O `top` (ou `htop`) mostra ao vivo quem consome CPU e memória — primeira parada quando o servidor "está lento".

## Encerrando com educação

```bash
kill 1234        # SIGTERM: "por favor, encerre"
kill -9 1234     # SIGKILL: encerra na marra
```

Sempre tente o padrão (TERM) antes do `-9` (KILL). Programas bem escritos capturam o TERM para salvar trabalho; o KILL não dá chance. `killall nginx` mira pelo nome quando há vários PIDs.

## Serviços com systemd

Servidores modernos usam **systemd** para manter serviços vivos:

```bash
systemctl status nginx
sudo systemctl restart nginx
sudo systemctl enable nginx   # liga junto no boot
```

`status` mostra se está ativo, há quanto tempo e as últimas linhas de log. `enable` garante que sobreviva a um reboot — serviço que não sobe sozinho após reiniciar é incidente anunciado.

## Logs do serviço

```bash
journalctl -u nginx -f        # acompanha ao vivo
journalctl -u nginx --since "1 hour ago"  # recorte por tempo
```

O `journalctl -u` filtra o diário do sistema pelo serviço. Combinado com os arquivos em `/var/log`, cobre praticamente todo diagnóstico.

> Próximo passo: rede e SSH — alcançar e inspecionar máquinas remotas.
