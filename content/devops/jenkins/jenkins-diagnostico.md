---
id: "jenkins-diagnostico"
category: "devops"
course: "jenkins"
emoji: "🕵️"
title: "Build vermelho: diagnosticar"
summary: "Ler logs de trás para frente, classificar a falha e estabilizar builds instáveis."
level: "intermediário"
minutes: 10
order: 4
symbol: ""
objectives:
  - "Localizar a causa raiz no log do stage"
  - "Classificar falhas: código, ambiente ou flaky"
  - "Aplicar retries e timeouts com critério"
takeaways:
  - "Leia o log de baixo para cima: o erro está perto do fim"
  - "Falha que some sozinha é flaky — registre, não ignore"
  - "Retry mascara instabilidade; corrija a causa quando der"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Um teste falha 1 vez a cada 20 builds, sem mudança no código. Como classificar?","hint":"Falha intermitente sem causa no código tem nome.","choices":["Bug de lógica","Teste flaky","Erro de compilação"],"answer":"Teste flaky","explanation":"Flaky = passa e falha sem alteração no código (timing, rede, ordem de execução). Precisa de quarentena e correção, não de retry infinito que esconde o problema."}
---

## Leia de trás para frente

O log de um build quebrou tem centenas de linhas; a causa está quase sempre **perto do fim** — no stage vermelho, nas últimas 30 linhas. Abra o stage, role até o final e suba até o primeiro erro real (não os desdobramentos dele).

## Classifique antes de agir

1. **Código** — teste quebrou por mudança real: devolve ao autor com o trecho do log.
2. **Ambiente** — faltou dependência, disco cheio, rede instável: conserta a infra, não o app.
3. **Flaky** — falha intermitente sem causa no código: marque, isole (quarentena) e corrija a condição de corrida; retry cego só adia.

## Estabilizando com critério

```groovy
options {
  timeout(time: 20, unit: 'MINUTES')
}
```

Timeout global evita build pendurado consumindo executor para sempre. Retry (`retry(2)`) faz sentido para **rede instável** documentada — nunca como tapete para teste flaky. E a métrica que importa: taxa de vermelho por semana, caindo.

> Fim do curso. Para empacotar o artefato testado, veja Docker; para orquestrar, Kubernetes.
