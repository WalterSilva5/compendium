---
id: "docker-intro"
category: "devops"
course: "docker"
emoji: "🐳"
title: "Docker: containers"
summary: "A diferença entre imagem e container, como executar seu primeiro serviço, expor portas e guardar dados."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Distinguir imagem de container e explicar por que isso importa"
  - "Executar um container com portas e variáveis de ambiente"
  - "Persistir dados em volumes e acompanhar logs"
takeaways:
  - "A imagem é o molde imutável; o container é a instância em execução"
  - "Portas são publicadas no formato host:container"
  - "Sem volume, o que o container escreve desaparece com ele"
sources:
  - "docs.docker.com — Apache-2.0 (texto autoral)"
  - "docs.docker.com/reference — Apache-2.0"
exercise: {"type":"quiz","question":"No comando docker run -p 8080:80 nginx, qual porta o processo escuta dentro do container?","hint":"O lado direito do mapeamento é o container.","choices":["8080","80","Ambas"],"answer":"80","explanation":"O formato é host:container, então 8080 fica na máquina e 80 é a porta interna do nginx."}
---

## Imagem e container

Uma **imagem** é um pacote imutável com sistema de arquivos mínimo, bibliotecas e o comando que deve rodar. Um **container** é uma instância dessa imagem em execução: a imagem vira um processo isolado, com sua própria visão de rede, processos e arquivos.

A analogia mais útil é a de receita e bolo. A imagem é a receita impressa, sempre igual. Cada container é um bolo feito a partir dela, e você pode assar quantos quiser ao mesmo tempo. Como a imagem não muda, você consegue executar exatamente a mesma coisa no seu notebook e no servidor, o que elimina o clássico "na minha máquina funciona".

Containers compartilham o kernel do sistema operacional hospedeiro. Isso os torna muito mais leves e rápidos que máquinas virtuais, que carregam um sistema completo. A contrapartida é que o isolamento é de processo, não de hardware.

## O primeiro container

```bash
docker run hello-world
docker run -d --name site -p 8080:80 nginx
docker ps
```

`docker run` cria e inicia um container a partir da imagem. Se ela não existir localmente, o Docker baixa do registro. A flag `-d` roda em segundo plano; sem ela, o terminal fica preso aos logs. `--name` dá um nome em vez do identificador aleatório.

`docker ps` lista os containers rodando. Com `-a`, mostra também os que já pararam, útil para descobrir por que algo falhou.

As imagens baixadas ficam em cache local. `docker images` mostra o que já está no disco, `docker pull nginx:alpine` antecipa o download e `docker rmi` remove uma imagem que nenhum container esteja usando.

Para usar a imagem apenas como ambiente descartável:

```bash
docker run -it --rm ubuntu:24.04 bash
```

`-i` mantém a entrada aberta, `-t` aloca um terminal e `--rm` apaga o container ao sair. É um jeito prático de testar comandos sem sujar a máquina.

Configurações entram como variáveis de ambiente com `-e`, sem precisar editar a imagem:

```bash
docker run -d -e POSTGRES_PASSWORD=dev postgres:16
```

Em produção, evite deixar senhas no histórico do terminal: use `--env-file` com um arquivo fora do controle de versão ou o gerenciador de segredos da plataforma.

## Portas

Processos dentro do container não são acessíveis de fora por padrão. A flag `-p` publica uma porta no formato `host:container`:

```bash
docker run -d -p 5432:5432 postgres:16
```

Aqui a porta 5432 da máquina encaminha para a 5432 do container. Se você rodar dois containers na mesma porta do host, o segundo falha — ele pode até escutar a mesma porta internamente, mas não pode publicá-la duas vezes.

## Volumes: o que sobrevive

O sistema de arquivos do container é descartável. Ao removê-lo, tudo que foi escrito nele some. Para guardar dados, use um **volume**:

```bash
docker volume create dados-pg
docker run -d --name pg -v dados-pg:/var/lib/postgresql/data postgres:16
```

O volume é gerenciado pelo Docker, sobrevive ao container e pode ser montado em outro. Já o **bind mount** aponta para uma pasta sua e é útil em desenvolvimento, para editar arquivos e ver o efeito na hora:

```bash
docker run -d -p 8080:80 -v "$PWD/site:/usr/share/nginx/html" nginx
```

## Logs e inspeção

```bash
docker logs -f site
docker exec -it site sh
docker stop site
docker rm site
```

`logs` mostra a saída do processo; com `-f`, acompanha em tempo real. `exec` abre um shell dentro de um container que já está rodando, ótimo para conferir arquivos e variáveis. `stop` envia um pedido de encerramento e `rm` remove o container parado. Um container parado pode ser retomado com `start`, mantendo os dados gravados na camada de escrita.

Guardar essas quatro operações na memória resolve a maior parte do dia a dia. O restante é aprender a construir imagens próprias, assunto das próximas aulas.
