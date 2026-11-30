---
id: "linux-rede"
category: "devops"
course: "linux"
emoji: "🌐"
title: "Rede e SSH no dia a dia"
summary: "Conectar com SSH e chaves, copiar com scp, testar portas e baixar com curl."
level: "iniciante"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Conectar via SSH com chaves em vez de senha"
  - "Copiar arquivos com scp"
  - "Diagnosticar conectividade e testar APIs com curl"
takeaways:
  - "Chave SSH > senha: mais forte e automatizável"
  - "scp usa a mesma sintaxe de origem e destino, local ou remoto"
  - "curl testa e depura APIs sem sair do terminal"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual a prática correta de autenticação SSH em servidores?","hint":"Senha pode ser adivinhada; chave não.","choices":["Senha curta igual em todos","Chave pública no servidor, privada com você","Login root liberado"],"answer":"Chave pública no servidor, privada com você","explanation":"O par de chaves elimina senhas trafegadas e permite automação; a privada nunca sai da sua máquina e o root direto fica desabilitado."}
---

## SSH com chaves

```bash
ssh-keygen -t ed25519          # gera o par (aceite o padrão)
ssh-copy-id usuario@servidor   # instala sua pública lá
ssh usuario@servidor           # entra sem senha
```

Gere o par uma vez, espalhe só a **pública**. A privada fica na sua máquina (idealmente com passphrase). Depois disso, desabilite login por senha e root direto no `sshd_config` do servidor.

## Copiando com scp

```bash
scp relatorio.pdf usuario@servidor:/tmp/
scp usuario@servidor:/var/log/app.log .
scp -r projeto/ usuario@servidor:/opt/
```

A sintaxe é sempre `origem destino`, com `usuario@host:` marcando o lado remoto e `-r` para pastas. Para sincronizar árvores grandes, o `rsync` é o primo mais eficiente.

## A porta está aberta?

```bash
ss -tlnp              # o que este servidor escuta
ping -c 3 host        # há rota até lá?
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/saude
```

`ss -tlnp` revela portas em escuta e qual processo as detém — "não conecta" muitas vezes é "nada escutando". O `curl` com `-w` extrai só o status HTTP, perfeito para healthchecks em scripts.

> Fim do curso. Para automatizar tarefas nesses servidores, veja o curso de Bash.
