---
id: "jenkins-pipeline"
category: "devops"
course: "jenkins"
emoji: "🧱"
title: "Pipelines como código"
summary: "Stages e steps no Jenkinsfile declarativo, agentes e o que versionar junto do app."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Estruturar um pipeline em stages e steps"
  - "Escolher onde cada stage roda (agent)"
  - "Versionar o Jenkinsfile junto do código"
takeaways:
  - "Stage = fase; step = comando dentro da fase"
  - "Pipeline no repo = esteira versionada e auditável"
  - "agent define o ambiente de cada stage"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Por que guardar o Jenkinsfile no mesmo repositório do app?","hint":"Pense em mudar o build junto do código.","choices":["Porque o Jenkins exige","Para versionar a esteira junto: branch nova testa build novo","Para economizar disco"],"answer":"Para versionar a esteira junto: branch nova testa build novo","explanation":"Pipeline como código viaja com o branch: mudar dependência e ajustar o build saem no mesmo commit, testados juntos antes do merge."}
---

## Da caixa de cliques ao código

Jobs freestyle se configuram clicando na interface — rápido para começar, pesadelo para auditar, replicar ou revisar. O **pipeline como código** descreve a esteira num `Jenkinsfile` versionado junto do aplicativo.

## Anatomia mínima

```groovy
pipeline {
  agent any
  stages {
    stage('Instalar') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Testar') {
      steps {
        sh 'npm test'
      }
    }
    stage('Build') {
      steps {
        sh 'npm run build'
      }
    }
  }
}
```

- **pipeline** — o bloco raiz.
- **agent any** — qualquer executor disponível serve (depois refinamos).
- **stage** — uma fase nomeada, visível como coluna no gráfico do build.
- **steps/step `sh`** — os comandos de fato.

## Onde roda: agentes

`agent any` usa qualquer executor livre. Para controle fino, restrinja por rótulo — `agent { label 'docker' }` — garantindo, por exemplo, que builds de container rodem em máquinas com Docker. Agentes podem ser estáticos ou efêmeros (criados por build e descartados), o que isola sujeira entre execuções.

> Próximo passo: condições, paralelismo e segredos no Jenkinsfile.
