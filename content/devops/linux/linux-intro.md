---
id: "linux-intro"
category: "devops"
course: "linux"
emoji: "🐧"
title: "Linux: o sistema dos servidores"
summary: "Distribuições, terminal, sistema de arquivos e o manual embutido que responde tudo."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Diferenciar kernel, distribuição e shell"
  - "Navegar e manipular arquivos pelo terminal"
  - "Consultar ajuda com man e --help"
takeaways:
  - "Kernel + ferramentas + empacotamento = distribuição"
  - "Tudo é arquivo: configuração, dispositivo, processo"
  - "man e --help respondem antes do Google"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que `man ls` faz?","hint":"man = manual.","choices":["Lista arquivos","Abre o manual do comando ls","Instala o ls"],"answer":"Abre o manual do comando ls","explanation":"O man exibe a documentação completa do comando: descrição, opções e exemplos. É a primeira fonte antes de buscar fora."}
---

## Por que Linux domina servidores

O kernel Linux é livre, estável e roda em qualquer hardware — de roteador a supercomputador. Em cima dele, cada **distribuição** empacota ferramentas e um gerenciador de pacotes: Debian/Ubuntu usam `apt`, Red Hat/Fedora usam `dnf`, Arch usa `pacman`. Para operar servidores, a família Debian/Ubuntu é o ponto de partida mais comum.

## O terminal sem medo

```bash
pwd            # onde estou
ls -la         # o que há aqui (incluindo ocultos)
cd /var/log   # entrar numa pasta
```

O prompt termina em `$` (usuário comum) ou `#` (root). O hábito base: `pwd` antes de agir, `ls` antes de mexer — orientação antes de operação.

## Tudo é arquivo

No Linux, configuração (`/etc`), logs (`/var/log`), dispositivos (`/dev`) e até informações de processo (`/proc`) aparecem como arquivos. Isso unifica tudo: ler, buscar e redirecionar usam as mesmas ferramentas.

```bash
cat /etc/os-release   # qual distribuição é esta
ls /var/log           # onde moram os logs
```

## Ajuda embutida

```bash
ls --help     # resumo rápido
man ls        # manual completo (q sai)
```

Quase todo comando responde `--help`; os principais têm página de manual. Criar o reflexo de consultar antes de decorar economiza horas ao longo da carreira.

> Próximo passo: permissões — quem pode ler, escrever e executar.
