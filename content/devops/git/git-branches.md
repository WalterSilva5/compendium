---
id: "git-branches"
category: "devops"
course: "git"
emoji: "🌿"
title: "Branches e merge"
summary: "Criar linhas de trabalho paralelas, juntá-las com merge e resolver conflitos sem medo."
level: "iniciante"
minutes: 9
order: 2
symbol: ""
objectives:
  - "Criar e alternar entre branches com switch"
  - "Entender fast-forward e merge de três pontas"
  - "Resolver um conflito de merge passo a passo"
takeaways:
  - "Uma branch é só um ponteiro móvel para um commit"
  - "Merge preserva o histórico; rebase o reescreve"
  - "Conflito é o Git pedindo uma decisão humana, não um erro fatal"
sources:
  - "git-scm.com/book — GPL-2.0 (texto autoral)"
  - "git-scm.com/docs/git-merge — GPL-2.0"
exercise: {"type":"quiz","question":"O que o Git faz em um merge fast-forward?","hint":"Não há divergência entre as duas linhas.","choices":["Cria um commit de merge com dois pais","Avança o ponteiro da branch de destino","Reescreve os commits da branch de origem"],"answer":"Avança o ponteiro da branch de destino","explanation":"Sem divergência, basta mover o ponteiro para frente; nenhum commit novo é criado."}
---

## Uma linha do tempo paralela

Uma branch é um **ponteiro móvel** para um commit. Quando você cria uma branch, o Git não copia arquivos nem duplica o projeto: apenas cria uma referência nova apontando para o mesmo commit em que você está. A partir dali, cada commit feito nessa branch move só aquele ponteiro, e as demais branches continuam onde estavam.

Isso permite trabalhar em uma funcionalidade sem mexer no código estável. A branch `main` fica com o que já foi validado; a branch `feature/login-social` acumula experimentos que ainda podem ser descartados. O custo de criar e apagar branches é praticamente zero, então use uma por assunto.

## Criando e trocando de branch

```bash
git branch
git switch -c feature/login-social
git switch main
```

`git branch` sem argumentos lista as branches locais e marca a atual. `switch -c` cria e já entra na branch nova. Para trocar de volta, `git switch main`. Em versões e tutoriais mais antigos aparece `git checkout -b`, que faz o mesmo; `switch` foi criado para separar a troca de branch da restauração de arquivos e é a forma recomendada hoje.

Antes de trocar, verifique se o trabalho atual está commitado. Mudanças não commitadas acompanham você para a outra branch e podem gerar confusão.

Depois que a branch é integrada e não é mais necessária, apague-a:

```bash
git branch -d feature/login-social
```

O `-d` recusa a remoção se a branch tiver commits não integrados, o que evita perder trabalho por descuido. Se o Git reclamar, provavelmente falta fazer o merge.

## Merge: juntando os trabalhos

```bash
git switch main
git merge feature/login-social
```

Há dois cenários. No **fast-forward**, a `main` não recebeu nenhum commit desde que a branch foi criada: o Git apenas avança o ponteiro da `main` até o último commit da feature, sem criar nada novo. O histórico fica linear.

No **merge de três pontas**, as duas branches evoluíram. O Git compara o ancestral comum com cada lado e produz um commit de merge, com dois pais. Esse commit é o que registra, no histórico, que dois caminhos se encontraram.

Se quiser garantir um commit de merge mesmo quando o fast-forward seria possível, use `git merge --no-ff`. Ele deixa explícito no histórico onde cada funcionalidade começou e terminou.

## Resolvendo conflitos

Um conflito acontece quando as duas branches alteram a **mesma região** do mesmo arquivo. O Git não adivinha qual versão vale e marca o trecho:

```text
<<<<<<< HEAD
preco = calcularComDesconto(valor)
=======
preco = valor * 0.9
>>>>>>> feature/login-social
```

Edite o arquivo deixando apenas o resultado desejado, sem os marcadores, e finalize:

```bash
git add src/preco.js
git commit
```

Se a confusão for grande, `git merge --abort` devolve tudo ao estado anterior ao merge. Encarar conflito como erro é o que trava iniciantes: é apenas o Git mostrando que duas intenções precisam de uma decisão sua. Arquivos diferentes, ou trechos distantes do mesmo arquivo, o Git resolve sozinho.

## Rebase, visão geral

`git rebase main`, executado dentro da feature, pega seus commits e os reaplica por cima da `main`, como se você tivesse começado a trabalhar agora. O histórico fica linear e mais fácil de ler, mas os commits são **reescritos**: ganham novos identificadores.

Por isso a regra de ouro: rebase em branches locais, ainda não compartilhadas. Em uma branch que outras pessoas já baixaram, reescrever o histórico obriga todo mundo a reconstruir o trabalho. Merge é seguro em qualquer situação; rebase é uma ferramenta de organização pessoal.
