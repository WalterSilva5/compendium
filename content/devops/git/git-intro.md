---
id: "git-intro"
category: "devops"
course: "git"
emoji: "🌳"
title: "Git: o básico"
summary: "O que é versionamento, como criar um repositório e registrar a primeira mudança com commit."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Explicar o que um sistema de versionamento resolve"
  - "Criar um repositório com init ou clonar um existente"
  - "Registrar mudanças com add e commit e lê-las com log"
takeaways:
  - "O Git guarda fotografias do projeto, não apenas diferenças"
  - "add prepara; commit grava um ponto recuperável no histórico"
  - ".gitignore mantém dependências, builds e segredos fora do repositório"
sources:
  - "git-scm.com — GPL-2.0 (texto autoral)"
  - "git-scm.com/docs — GPL-2.0"
exercise: {"type":"quiz","question":"Qual comando grava no histórico o conteúdo que já está na staging area?","hint":"Ele pede uma mensagem com -m.","choices":["git add","git commit","git status"],"answer":"git commit","explanation":"git add move a mudança para a staging area; git commit transforma o que está preparado em um novo commit."}
---

## O problema que o Git resolve

Imagine manter o projeto em uma pasta com arquivos como `trabalho-final-v2-ok-agora-vai.zip`. Funciona até alguém perguntar o que mudou entre terça e quinta, quem escreveu determinada linha ou como voltar atrás de uma alteração que quebrou a tela de login. Versionar é registrar a evolução dos arquivos ao longo do tempo, com autor, data e uma mensagem explicando o porquê — de forma que qualquer estado anterior possa ser recuperado.

O Git faz isso de maneira distribuída: cada clone carrega o histórico inteiro, então consultar o passado, comparar versões e criar commits funcionam sem internet. Internamente ele guarda **fotografias** do conjunto de arquivos, não apenas as diferenças entre uma versão e outra, e só tira uma nova fotografia quando você pede.

## Criando ou clonando um repositório

Existem dois começos. Para um projeto novo, crie a pasta e inicialize:

```bash
mkdir meu-projeto
cd meu-projeto
git init
```

O `git init` cria a pasta oculta `.git`, onde ficam objetos, referências e configuração. Tudo ao redor dela é a sua **working tree**, a árvore de trabalho que você edita normalmente.

Para um projeto que já existe em outro lugar:

```bash
git clone https://exemplo.com/time/meu-projeto.git
```

O clone baixa os arquivos, o histórico completo e já configura um remoto chamado `origin` apontando para a URL de origem.

Antes do primeiro commit, vale identificar você mesmo. O Git grava autor e e-mail em cada registro:

```bash
git config --global user.name "Seu Nome"
git config --global user.email "voce@exemplo.com"
```

Sem `--global`, a configuração vale só para o repositório atual — útil quando você usa identidades diferentes em projetos pessoais e corporativos.

## O ciclo status, add e commit

O dia a dia gira em torno de três perguntas: o que mudou, o que entra no próximo registro e qual é o registro.

```bash
git status
git diff
git add src/app.js
git commit -m "Valida e-mail no cadastro"
```

`git status` mostra arquivos modificados, arquivos novos ainda não rastreados e o que já está preparado. `git add` move a mudança para a **staging area**, uma área de preparação que permite escolher exatamente o que vai no próximo commit. `git commit` grava esse conteúdo como um ponto do histórico.

Duas manias que valem desde o primeiro dia: rode `git diff` antes de preparar, para reler o que realmente mudou, e faça commits pequenos, com um assunto só. Um commit que mistura correção de bug, formatação e funcionalidade nova é difícil de revisar e impossível de reverter pela metade.

## Lendo o histórico

```bash
git log --oneline --graph --decorate
git show 3f2a1c9
git blame src/app.js
```

`log` lista os commits do mais recente para o mais antigo. `--oneline` compacta cada um em uma linha, `--graph` desenha as ramificações e `--decorate` indica onde estão branches e tags. `git show` exibe um commit específico com o diff completo. Já `git blame` mostra, linha a linha de um arquivo, qual commit introduziu cada trecho.

## O que não versionar

Nem tudo deve entrar no histórico: dependências baixadas, artefatos de build e arquivos locais com senhas. A lista fica em um arquivo `.gitignore` na raiz:

```gitignore
node_modules/
dist/
.env
*.log
```

Com isso o `status` para de listar esses caminhos. Atenção: se um arquivo já foi commitado antes de entrar no `.gitignore`, ele continua rastreado. Nesse caso, remova-o do índice com `git rm --cached arquivo` e faça um novo commit.

Commits são a unidade de tudo no Git: branches, reversões e revisões operam sobre eles. Registrar bem desde o início vale mais do que qualquer comando avançado.
