---
id: "bash-intro"
category: "script"
course: "bash"
emoji: "🐚"
title: "Bash: o terminal"
summary: "O shell como interface, variáveis e quoting, pipes e redirecionamento para combinar comandos pequenos."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Explicar o que o shell faz entre o usuário e o sistema operacional"
  - "Criar variáveis e usar aspas simples e duplas sem se surpreender"
  - "Combinar comandos com pipes e controlar as três saídas padrão"
takeaways:
  - "O shell lê uma linha, expande, executa e mostra o resultado"
  - "Aspas duplas expandem variáveis; aspas simples preservam o texto literal"
  - "Pipe conecta stdout a stdin; redirecionamento escolhe o destino"
sources:
  - "gnu.org/software/bash/manual — GPL-3.0"
  - "pubs.opengroup.org/onlinepubs/9699919799 — POSIX/IEEE (referência)"
exercise: {"type":"quiz","question":"O que o operador 2> faz em um comando?","hint":"O número é o descritor de arquivo, não a quantidade de argumentos.","choices":["Redireciona a saída de erro para um arquivo","Redireciona a saída padrão para um arquivo","Duplica a saída padrão no terminal"],"answer":"Redireciona a saída de erro para um arquivo","explanation":"O descritor 2 é o stderr. O 1 é o stdout, e 0 é o stdin. Já 2>&1 manda o stderr para onde o stdout estiver apontando."}
---

## O que é o shell

O shell é o programa que lê o que você digita, interpreta e pede ao sistema operacional que execute. Ele não é o terminal: o terminal é a janela ou o emulador; o shell é o processo que roda dentro dela, como `bash`, `zsh` ou `sh`. No Linux, o Bash costuma ser o padrão; no macOS, o `zsh` é o padrão desde 2019, mas o Bash continua disponível.

Quando você digita `ls -la /tmp`, o shell divide a linha em palavras, procura o programa `ls` no `PATH` e o executa com os argumentos `-la` e `/tmp`. O prompt `$` indica usuário comum; `#`, usuário root. Comandos como `cd` e `export` são internos do próprio shell, porque precisam alterar o estado dele — não adiantaria rodá-los em um processo filho.

## Variáveis e quoting

```bash
nome="Ana"
idade=$((2026 - 1990))
echo "$nome tem $idade anos"
echo '$nome não expande'
hoje=$(date +%F)
```

Não pode haver espaço em volta do `=`: `nome = "Ana"` tenta executar um programa chamado `nome`. Para ler o valor, use `$nome` ou `${nome}`; as chaves são obrigatórias quando o nome encosta em outro texto, como `${nome}_silva`.

Aspas duplas expandem variáveis e substituições de comando. Aspas simples preservam tudo literalmente, inclusive o cifrão. `$((...))` faz aritmética inteira; `$(...)` captura a saída de um comando. Evite a forma antiga com crases, que não se aninha bem.

Variáveis só existem no processo atual e nos filhos que as herdam quando são exportadas:

```bash
export EDITOR=vim
echo "$PATH"
```

`PATH` é uma lista de diretórios separada por dois-pontos; é nela que o shell procura os executáveis. `export` marca a variável para os processos filhos, mas não altera a configuração permanente. Para isso, o valor precisa ser gravado em um arquivo de inicialização, como `~/.bashrc`, e o arquivo recarregado com `source`.

## Pipes

O pipe `|` conecta a saída padrão de um comando à entrada padrão do próximo. Os dois processos rodam ao mesmo tempo, e o sistema operacional cuida do buffer entre eles:

```bash
ls -l | grep '\.md$' | wc -l
ps aux | sort -k3 -nr | head -5
```

A primeira linha conta arquivos Markdown no diretório; a segunda mostra os cinco processos que mais consomem CPU. Cada ferramenta faz uma coisa pequena e bem feita, e a composição resolve o problema. `grep` filtra linhas, `sort` ordena, `head` corta, `wc` conta. O `tee` no meio do caminho grava uma cópia e deixa o fluxo seguir:

```bash
journalctl -b | grep -i erro | tee erros.log | wc -l
```

Um pipe transporta texto, não objetos. Se o comando da esquerda escrever em stderr, esse conteúdo não passa pelo pipe; ele continua indo para o terminal, a menos que seja redirecionado.

## Redirecionamento

Todo processo nasce com três descritores: `0` para entrada, `1` para saída padrão e `2` para erro. O redirecionamento escolhe para onde cada um vai:

```bash
./importar.sh > saida.log 2> erros.log
./importar.sh > tudo.log 2>&1
./importar.sh 2>&1 > tudo.log
grep "erro" < saida.log
```

`>` cria ou trunca o arquivo; `>>` acrescenta no fim. `2>` manda apenas os erros para um arquivo. `2>&1` duplica o descritor de erro para onde a saída padrão aponta. A ordem importa: em `> tudo.log 2>&1`, ambos vão para o arquivo; em `2>&1 > tudo.log`, o erro continua no terminal e só a saída padrão vai para o arquivo, porque o redirecionamento é avaliado da esquerda para a direita.

`/dev/null` é o destino descartável: `comando > /dev/null 2>&1` silencia tudo. Para escrever um bloco de texto sem criar vários `echo`, use um heredoc:

```bash
cat <<'FIM' > notas.txt
$HOME não expande porque o delimitador está entre aspas
FIM
```

## Cuidados que economizam horas

Sempre coloque variáveis entre aspas duplas quando elas podem conter espaços: `rm "$arquivo"`, não `rm $arquivo`. O `*` é expandido pelo shell antes de o comando rodar; se nenhum arquivo casar, ele pode chegar literalmente ao programa. `rm` não manda para a lixeira, então confira o caminho antes de executar. E lembre-se de que `Ctrl+C` interrompe o processo em primeiro plano, enquanto `Ctrl+D` sinaliza fim de entrada.

Para descobrir o que um comando faz, `man comando` abre o manual, e `comando --help` costuma trazer um resumo. O histórico com `history` e a busca reversa com `Ctrl+R` evitam redigitar linhas longas.
