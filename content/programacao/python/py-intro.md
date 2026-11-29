---
id: "py-intro"
category: "programacao"
course: "python"
emoji: "🐍"
title: "Seu primeiro programa em Python"
summary: "Como executar código, o que é o interpretador e o primeiro `print`."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Executar um arquivo Python pela linha de comando"
  - "Usar print para produzir saída"
  - "Entender a diferença entre REPL e script"
takeaways:
  - "Python executa de cima para baixo"
  - "print() mostra valores na saída padrão"
  - "O REPL serve para testar; o script, para construir"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual comando executa o arquivo ola.py pela linha de comando?","hint":"O interpretador se chama python3.","choices":["python3 ola.py","run ola.py","exec ola.py"],"answer":"python3 ola.py","explanation":"Chamamos o interpretador passando o arquivo como argumento: python3 ola.py."}
---

## O que é Python

Python é uma linguagem interpretada: um programa chamado **interpretador** lê o seu código e executa instrução por instrução, de cima para baixo. Não existe a etapa separada de compilação que você vê em C ou Java — o ciclo é escrever, salvar e rodar.

## O primeiro programa

Crie um arquivo chamado `ola.py` com uma linha:

```python
print("Olá, mundo!")
```

No terminal, execute `python3 ola.py`. A função `print` escreve o texto na saída padrão (o terminal). Tudo que está entre aspas é uma **string**, e os parênteses delimitam os argumentos da função.

## REPL vs script

Se você digitar só `python3` no terminal, entra no **REPL** (Read-Eval-Print Loop): cada linha é executada na hora e o resultado aparece. É ótimo para testar ideias pequenas. Já o **script** (arquivo `.py`) é o que você versiona, compartilha e executa de novo — use o REPL para explorar e o script para construir.

## Erros fazem parte

Se aparecer `SyntaxError`, o Python não conseguiu nem começar a executar: quase sempre falta um parêntese, aspas ou dois-pontos. Se aparecer `NameError`, o código rodou mas usou um nome que não existe. Ler a **última linha** da mensagem de erro costuma apontar o problema.
