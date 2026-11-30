---
id: "mysql-escritas"
category: "banco-de-dados"
course: "mysql"
emoji: "✏️"
title: "Escrevendo com cuidado: INSERT, UPDATE e DELETE"
summary: "Inserir linhas, atualizar e apagar com WHERE, e o hábito que evita desastres."
level: "iniciante"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Inserir linhas com INSERT INTO"
  - "Atualizar e apagar com WHERE preciso"
  - "Aplicar o hábito SELECT-antes-de-escrever"
takeaways:
  - "INSERT sem a lista de colunas quebra quando a tabela muda"
  - "UPDATE e DELETE sem WHERE atingem a tabela inteira"
  - "Testar o WHERE num SELECT antes de escrever evita desastres"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que acontece com DELETE FROM clientes; sem WHERE?","hint":"Sem filtro, o comando vale para todas as linhas.","choices":["Apaga só a primeira linha","Apaga todas as linhas da tabela","Gera erro e não apaga nada"],"answer":"Apaga todas as linhas da tabela","explanation":"Sem WHERE não há filtro: o DELETE remove cada linha da tabela. É o erro clássico — e irreversível sem backup."}
---

## Inserindo linhas

```sql
INSERT INTO produtos (nome, preco, estoque)
VALUES ('Caderno', 18.50, 40);
```

Listar as colunas explicitamente é um hábito que paga juros: se alguém adicionar uma coluna depois, o `INSERT` continua funcionando. Omitir a lista só é seguro em comandos descartáveis.

Para várias linhas de uma vez, separe os grupos por vírgula — uma ida ao servidor em vez de várias:

```sql
INSERT INTO produtos (nome, preco, estoque) VALUES
  ('Caneta', 3.20, 200),
  ('Lápis', 1.80, 350);
```

## Atualizando com precisão

`UPDATE` muda valores; `WHERE` decide **quais linhas**:

```sql
UPDATE produtos
SET preco = 19.90
WHERE id = 1;
```

Sem `WHERE`, o `UPDATE` reescreve a tabela inteira com o mesmo valor. Parece erro bobo até o dia em que acontece num banco real — por isso muitos times configuram o cliente em modo seguro, que recusa `UPDATE` e `DELETE` sem chave no `WHERE`.

## Apagando sem arrependimento

```sql
DELETE FROM produtos
WHERE id = 1;
```

As mesmas regras do `UPDATE` valem aqui, com uma diferença crucial: `DELETE` não tem "desfazer". Antes de qualquer escrita destrutiva, confirme o alvo com um `SELECT` usando o **mesmo** `WHERE`:

```sql
SELECT * FROM produtos WHERE id = 1;  -- confere o alvo
DELETE FROM produtos WHERE id = 1;    -- executa
```

Esse é o hábito **SELECT-antes-de-escrever**: primeiro olhe, depois mexa. Em produção, ele separa o profissional do causador de incidentes.

> Próximo passo: usuários, permissões e backup — a administração básica do servidor.
