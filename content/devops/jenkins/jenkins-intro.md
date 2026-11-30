---
id: "jenkins-intro"
category: "devops"
course: "jenkins"
emoji: "🤖"
title: "CI: integrar todo dia"
summary: "O ciclo da integração contínua, o que o Jenkins automatiza e o primeiro job rodando."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Explicar o ciclo da integração contínua"
  - "Mapear as etapas de um pipeline (build, teste, entrega)"
  - "Rodar um primeiro job freestyle"
takeaways:
  - "CI = integrar cedo e com frequência, com verificação automática"
  - "Pipeline típico: checkout → build → teste → artefato"
  - "Job verde não garante qualidade, mas job vermelho garante problema"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual o principal ganho de integrar o código várias vezes ao dia?","hint":"Pense no tamanho do conflito.","choices":["Menos testes necessários","Conflitos pequenos e recentes, fáceis de resolver","Deploys maiores e raros"],"answer":"Conflitos pequenos e recentes, fáceis de resolver","explanation":"Integrações frequentes geram divergências pequenas e frescas na memória; branches de semanas acumulam conflitos grandes e esquecidos."}
---

## Integrar dói — então integre sempre

Juntar o trabalho de várias pessoas num branch principal dói proporcionalmente ao tempo separado. Integração contínua (CI) inverte a lógica: **integre várias vezes ao dia**, e cada integração dói quase nada. O Jenkins é o robô que executa a verificação a cada push, sem depender de ninguém lembrar.

## O pipeline padrão

Toda esteira tem o mesmo esqueleto, qualquer que seja a linguagem:

1. **Checkout** — baixa o código do commit.
2. **Build** — compila/empacota (`npm run build`, `mvn package`).
3. **Teste** — roda a suíte; falhou, para tudo.
4. **Artefato** — guarda o pacote versionado para deploy.

Se qualquer etapa falha, o pipeline fica **vermelho** e avisa o time. Verde significa "pronto para seguir", não "livre de bugs" — testes ruins passam verdes.

## Primeiro contato: job freestyle

O job mais simples no Jenkins executa comandos de shell ao ser disparado:

```bash
node --version
npm ci
npm test
npm run build
```

Configure o gatilho (a cada push, por polling ou webhook) e observe o histórico de bolinhas: azul/verde passou, vermelho quebrou. Esse feedback em minutos muda o comportamento do time — ninguém quer ser "quem quebrou o build".

> Próximo passo: pipelines como código com Jenkinsfile.
