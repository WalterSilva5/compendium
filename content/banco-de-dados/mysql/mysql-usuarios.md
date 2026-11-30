---
id: "mysql-usuarios"
category: "banco-de-dados"
course: "mysql"
emoji: "🔐"
title: "Usuários, permissões e backup"
summary: "Criar usuários com CREATE USER, dar acesso mínimo com GRANT e salvar o banco com mysqldump."
level: "iniciante"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Criar usuários com senha forte"
  - "Conceder o acesso mínimo com GRANT"
  - "Gerar e restaurar um backup com mysqldump"
takeaways:
  - "Aplicativos usam usuário próprio, nunca o root"
  - "GRANT mínimo: só o banco e as operações necessárias"
  - "Backup testado vale mais que backup agendado"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Por que o aplicativo não deve conectar como root?","hint":"Pense no estrago que uma falha pode causar.","choices":["Porque root é mais lento","Porque root pode fazer qualquer coisa no servidor","Porque root não funciona em aplicativos"],"answer":"Porque root pode fazer qualquer coisa no servidor","explanation":"O root tem poder total: apagar bancos, criar usuários, mudar configurações. Um usuário limitado ao banco do app contém o estrago de bugs e invasões."}
---

## O root não é para o aplicativo

O usuário `root` pode tudo no servidor: criar e apagar bancos, gerenciar usuários, mudar configurações. É indispensável para administrar — e perigoso demais para o dia a dia do aplicativo. A regra é simples: **cada aplicação ganha um usuário próprio**, com acesso só ao próprio banco.

```sql
CREATE USER 'loja_app'@'localhost' IDENTIFIED BY 'troque-esta-senha';
```

A parte depois do `@` diz de onde a conexão pode vir; `'localhost'` limita ao próprio servidor. A senha deve ser longa e única — gerada, não inventada.

## O acesso mínimo com GRANT

Em vez de liberar tudo, conceda só o necessário:

```sql
GRANT SELECT, INSERT, UPDATE, DELETE
  ON loja.*
  TO 'loja_app'@'localhost';
```

`loja.*` significa "todas as tabelas do banco loja" — o usuário não enxerga nem toca nos outros bancos. Se o aplicativo só lê relatórios, `SELECT` sozinho basta. Esse princípio tem nome: **privilégio mínimo**. Quando uma credencial vaza (e um dia vaza), o estrago fica contido no que ela alcançava.

Para conferir o que foi concedido: `SHOW GRANTS FOR 'loja_app'@'localhost';`.

## Backup: o mysqldump

Banco sem backup é aposta. O `mysqldump` gera um arquivo SQL capaz de reconstruir o banco do zero:

```bash
mysqldump -u root -p loja > loja-backup.sql
```

Restaurar é o caminho inverso:

```bash
mysql -u root -p loja < loja-backup.sql
```

Três cuidados que separam backup de verdade de falsa segurança: rode **todo dia** de forma automática, guarde a cópia **fora do servidor** e, de tempos em tempos, **restaure numa base de teste** para provar que o arquivo funciona. Backup nunca testado é só esperança em forma de arquivo.

> Fim do curso. Para consultas avançadas, volte ao curso de SQL (JOINs e agregações).
