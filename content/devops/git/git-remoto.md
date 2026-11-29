---
id: "git-remoto"
category: "devops"
course: "git"
emoji: "☁️"
title: "Remotos e pull requests"
summary: "Sincronizar o repositório com um servidor, configurar upstream e colaborar por pull request."
level: "intermediário"
minutes: 10
order: 3
symbol: ""
objectives:
  - "Diferenciar fetch, pull e push"
  - "Configurar uma branch com upstream e trabalhar sem argumentos"
  - "Abrir e conduzir um pull request com mensagens de commit claras"
takeaways:
  - "fetch baixa sem alterar seu trabalho; pull baixa e integra"
  - "Upstream é o vínculo entre a branch local e a remota"
  - "Um PR bom conta uma história com commits pequenos e mensagens honestas"
sources:
  - "git-scm.com/book — GPL-2.0 (texto autoral)"
  - "docs.github.com — CC BY 4.0 (fatos e fluxo de pull request)"
exercise: {"type":"quiz","question":"Qual comando baixa as novidades do servidor sem alterar sua branch local?","hint":"Ele atualiza as referências remotas, mas não faz merge.","choices":["git fetch","git pull","git push"],"answer":"git fetch","explanation":"git fetch traz objetos e atualiza origin/sua-branch, mas não mexe na branch de trabalho nem faz merge."}
---

## O que é um remoto

Um remoto é uma cópia do repositório hospedada em outro lugar: GitHub, GitLab, Azure DevOps ou até uma pasta na rede. Ele não é um diretório mágico, apenas um apelido para uma URL, guardado na configuração do seu clone.

```bash
git remote -v
git remote add origin https://exemplo.com/time/projeto.git
```

O `git remote -v` lista os apelidos e as URLs. O nome `origin` é só a convenção para o remoto principal — poderia ser `central`. O `git clone` já cria esse vínculo; o `remote add` serve quando você inicializou o projeto com `git init` e só depois criou o servidor.

O Git mantém referências locais como `origin/main`, que representam "o que eu vi da main do servidor no último contato". Elas não se atualizam sozinhas: só mudam quando você executa um comando de rede.

## fetch, pull e push

Os três comandos fazem coisas diferentes, e confundi-los é a origem de metade dos sustos.

```bash
git fetch origin
git pull
git push
```

`git fetch` baixa commits, arquivos e tags que faltam, atualizando `origin/main` — mas **não** toca na sua branch de trabalho. É a opção segura para inspecionar o que chegou antes de integrar.

`git pull` é `fetch` seguido de integração na branch atual: por padrão um merge, ou um rebase se você configurar `pull.rebase = true`. Se houver mudanças locais não commitadas que colidam com o que chegou, o Git recusa ou pede decisão — commite ou guarde com `git stash` antes.

`git push` envia seus commits locais para o remoto. Ele falha se alguém enviou algo antes, porque o servidor não aceita sobrescrever história sem sinal explícito. Nesse caso, puxe, integre e envie de novo. `--force-with-lease` existe, mas é para casos deliberados de reescrita, nunca para "resolver" um push rejeitado.

## Upstream: o vínculo da branch

Na primeira vez que você envia uma branch nova, diga qual é a remota correspondente:

```bash
git push -u origin feature/login-social
```

A flag `-u` grava o **upstream**, o par remoto/branch que corresponde à sua branch local. Depois disso, `git push` e `git pull` funcionam sem argumentos, e `git status` informa quantos commits você está à frente ou atrás.

```bash
git branch -vv
```

Esse comando mostra cada branch local, o upstream e a posição relativa. É o jeito mais rápido de responder "minha branch está sincronizada?".

## Pull requests

Um pull request (ou merge request) é uma proposta de integrar uma branch em outra, acompanhada de discussão e verificação automática. O fluxo típico:

1. Crie uma branch a partir da `main` atualizada.
2. Faça commits pequenos e envie com `git push -u`.
3. Abra o PR descrevendo o problema, a solução e como testar.
4. Responda à revisão em novos commits, sem reescrever o que já foi discutido.
5. Depois da aprovação e do CI verde, faça o merge pela interface.

O PR não substitui o merge: ele organiza a conversa em volta dele. Um PR gigante com cinquenta arquivos recebe revisão superficial; um PR focado recebe revisão de verdade.

## Boas mensagens de commit

Uma mensagem útil responde **o que** e **por que**, não "como o arquivo foi salvo". Escreva o assunto no imperativo, curto, e detalhe no corpo quando necessário:

```text
Corrige cálculo de frete para CEP sem dígito verificador

O serviço retornava 500 quando o CEP tinha 8 dígitos e o corretor
esperava 9. Agora normalizamos antes de chamar a API.
```

Evite `ajustes`, `wip` e `correções diversas`. Se você não consegue resumir o commit em uma linha, provavelmente ele faz coisas demais: divida. O histórico é documentação permanente e é lido com muito mais frequência do que se imagina.
