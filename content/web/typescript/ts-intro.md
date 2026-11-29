---
id: "ts-intro"
category: "web"
course: "typescript"
emoji: "🔷"
title: "Introdução ao TypeScript"
summary: "O que os tipos resolvem, como o código vira JavaScript e quais tipos usar no dia a dia."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Explicar o que o TypeScript adiciona ao JavaScript"
  - "Compilar um arquivo .ts com o tsc"
  - "Usar os tipos primitivos e deixar a inferência trabalhar"
takeaways:
  - "TypeScript é JavaScript com verificação de tipos em tempo de compilação"
  - "O navegador não executa .ts; o tsc gera .js"
  - "Anote as fronteiras das funções e deixe o resto ser inferido"
sources:
  - "typescriptlang.org/docs — documentação oficial (Apache-2.0)"
exercise: {"type":"quiz","question":"O que o navegador executa depois que um arquivo TypeScript é compilado?","hint":"O TypeScript não substitui o JavaScript.","choices":["O arquivo .ts diretamente","JavaScript gerado pelo compilador","Um binário nativo"],"answer":"JavaScript gerado pelo compilador","explanation":"O tsc remove os tipos e emite JavaScript; é esse arquivo .js que o navegador ou o Node executam."}
---

## Por que tipos

JavaScript descobre os erros enquanto executa. Se você chamar `toUpperCase()` num número, o programa só reclama quando aquela linha rodar — às vezes em produção. O TypeScript adiciona uma camada de **verificação estática**: o código é analisado antes de ser executado, e erros de tipo aparecem no editor e no terminal.

```ts
const idade = 28;
idade.toUpperCase();
// Erro: Property 'toUpperCase' does not exist on type 'number'.
```

O ganho vai além de evitar erros. Com os tipos, o editor sabe quais propriedades um objeto possui e oferece autocomplete preciso; renomear um campo pode ser feito com segurança em todo o projeto. Em equipes, o tipo funciona como documentação executável: mostra o que uma função espera e devolve sem depender de comentários desatualizados.

## O que acontece na compilação

TypeScript é um **superconjunto** de JavaScript: todo código JavaScript válido é TypeScript válido. O navegador não entende `.ts`, então um compilador chamado `tsc` faz duas coisas: verifica os tipos e **apaga as anotações**, emitindo JavaScript equivalente.

```bash
npm install --save-dev typescript
npx tsc --init          # cria o tsconfig.json
npx tsc                 # compila para a pasta de saída
```

O `tsconfig.json` controla o processo. Um exemplo mínimo:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "strict": true,
    "outDir": "dist"
  },
  "include": ["src"]
}
```

`target` define a versão de JavaScript gerada; `strict` ativa um conjunto de verificações rigorosas, recomendado em projetos novos. Para apenas checar tipos sem gerar arquivos, use `npx tsc --noEmit`. Em projetos maiores, ferramentas como Vite e Angular CLI integram a transpilação ao build, e o `ts-node` executa TypeScript diretamente no Node — a checagem de tipos continua sendo responsabilidade do `tsc` ou do editor.

## Tipos básicos

Os primitivos são os mesmos do JavaScript, agora nomeados:

```ts
let nome: string = "Ana";
let idade: number = 28;
let ativo: boolean = true;
let tags: string[] = ["web", "ts"];
let ponto: [number, number] = [10, 20];   // tupla: tamanho e posições fixas

function registrar(mensagem: string): void {
  console.log(mensagem);                   // void: não devolve valor
}

let entrada: unknown = JSON.parse(texto);  // precisa ser estreitado antes do uso
```

`any` desliga a verificação e deve ser evitado: ele contamina o código ao redor. Prefira `unknown` quando o tipo é realmente desconhecido — ele obriga uma checagem antes do acesso. `null` e `undefined` representam ausência de valor e, com `strict`, precisam ser tratados explicitamente.

Objetos podem ser descritos inline ou por interfaces, que veremos adiante:

```ts
function exibir(pessoa: { nome: string; idade: number }) {
  return `${pessoa.nome} tem ${pessoa.idade} anos`;
}
```

## Inferência: deixe o compilador trabalhar

Anotar tudo é redundante. O TypeScript **infere** o tipo a partir do valor inicial e do contexto:

```ts
const cidade = "Recife";        // inferido como "Recife" (literal)
let contador = 0;                // inferido como number
const nomes = ["Ana", "Bia"];    // inferido como string[]
```

`const` preserva o valor literal; `let` amplia para o tipo geral, porque a variável pode mudar. A regra prática é anotar as **fronteiras**: parâmetros e retornos de funções públicas, objetos que vêm de APIs e variáveis que começam vazias (`let itens: Item[] = []`). Dentro do corpo, a inferência costuma bastar.

## O primeiro arquivo

```ts
interface Produto {
  id: number;
  nome: string;
  preco: number;
}

function total(itens: Produto[]): number {
  return itens.reduce((soma, item) => soma + item.preco, 0);
}

const carrinho: Produto[] = [
  { id: 1, nome: "Teclado", preco: 250 },
  { id: 2, nome: "Mouse", preco: 120 },
];

console.log(total(carrinho)); // 370
```

Se alguém adicionar um item sem `preco`, o erro aparece antes de rodar. Esse é o ciclo: escrever, checar tipos, compilar e executar. Comece com `strict` ligado e corrija os avisos aos poucos — é mais fácil aprender com o compilador apontando o caminho do que descobrir o problema em produção.
