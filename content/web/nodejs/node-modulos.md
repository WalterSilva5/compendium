---
id: "node-modulos"
category: "web"
course: "nodejs"
emoji: "📦"
title: "Módulos e npm"
summary: "Dividir código em módulos ESM, gerenciar dependências e scripts com package.json."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Importar e exportar com ESM"
  - "Instalar e versionar dependências"
  - "Definir scripts no package.json"
takeaways:
  - "import/export ligam arquivos; o entry point amarra tudo"
  - "package.json registra dependências e scripts"
  - "node_modules é gerado: nunca versionado, sempre instalável"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Para que serve o package-lock.json?","hint":"Pense em builds reproduzíveis.","choices":["Acelerar a execução","Travar as versões exatas instaladas","Listar os scripts"],"answer":"Travar as versões exatas instaladas","explanation":"O lock registra a árvore exata de versões; com ele, outra máquina instala bit a bit o mesmo conjunto — sem surpresas de versão nova quebrando o build."}
---

## Um arquivo por responsabilidade

```js
// matematica.js
export function dobrar(n) {
  return n * 2;
}

// app.js
import { dobrar } from "./matematica.js";
console.log(dobrar(21)); // 42
```

O `export` expõe; o `import` traz. Para o Node tratar `.js` como ESM (o padrão moderno), o `package.json` declara `"type": "module"` — sem isso, ele espera o formato antigo (CommonJS, com `require`).

## O package.json

```json
{
  "name": "minha-api",
  "type": "module",
  "scripts": {
    "start": "node app.js",
    "dev": "node --watch app.js"
  },
  "dependencies": {
    "express": "^4.19.0"
  }
}
```

Três papéis num arquivo: identidade do projeto, **scripts** (atalhos como `npm start`) e **dependências** com faixas de versão (`^4.19.0` = 4.x mais novo compatível).

## Instalando sem medo

```bash
npm install        # lê o package.json e monta node_modules
npm install express
```

A pasta `node_modules` é **gerada**: entra no `.gitignore`, nunca no repositório. O que versiona é o `package.json` + `package-lock.json` — a dupla que permite recriar o ambiente idêntico em qualquer máquina com um `npm ci`.

> Próximo passo: a primeira API HTTP.
