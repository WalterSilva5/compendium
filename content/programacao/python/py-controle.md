---
id: "py-controle"
category: "programacao"
course: "python"
emoji: "🔀"
title: "Condições e laços"
summary: "Tomar decisões com if/elif/else e repetir tarefas com for e while."
level: "iniciante"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Escrever condições com if/elif/else"
  - "Repetir com for e while"
  - "Parar um laço com break e pular com continue"
takeaways:
  - "Indentação define os blocos em Python"
  - "for percorre uma sequência; while repete enquanto for verdadeiro"
  - "break sai do laço; continue pula para a próxima volta"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual palavra sai imediatamente de um laço?","hint":"Não é continue.","choices":["stop","break","exit"],"answer":"break","explanation":"break encerra o laço na hora; continue só pula a iteração atual."}
---

## Decidir com if

```python
nota = 7
if nota >= 7:
    print("aprovado")
elif nota >= 5:
    print("recuperação")
else:
    print("reprovado")
```

A **indentação** (4 espaços) define o bloco. Em Python ela não é estilo: é sintaxe. As condições são avaliadas de cima para baixo e só o primeiro `if/elif` verdadeiro executa.

## Repetir com for

O `for` percorre uma sequência:

```python
for fruta in ["maçã", "banana", "uva"]:
    print(fruta)

for numero in range(1, 6):
    print(numero)  # 1, 2, 3, 4, 5
```

`range(início, fim)` gera números do início até **antes** do fim.

## Repetir com while

Use `while` quando não sabe quantas voltas serão necessárias:

```python
tentativas = 0
while tentativas < 3:
    tentativas += 1
    print(f"tentativa {tentativas}")
```

Cuidado com laços infinitos: alguma coisa dentro do laço precisa mudar a condição.

## break e continue

- `break` encerra o laço imediatamente.
- `continue` pula o resto da iteração atual e vai para a próxima.

```python
for n in range(10):
    if n == 3:
        continue   # pula o 3
    if n == 7:
        break      # para no 7
    print(n)
```
