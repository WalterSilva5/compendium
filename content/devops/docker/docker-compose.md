---
id: "docker-compose"
category: "devops"
course: "docker"
emoji: "🧩"
title: "Docker Compose"
summary: "Descrever vários serviços em um arquivo, conectá-los por rede e subir o ambiente inteiro com um comando."
level: "intermediário"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Escrever um docker-compose.yml com app e banco"
  - "Entender como serviços se encontram pela rede interna"
  - "Usar up, logs, exec e down no ciclo diário"
takeaways:
  - "Cada serviço vira um hostname resolvido na rede do projeto"
  - "depends_on espera o container iniciar, não o serviço ficar pronto"
  - "down remove containers e rede; down -v remove também os volumes"
sources:
  - "docs.docker.com/compose — Apache-2.0 (texto autoral)"
  - "compose-spec.io — Apache-2.0 (especificação do formato)"
exercise: {"type":"quiz","question":"Um serviço chamado db pode ser acessado por qual hostname a partir do serviço app na mesma rede do Compose?","hint":"O nome do serviço é registrado no DNS interno.","choices":["localhost","db","container-db"],"answer":"db","explanation":"O Compose cria uma rede e registra cada serviço pelo nome; o DNS interno resolve db para o IP do container."}
---

## Um arquivo no lugar de vários comandos

Uma aplicação raramente é um processo só: tem API, banco, cache, talvez um worker. Subir tudo com vários `docker run` longos significa decorar portas, nomes e variáveis, e repetir a receita a cada reinício. O **Docker Compose** transforma essa receita em um arquivo versionável.

Com um `docker-compose.yml` na raiz do projeto, qualquer pessoa do time sobe o ambiente com `docker compose up` e derruba com `docker compose down`. O arquivo documenta as escolhas: qual imagem, qual porta, quais variáveis, o que persiste. E, como entra no repositório, muda junto com o código.

A anatomia é simples: cada bloco em `services` descreve um container.

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:dev@db:5432/app
    depends_on:
      - db

  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: dev
    volumes:
      - dados:/var/lib/postgresql/data

volumes:
  dados:
```

`services` lista os containers. `app` usa `build: .`, ou seja, constrói a imagem a partir do Dockerfile da pasta atual; `db` usa uma imagem pronta. `ports` publica no host; `environment` define variáveis; `volumes` declara a persistência, e o bloco no fim nomeia o volume para o Compose gerenciar. O Compose também aceita `image:` no lugar de `build:` para usar algo pronto, e `restart: unless-stopped` para religar o serviço depois de uma queda ou reboot.

O campo `version` aparecia em tutoriais antigos e hoje é obsoleto: o Compose moderno ignora a informação e usa a especificação atual. Se você copiar um exemplo com `version: "3"`, pode remover a linha.

## Redes: como os serviços se enxergam

Por padrão, o Compose cria uma rede para o projeto e coloca todos os serviços nela. Cada serviço recebe um **hostname igual ao nome do serviço**. É por isso que a `DATABASE_URL` acima usa `db`, e não `localhost`: dentro do container da aplicação, `localhost` é ela mesma.

```bash
docker compose exec db psql -U postgres
```

Esse comando abre o cliente do banco dentro do container `db`, sem precisar publicar a porta 5432 no host. Expor só o necessário é uma boa prática de segurança e evita conflito com outros bancos rodando na máquina.

## Volumes: dados que sobrevivem ao down

Volumes declarados no arquivo sobrevivem a `docker compose down`, porque o Compose só remove o container e a rede. É o comportamento desejado: você derruba o ambiente e sobe de novo com os dados no lugar.

```bash
docker compose down
docker compose down -v
```

O `-v` apaga também os volumes nomeados. Use quando quiser um banco limpo, por exemplo depois de mudar o esquema em desenvolvimento. Bind mounts continuam no formato `./pasta:/caminho`, apontando para o seu disco.

## O ciclo do dia a dia

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f app
docker compose exec app sh
docker compose down
```

`up -d` sobe tudo em segundo plano e `--build` reconstrói as imagens locais. `ps` mostra o estado, `logs -f` acompanha um serviço e `exec` entra nele.

Um detalhe importante: `depends_on` controla a **ordem de inicialização**, não a prontidão. O Compose inicia o banco antes da aplicação, mas o banco pode ainda não aceitar conexões. Por isso aplicações robustas tentam reconectar algumas vezes, e ambientes mais exigentes usam `healthcheck` com `condition: service_healthy`.

## Quando o Compose é suficiente

Compose é excelente para desenvolvimento local, testes de integração e ambientes pequenos de um único host. Ele não faz orquestração entre máquinas, escalonamento automático nem atualização sem downtime — para isso existem Kubernetes e serviços gerenciados. Ainda assim, dominar o arquivo é pré-requisito para entender qualquer um deles: os conceitos de serviço, rede e volume são os mesmos.
