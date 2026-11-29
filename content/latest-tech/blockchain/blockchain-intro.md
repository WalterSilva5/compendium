---
id: "blockchain-intro"
category: "latest-tech"
course: "blockchain"
emoji: "⛓️"
title: "Blockchain: confiança sem intermediário"
summary: "Como blocos, hashes e consenso sustentam um registro compartilhado que ninguém controla sozinho."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Explicar que problema um registro distribuído resolve"
  - "Descrever como o hash do bloco anterior forma a cadeia"
  - "Diferenciar imutabilidade prática de promessa absoluta"
takeaways:
  - "Cada bloco referencia o hash do anterior, encadeando o histórico"
  - "Alterar o passado exige refazer trabalho e vencer o consenso da rede"
  - "Blockchain protege a integridade do registro, não a verdade do dado na origem"
sources:
  - "bitcoin.org (referência) — material autoral"
  - "ethereum.org — CC BY 4.0 (referência, texto autoral)"
exercise: {"type":"quiz","question":"Se uma transação registrada em um bloco antigo for alterada, o que acontece com a cadeia?","hint":"O hash é calculado sobre o conteúdo do bloco.","choices":["O hash do bloco muda e o encadeamento seguinte deixa de bater.","A rede corrige o valor automaticamente.","Nada muda, porque o hash não depende do conteúdo."],"answer":"O hash do bloco muda e o encadeamento seguinte deixa de bater.","explanation":"Como cada bloco aponta para o hash do anterior, mudar o conteúdo invalida o elo e todos os blocos seguintes precisariam ser recalculados."}
---

## O problema do livro compartilhado

Imagine um caderno de registros mantido por várias empresas que não confiam umas nas outras. Cada uma tem sua cópia, e todas precisam concordar sobre a ordem dos lançamentos. Se alguém puder apagar ou reescrever uma linha, o caderno perde valor. Blockchain é uma forma de manter esse caderno compartilhado sem um dono central: as regras ficam no software e qualquer nó pode verificar o histórico.

A ideia não é "guardar tudo para sempre". É registrar fatos de forma que alterar o passado exija um esforço detectável e caro. Confiança deixa de vir de uma autoridade e passa a vir da verificação: qualquer participante pode recalcular os hashes e conferir a cadeia.

## O bloco e o hash

Um bloco agrupa transações e um cabeçalho com metadados. Entre eles estão o hash do bloco anterior, o timestamp e, no caso do Bitcoin, um nonce. O hash é uma impressão digital calculada sobre o conteúdo: mude um caractere e o resultado muda por completo.

```text
bloco 1: hash = 8f3a...  (anterior: 0000...)
bloco 2: hash = c91d...  (anterior: 8f3a...)
bloco 3: hash = 47be...  (anterior: c91d...)
```

Cada bloco aponta para o hash do anterior. Isso forma uma cadeia: para alterar uma transação no bloco 1, seria preciso recalcular o hash do bloco 1, depois o do bloco 2, e assim por diante. O trabalho cresce com a profundidade. Além disso, os nós guardam a regra de qual cadeia é válida, então uma cópia isolada com histórico diferente é rejeitada.

As transações dentro do bloco também são resumidas em uma **raiz de Merkle**, que permite provar que uma transação pertence ao bloco sem baixar todas as outras. É um detalhe de eficiência importante para redes grandes.

## Por que reescrever é caro

"Dado imutável" é uma simplificação. O que existe é um histórico cuja reescrita é economicamente inviável na maior parte dos casos. Em redes com prova de trabalho, alterar blocos antigos exige refazer o cálculo computacional e superar a cadeia aceita pela maioria. Em redes com prova de participação, exige controlar uma fração enorme do capital em stake, o que seria punido.

Ainda assim, reorganizações acontecem: dois mineradores podem encontrar blocos quase ao mesmo tempo, e a rede escolhe temporariamente um ramo. Transações muito recentes têm risco maior de reversão. Por isso, sistemas sérios esperam um número de confirmações antes de considerar um pagamento liquidado.

Imutabilidade, portanto, é uma propriedade prática e probabilística, não uma promessa mágica. A segurança depende de a rede ser descentralizada o suficiente para que nenhum grupo consiga reescrever o histórico sozinho.

## A rede e o consenso

Uma blockchain pública é mantida por nós. Nós completos baixam e validam blocos, aplicando as regras: assinaturas válidas, saldo suficiente, formato correto. Mineradores ou validadores propõem novos blocos; os demais verificam e propagam.

O consenso é o mecanismo que faz todos convergirem para a mesma história sem um coordenador. Ele não elimina a latência da rede nem garante verdade sobre o mundo real: garante que o registro interno siga as regras combinadas. Se um dado falso entra com assinatura válida, a blockchain o registra fielmente — ela protege a integridade do registro, não a veracidade da informação na origem.

## O que blockchain não resolve

Blockchain não é banco de dados mais rápido nem solução para todo problema de confiança. Se existe uma autoridade legítima e os participantes confiam nela, um banco tradicional costuma ser mais simples, barato e rápido.

A tecnologia brilha quando há múltiplos participantes sem confiança mútua, necessidade de auditoria compartilhada e regras claras. Também cobra um preço: transações mais lentas, custo de armazenamento e governança difícil de mudar. Antes de adotar, pergunte quem precisa ler o registro, quem pode escrever e o que acontece se as partes discordarem.
