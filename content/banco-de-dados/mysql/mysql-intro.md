---
id: "mysql-intro"
category: "banco-de-dados"
course: "mysql"
emoji: "🐬"
title: "MySQL: o primeiro banco no ar"
summary: "O que é o MySQL, como se diferencia do SQL e como criar o primeiro banco e a primeira tabela."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Diferenciar a linguagem SQL do servidor MySQL"
  - "Criar e selecionar um banco com CREATE DATABASE e USE"
  - "Listar bancos e tabelas do servidor"
takeaways:
  - "SQL é a linguagem; MySQL é o programa que a executa"
  - "USE escolhe o banco ativo da sessão"
  - "SHOW DATABASES e SHOW TABLES revelam o que existe"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Depois de CREATE DATABASE loja; o que falta para criar tabelas dentro dela?","hint":"As tabelas precisam de um banco ativo.","choices":["Rodar USE loja","Rodar SHOW TABLES","Nada, já está ativo"],"answer":"Rodar USE loja","explanation":"CREATE DATABASE só cria o banco; USE loja o torna o banco ativo da sessão, onde as tabelas serão criadas."}
---

## SQL não é MySQL

SQL é uma **linguagem**: o vocabulário de `SELECT`, `INSERT` e `WHERE` que quase todo banco relacional entende. MySQL é um **programa servidor** que fala essa linguagem — ele guarda os arquivos, recebe conexões e executa os comandos. MariaDB é um parente próximo, nascido do mesmo código, e quase tudo desta trilha vale para os dois.

Essa diferença importa na prática: o curso de SQL ensina a linguagem; aqui você aprende a operar o servidor — criar bancos, definir tabelas, escrever com segurança e administrar acessos.

## Subindo e conectando

Com o servidor instalado e rodando, a porta de entrada é o cliente de linha de comando:

```bash
mysql -u root -p
```

O `-u root` escolhe o usuário e o `-p` pede a senha de forma interativa. Dentro do cliente, cada comando termina com ponto e vírgula, e `exit` encerra a sessão.

## Criando o primeiro banco

Um servidor guarda vários bancos independentes. Para o nosso comércio de exemplo:

```sql
CREATE DATABASE loja;
SHOW DATABASES;
USE loja;
```

`SHOW DATABASES` lista o que existe — útil para confirmar que a criação funcionou. `USE loja` marca a loja como o banco **ativo** da sessão: todo comando seguinte sem nome de banco explícito vale para ela.

## A primeira tabela

Banco escolhido, hora da primeira tabela. Os detalhes de tipos e chaves ficam para a próxima aula; por enquanto, só a forma geral:

```sql
CREATE TABLE clientes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL
);
SHOW TABLES;
```

`SHOW TABLES` lista as tabelas do banco ativo. Se aparecer `clientes`, o ciclo está completo: servidor no ar, banco criado, tabela definida.

> Próximo passo: tipos de coluna, chaves e regras na aula de tabelas.
