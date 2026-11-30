---
id: "linux-permissoes"
category: "devops"
course: "linux"
emoji: "🔐"
title: "Permissões: quem pode o quê"
summary: "Ler rwxr-xr--, chmod numérico e simbólico, dono com chown e o perigo do 777."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Interpretar a string de permissões do ls -l"
  - "Ajustar acesso com chmod numérico e simbólico"
  - "Trocar dono com chown e evitar o 777"
takeaways:
  - "rwx para dono, grupo e outros — nessa ordem"
  - "chmod 755 = rwxr-xr-x; u+x libera execução só para o dono"
  - "777 libera tudo para todos: quase nunca é a resposta"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que significa a permissão rwxr-xr--?","hint":"Três blocos de três: dono, grupo, outros.","choices":["Todos podem tudo","Dono total; grupo e outros só leem e executam","Só o dono acessa"],"answer":"Dono total; grupo e outros só leem e executam","explanation":"rwx (dono) r-x (grupo) r-- (outros): o dono faz tudo; os demais leem e — em pastas — atravessam, mas não escrevem."}
---

## Lendo o painel

```bash
-rwxr-xr-- 1 ana ana 2048 nov 30 app.sh
```

Da esquerda para a direita: tipo (`-` arquivo, `d` pasta), dono (`rwx`), grupo (`r-x`), outros (`r--`). Em pastas, o `x` significa "atravessar/entrar" — pasta sem `x` é intransitável mesmo com `r`.

## chmod numérico

Cada letra vale um número: `r=4`, `w=2`, `x=1`. Some por bloco:

```bash
chmod 755 app.sh    # rwxr-xr-x — script executável por todos
chmod 640 dados.txt # rw-r----- — só dono lê/escreve, grupo lê
chmod 600 chave.pem # rw------- — só o dono, nem grupo
```

Chave privada (`600`) e scripts compartilhados (`755`) cobrem a maioria dos casos reais.

## chmod simbólico

```bash
chmod u+x app.sh      # dá execução ao dono
chmod g-w dados.txt   # tira escrita do grupo
chmod o= dados.txt    # outros: nada
```

A forma `quem+permissão` (`u` dono, `g` grupo, `o` outros, `a` todos) é mais legível para ajustes pontuais.

## chown e o pecado do 777

```bash
chown ana:www dados/ -R   # dono ana, grupo www, recursivo
```

`chown` troca dono (e grupo após `:`). E sobre o `777` (todos fazem tudo): ele "resolve" erro de permissão destruindo a proteção. O certo é descobrir **quem** precisa de **qual** acesso e conceder só isso — privilégio mínimo, de novo.

> Próximo passo: processos e systemd — o que está rodando e quem manda.
