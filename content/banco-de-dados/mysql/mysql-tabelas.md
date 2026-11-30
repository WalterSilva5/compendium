---
id: "mysql-tabelas"
category: "banco-de-dados"
course: "mysql"
emoji: "🧱"
title: "Tabelas: tipos, chaves e regras"
summary: "Definir colunas com o tipo certo, chave primária com AUTO_INCREMENT e regras NOT NULL e DEFAULT."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Escolher tipos de coluna adequados a cada dado"
  - "Definir chave primária com AUTO_INCREMENT"
  - "Proteger a tabela com NOT NULL e DEFAULT"
takeaways:
  - "VARCHAR guarda texto curto; TEXT, texto longo; DECIMAL, dinheiro"
  - "Toda tabela precisa de uma chave primária"
  - "NOT NULL e DEFAULT evitam dados quebrados na origem"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Por que usar DECIMAL(10,2) em vez de FLOAT para preços?","hint":"Pense em 0.1 + 0.2.","choices":["Porque é mais rápido","Porque evita erros de arredondamento","Porque ocupa menos espaço"],"answer":"Porque evita erros de arredondamento","explanation":"Tipos de ponto flutuante como FLOAT acumulam erros binários de arredondamento; DECIMAL guarda o valor exato, essencial para dinheiro."}
---

## O tipo certo para cada dado

A tabela só aceita o que as colunas permitem, então escolher o tipo é a primeira decisão de modelagem. Os mais usados:

```sql
CREATE TABLE produtos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(120) NOT NULL,
  descricao TEXT,
  preco DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  estoque INT NOT NULL DEFAULT 0,
  criado_em DATE
);
```

- `INT` — números inteiros (quantidades, contadores).
- `VARCHAR(120)` — texto curto com limite; o número é o tamanho máximo.
- `TEXT` — texto longo sem limite prático (descrições, observações).
- `DECIMAL(10,2)` — número exato com 2 casas: o tipo certo para dinheiro.
- `DATE` — data sem hora (`DATETIME` inclui a hora).

## A chave primária

`PRIMARY KEY` marca a coluna que identifica cada linha de forma única — o "RG" da tabela. O banco impede dois produtos com o mesmo `id` e cria um índice para achar linhas rápido.

Combinada com `AUTO_INCREMENT`, a chave se preenche sozinha em ordem crescente: você insere o produto sem informar o `id`, e o MySQL numera para você. Quase toda tabela operacional segue esse padrão.

## Regras que protegem os dados

- `NOT NULL` proíbe valor ausente na coluna. Nome de produto sem `NOT NULL` aceita linha "sem nome" — quase nunca é o que se quer.
- `DEFAULT` define o valor automático quando o `INSERT` omite a coluna: estoque começa em `0`, preço em `0.00`.

Essas regras moram **no banco**, não no aplicativo. Assim, qualquer programa que escreva na tabela — o site, um script, uma importação — obedece às mesmas proteções.

## Verificando a estrutura

```sql
DESCRIBE produtos;
```

O `DESCRIBE` mostra coluna por coluna: tipo, se aceita nulo, chave e padrão. É o jeito mais rápido de conferir se a tabela saiu como planejado antes de começar a inserir dados.

> Próximo passo: inserir, atualizar e apagar linhas — com o cuidado que escritas exigem.
