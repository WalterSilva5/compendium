---
id: "py-funcoes"
category: "programacao"
course: "python"
emoji: "🧩"
title: "Funções: organizar o código"
summary: "Criar funções com def, passar parâmetros, devolver valores com return e reaproveitar código."
level: "iniciante"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Definir funções com def e parâmetros"
  - "Devolver valores com return"
  - "Reaproveitar código em vez de repetir"
takeaways:
  - "def cria uma função; o corpo fica indentado"
  - "return devolve um valor para quem chamou"
  - "Função boa tem um nome claro e faz uma coisa só"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que a palavra return faz dentro de uma função?","hint":"Pense em quem chamou a função.","choices":["Repete a função","Devolve um valor para quem chamou","Apaga a função"],"answer":"Devolve um valor para quem chamou","explanation":"return encerra a função e entrega o valor de volta para o ponto onde ela foi chamada."}
---

## Por que funções existem

Quando um programa cresce, o mesmo trecho de código começa a se repetir em vários lugares. Copiar e colar funciona no começo, mas vira um problema: cada correção precisa ser feita em todos os lugares copiados, e é fácil esquecer um deles.

A função resolve isso dando um **nome** a um trecho de código. Em vez de repetir o trecho, você chama o nome. A correção passa a ser feita num lugar só.

## Definindo a primeira função

```python
def saudar(nome):
    print(f"Olá, {nome}!")

saudar("Ana")
saudar("Beto")
```

`def` avisa que uma função está nascendo. Depois vem o nome (`saudar`) e, entre parênteses, os **parâmetros** — os valores que a função recebe de fora. O corpo fica indentado, como nos blocos de `if` e `for`.

Chamar a função é escrever o nome seguido dos **argumentos**, os valores concretos passados na hora: `saudar("Ana")` entrega `"Ana"` para o parâmetro `nome`.

## Devolvendo valores com return

`print` mostra algo na tela, mas não entrega nada de volta para o programa. Quando você precisa do resultado para continuar calculando, usa `return`:

```python
def dobrar(numero):
    return numero * 2

resultado = dobrar(21)
print(resultado)  # 42
```

Sem `return`, a função devolve automaticamente o valor especial `None`. Isso é uma fonte comum de confusão: a função "funciona" (imprime certo), mas quem chamou recebe `None` porque nada foi devolvido.

```python
def somar(a, b):
    print(a + b)  # mostra, mas não devolve

total = somar(2, 3)
print(total)  # None — cuidado!
```

## Parâmetros com valor padrão

Um parâmetro pode ter um valor de reserva, usado quando quem chama não passa nada:

```python
def saudar(nome, cumprimento="Olá"):
    print(f"{cumprimento}, {nome}!")

saudar("Ana")              # Olá, Ana!
saudar("Beto", "Bom dia")  # Bom dia, Beto!
```

Parâmetros com padrão ficam **depois** dos sem padrão. O Python exige essa ordem para não confundir qual valor vai para qual parâmetro.

## Um nome, uma tarefa

Funções boas são curtas e têm nome de verbo: `calcular_media`, `validar_email`, `salvar_nota`. Se você precisa de "e" para descrever o que a função faz ("busca o usuário e envia o e-mail e gera o relatório"), é sinal de que ali cabem três funções.

> Próximo passo: guardar coleções de valores com listas no exercício da aula.
