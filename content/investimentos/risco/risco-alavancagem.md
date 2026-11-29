---
id: "risco-alavancagem"
category: "investimentos"
course: "risco"
emoji: "🏋️"
title: "Alavancagem: o amplificador nos dois sentidos"
summary: "Margem, opções, day trade alavancado — e a matemática da ruína."
level: "avançado"
minutes: 11
order: 46
symbol: "PETR4"
objectives:
  - "Explicar como alavancagem multiplica ganho E perda"
  - "Calcular o ponto de zeragem (margin call)"
  - "Decidir limite pessoal de alavancagem (ou zero)"
takeaways:
  - "Alavancagem 2× transforma −50% em −100% (zerou)"
  - "Custo de carregar posição corrói todo dia"
  - "Para 99% das pessoas, o limite sano é zero"
sources:
  - "conteúdo autoral do app"
exercise: {"type":"quiz","question":"Com alavancagem de 2×, uma queda de 50% no ativo resulta em quanto para você?","hint":"Multiplique a perda por 2.","choices":["−50%, igual","−100%: conta zerada","−25%, a corretora absorve"],"answer":"−100%: conta zerada","explanation":"2× multiplica os dois lados: −50% × 2 = −100%. Alavancagem transforma queda grande em ruína — e margin call pode zerar antes."}
---
## O que é, sem eufemismo

ALAVANCAGEM é operar com dinheiro que você não tem (margem da corretora, opções, futuros). 2× significa: cada 1% do ativo vira 2% para você — nos dois sentidos. Uma queda de 50% com 2× = −100% = conta zerada, sem volta. Não é "potencializar": é trocar retorno maior por risco de RUÍNA.

## A matemática da ruína

Com 2×, uma sequência −10%, −10%, −10% não dá −60%: dá destruição acelerada porque a base encolhe a cada perda (e a corretora pode zerar você no meio — margin call). Some o CUSTO (juros da margem, rolagem de futuro, prêmio de opção derretendo) e o relógio joga contra todo dia. Alavancado precisa estar certo RÁPIDO; investidor comum enriquece DEVAGAR.

## Os disfarces do dia a dia

Opções fora do dinheiro ("baratinhas"), day trade com margem alta, ETF alavancado, cripto com 10× na corretora gringa. Todos vendem o sonho do multiplicador e escondem a mesma conta. Se você não sabe calcular seu ponto de zeragem de cabeça, não deveria estar alavancado.

## Se mesmo assim (com rédea curta)

Regras de contenção para quem insiste em aprender: 1) teto de 5% do patrimônio em estratégias alavancadas, separado do núcleo; 2) stop e tamanho calculados ANTES (aula de sizing); 3) diário obrigatório operação a operação; 4) pare por 30 dias após 3 stops seguidos. Sem essas quatro, é cassino com internet.

## Exemplo guiado no app (passo a passo)

No paper trading: 1) simule a mesma tese com e sem alavancagem 2× por 1 mês; 2) compare drawdown máximo e noites de sono; 3) calcule quanto custaria carregar 30 dias. O paper existe para descobrir barato que alavancagem não é para você.

## Erros comuns e checklist

Erro 1: achar que stop resolve alavancagem (gap pula stop). Erro 2: aumentar alavancagem para "recuperar". Erro 3: ignorar custo de carregamento. Checklist: sei meu ponto de zeragem? teto de 5%? stops + diário? Se algum for não, desalavanque hoje.
