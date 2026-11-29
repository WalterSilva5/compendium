---
id: "bash-scripts"
category: "script"
course: "bash"
emoji: "⚙️"
title: "Scripts e automação"
summary: "Como estruturar um script confiável com shebang, condicionais, laços e as opções de segurança do Bash."
level: "intermediário"
minutes: 11
order: 2
symbol: ""
objectives:
  - "Criar um script executável com shebang e verificar sua sintaxe"
  - "Escrever condicionais e laços que tratam caminhos e entradas vazias"
  - "Aplicar set -euo pipefail e explicar o efeito de cada opção"
takeaways:
  - "O shebang escolhe o interpretador; chmod +x permite executar direto"
  - "[[ ]] é mais seguro que [ ] para testes no Bash"
  - "set -euo pipefail transforma erros silenciosos em falhas visíveis"
sources:
  - "gnu.org/software/bash/manual — GPL-3.0"
  - "mywiki.wooledge.org/BashGuide — CC BY-SA 3.0"
exercise: {"type":"quiz","question":"O que a opção set -u faz em um script Bash?","hint":"Pense em variáveis que nunca foram atribuídas.","choices":["Falha ao tentar usar uma variável não definida","Atualiza as variáveis de ambiente automaticamente","Impede o uso de aspas simples"],"answer":"Falha ao tentar usar uma variável não definida","explanation":"Com set -u, expandir uma variável sem valor encerra o script com erro. Isso pega erros de digitação cedo; use ${var:-padrao} quando o valor for opcional."}
---

## Shebang e execução

Um script é um arquivo de texto com comandos que o shell executa em sequência. A primeira linha costuma ser o **shebang**, que diz ao sistema qual interpretador usar:

```bash
#!/usr/bin/env bash
set -euo pipefail

echo "Início"
```

`#!/usr/bin/env bash` procura o `bash` no `PATH`, o que funciona melhor em sistemas onde ele não está em `/bin/bash`. Se você rodar `bash script.sh`, o shebang é ignorado; se rodar `./script.sh`, o sistema o utiliza. Para executar direto, o arquivo precisa da permissão de execução:

```bash
chmod +x script.sh
./script.sh
```

Antes de rodar, vale conferir a sintaxe com `bash -n script.sh`, que não executa nada e apenas aponta erros de parsing. O `shellcheck` vai além e sugere correções para armadilhas comuns, como variáveis sem aspas e testes frágeis.

## Condicionais

`if` testa o código de saída de um comando: zero é sucesso, qualquer outro valor é falha. No Bash, `[[ ... ]]` é a forma moderna e segura de montar testes:

```bash
arquivo="$1"

if [[ -f "$arquivo" ]]; then
  echo "é um arquivo comum"
elif [[ -d "$arquivo" ]]; then
  echo "é um diretório"
else
  echo "não encontrado: $arquivo" >&2
  exit 1
fi
```

`-f` testa arquivo comum, `-d` testa diretório, `-r` testa leitura, `-z` testa string vazia e `-n` testa string não vazia. `[[ ]]` não sofre expansão de palavras nem glob dentro de comparações, então `[[ "$nome" == *.log ]]` é seguro. Já o `[ ]` do POSIX exige mais cuidado com aspas e não tem todos esses recursos.

Para decisões com muitos casos, `case` é mais legível que uma escada de `elif`:

```bash
case "${1:-}" in
  start|up)
    echo "subindo"
    ;;
  stop)
    echo "parando"
    ;;
  *)
    echo "uso: $0 start|stop" >&2
    exit 2
    ;;
esac
```

`${1:-}` devolve string vazia quando o argumento não existe, o que evita erro com `set -u`. O `$0` é o nome do script, útil em mensagens de uso.

## Laços

`for` percorre uma lista. Para arquivos, o glob é expandido pelo shell antes do laço:

```bash
for arquivo in *.log; do
  [[ -e "$arquivo" ]] || continue
  gzip "$arquivo"
done
```

O teste `-e` protege o caso em que nenhum arquivo casa: sem ele, o glob literal `*.log` seria passado ao `gzip`. Para ler um arquivo linha a linha sem perder variáveis, redirecione a entrada no fim do laço:

```bash
while IFS= read -r linha; do
  echo "$linha"
done < lista.txt
```

`IFS=` evita que espaços nas pontas sejam removidos, e `-r` impede que a barra invertida seja interpretada. Se você usar `cat lista.txt | while ...`, o laço roda em um subshell e as variáveis atribuídas dentro dele desaparecem ao final. Para contagens simples, existe também `for ((i = 0; i < 3; i++))`, e `break` e `continue` funcionam como nas demais linguagens.

## set -euo pipefail

Essa linha é o cinto de segurança de scripts de automação:

- `-e` encerra o script quando um comando falha. Ele não dispara em comandos usados como condição (`if`, `while`, `&&`, `||`) nem em alguns contextos, então não substitui tratamento explícito.
- `-u` trata variável não definida como erro. Quando o valor é opcional, use `${var:-padrao}`.
- `pipefail` faz o status de um pipeline ser o status da última etapa que falhou. Sem isso, `comando_que_falha | tee log` termina com sucesso, porque o `tee` funcionou.

Com `-e`, um `trap` no evento `ERR` ajuda a localizar a falha:

```bash
set -euo pipefail
trap 'echo "falhou na linha $LINENO" >&2' ERR
```

Para limpar arquivos temporários mesmo quando o script morre no meio, use `EXIT`:

```bash
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
```

`mktemp` cria um caminho único; o `trap` garante a remoção na saída normal ou por erro.

## Boas práticas

Trate argumentos na entrada, antes de fazer qualquer efeito: `if [[ $# -lt 1 ]]; then echo "uso: $0 <diretório>" >&2; exit 64; fi`. Repasse os argumentos com `"$@"`, que preserva cada um como uma palavra, em vez de `$*`. Prefira `command -v ferramenta` para testar se um programa existe. Escreva mensagens de erro em stderr e use códigos de saída distintos para falhas distintas.

Por fim, mantenha scripts pequenos e legíveis. Se a lógica passar de algumas dezenas de linhas, com muitos dados estruturados ou tratamento de JSON, talvez Python seja mais adequado. O Bash brilha colando comandos e automatizando tarefas do sistema, não implementando aplicações.
