---
id: "jenkins-avancado"
category: "devops"
course: "jenkins"
emoji: "⚙️"
title: "Ramos, paralelismo e segredos"
summary: "Executar stages em paralelo, condicionar por branch e injetar credenciais sem vazar."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Paralelizar stages independentes"
  - "Condicionar execução com when"
  - "Usar credenciais sem expor valores no log"
takeaways:
  - "Paralelo acelera; o tempo do pipeline é o do ramo mais lento"
  - "when evita trabalho inútil (ex.: deploy só na main)"
  - "withCredentials mascara segredos no log"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Como impedir que o stage de deploy rode em branches de feature?","hint":"Existe uma diretiva de condição por branch.","choices":["Apagando o stage","when { branch 'main' }","Rodando manualmente sempre"],"answer":"when { branch 'main' }","explanation":"O bloco when condiciona o stage: só executa quando a expressão é verdadeira — deploy restrito à main é o caso clássico."}
---

## Paralelizar o independente

Lint, testes unitários e build não dependem entre si — rode juntos:

```groovy
stage('Verificar') {
  parallel {
    stage('Lint') { steps { sh 'npm run lint' } }
    stage('Testes') { steps { sh 'npm test' } }
    stage('Build') { steps { sh 'npm run build' } }
  }
}
```

O tempo do bloco é o do ramo mais lento, não a soma. Em pipelines longos, é a otimização mais barata que existe.

## Condicionar com when

```groovy
stage('Deploy') {
  when { branch 'main' }
  steps { sh './deploy.sh' }
}
```

Deploy em toda branch de feature seria caos (e custo). O `when` aceita branch, tags, mudanças em paths e expressões — use para pular o que não faz sentido naquele contexto.

## Segredos sem vazamento

Tokens e senhas nunca vão hardcoded no Jenkinsfile. Cadastre em **Credentials** e injete com `withCredentials`:

```groovy
withCredentials([string(credentialsId: 'api-token', variable: 'TOKEN')]) {
  sh 'curl -H "Authorization: Bearer $TOKEN" ...'
}
```

O Jenkins **mascara** o valor no log (mostra `****`). E ative o mascaramento global: log com segredo em texto claro é incidente de segurança esperando para acontecer.

> Próximo passo: diagnosticar builds vermelhos como um detetive.
