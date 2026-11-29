---
id: "docker-boas-praticas"
category: "devops"
course: "docker"
emoji: "📦"
title: "Imagens e boas práticas"
summary: "Construir Dockerfiles enxutos e seguros com cache de camadas, multi-stage e usuário sem privilégios."
level: "intermediário"
minutes: 11
order: 3
symbol: ""
objectives:
  - "Escrever um Dockerfile com as instruções essenciais"
  - "Ordenar camadas para aproveitar o cache de build"
  - "Aplicar multi-stage e usuário non-root em uma imagem de produção"
takeaways:
  - "Cada instrução cria uma camada; camadas que mudam pouco devem vir antes"
  - "Multi-stage separa ferramentas de build do que vai para produção"
  - "Rodar como non-root reduz o estrago de uma falha de segurança"
sources:
  - "docs.docker.com/build — Apache-2.0 (texto autoral)"
  - "docs.docker.com/engine/security — Apache-2.0"
exercise: {"type":"quiz","question":"Por que copiar o arquivo de dependências antes do restante do código no Dockerfile?","hint":"Pense no cache de camadas durante o build.","choices":["Para reduzir o tamanho final da imagem","Para reaproveitar a camada de instalação quando só o código muda","Para permitir rodar como non-root"],"answer":"Para reaproveitar a camada de instalação quando só o código muda","explanation":"Se as dependências não mudaram, o cache reaproveita a instalação e só as camadas seguintes são refeitas."}
---

## As instruções que importam

Um Dockerfile é uma receita de camadas. Cada instrução gera uma camada imutável, empilhada sobre a anterior. As mais comuns:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

`FROM` escolhe a base. `WORKDIR` define o diretório de trabalho e cria a pasta se preciso. `COPY` traz arquivos do contexto de build. `RUN` executa comandos durante a construção. `CMD` define o processo padrão — e só o último `CMD` vale. Já `ENTRYPOINT` fixa o executável, com `CMD` servindo de argumentos padrão.

`EXPOSE` é documentação: não publica nada sozinho. Quem publica é a flag `-p` no `docker run` ou o `ports` no Compose.

Prefira a forma de lista (`["node", "server.js"]`) à forma de shell. Sem um shell no meio, o processo recebe os sinais de parada diretamente e o Docker consegue encerrá-lo com `SIGTERM` antes de recorrer ao `SIGKILL`.

## Camadas e cache

O Docker reaproveita camadas cujo conteúdo e cuja instrução não mudaram. Se uma camada muda, todas as seguintes são reconstruídas. A ordem, portanto, é uma decisão de desempenho.

No exemplo acima, `package.json` é copiado antes do resto do código. Enquanto as dependências não mudam, `RUN npm ci` vem do cache mesmo que você altere dez arquivos de código. Se o `COPY . .` viesse antes, qualquer alteração invalidaria a instalação inteira — e um build de dois segundos viraria dois minutos.

Uma armadilha comum é limpar cache em um `RUN` separado:

```dockerfile
RUN apt-get update && apt-get install -y curl
RUN rm -rf /var/lib/apt/lists/*
```

A remoção acontece em outra camada, então os arquivos continuam ocupando espaço na imagem final. Junte tudo com `&&` na mesma instrução:

```dockerfile
RUN apt-get update \
 && apt-get install -y --no-install-recommends curl \
 && rm -rf /var/lib/apt/lists/*
```

## Multi-stage: build separado da execução

Compilar exige compilador, SDK e dependências de desenvolvimento. Rodar não. O **multi-stage build** usa uma imagem para construir e outra, menor, para executar:

```dockerfile
FROM golang:1.23 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /app ./cmd/api

FROM gcr.io/distroless/static
COPY --from=build /app /app
USER nonroot:nonroot
ENTRYPOINT ["/app"]
```

A imagem final não contém o SDK nem o código-fonte, apenas o binário. Em Java, o mesmo padrão leva um `maven:3.9-eclipse-temurin-21` como builder e um `eclipse-temurin:21-jre` como runtime; em Node, um estágio com devDependencies e outro só com o necessário para produção.

Ganhos típicos: imagem de 1 GB caindo para 80 MB, menos vulnerabilidades para escanear e um pull muito mais rápido no servidor.

## Usuário non-root

Por padrão, processos rodam como `root` dentro do container. Se a aplicação for comprometida, o atacante herda esse privilégio, o que facilita alterar arquivos e explorar falhas do kernel. Crie um usuário sem privilégios e mude para ele:

```dockerfile
RUN addgroup -S app && adduser -S -G app app
COPY --chown=app:app . /app
USER app
```

Faça o `USER` depois das instruções que precisam de root, como instalar pacotes. Em imagens distroless, usuários como `nonroot` já vêm prontos. Combine com um sistema de arquivos somente leitura quando possível (`--read-only` mais um volume para diretórios temporários).

## Tamanho, contexto e tags

O **contexto de build** é tudo que o `docker build` envia ao daemon. Uma pasta com `node_modules` e `.git` envia centenas de megabytes sem necessidade. Um `.dockerignore` resolve:

```text
node_modules
.git
dist
*.log
```

Para a base, prefira variantes enxutas (`alpine`, `slim`, `distroless`) e **fixe versões**: `node:22-alpine` é previsível; `node:latest` muda sem aviso e quebra builds do dia para a noite.

Por fim, uma imagem, um processo. Se a aplicação precisa de banco ou cache, use outro container e conecte pela rede — não instale tudo no mesmo lugar. Isso mantém a imagem simples, permite escalar cada parte e reaproveitar componentes prontos.
