---
id: "spring-intro"
category: "java-e-jvm"
course: "spring-boot"
emoji: "🍃"
title: "Spring Boot: primeiros passos"
summary: "Gerar um projeto, entender a estrutura e publicar o primeiro endpoint."
level: "intermediário"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Explicar o que a autoconfiguração do Spring Boot faz"
  - "Gerar um projeto no start.spring.io e reconhecer sua estrutura"
  - "Configurar propriedades e criar um endpoint simples"
takeaways:
  - "Starters agrupam dependências e o servidor sobe embutido"
  - "A classe de entrada fica no pacote raiz para o component scan"
  - "application.properties centraliza a configuração por perfil"
sources:
  - "docs.spring.io/spring-boot — Apache-2.0 (referência)"
  - "start.spring.io — Apache-2.0 (ferramenta)"
exercise: {"type":"quiz","question":"Qual anotação marca a classe que inicia uma aplicação Spring Boot?","hint":"Ela reúne configuração, autoconfiguração e component scan.","choices":["@SpringBootApplication","@RestController","@Entity"],"answer":"@SpringBootApplication","explanation":"@SpringBootApplication combina @Configuration, @EnableAutoConfiguration e @ComponentScan, e o main chama SpringApplication.run."}
---

## O problema que o Spring Boot resolve

Spring é um ecossistema para aplicações Java. O Spring clássico exige configuração explícita de cada peça: servidor, dispatcher, beans, transações. O Spring Boot parte do princípio de **convenção sobre configuração**: se você seguir o padrão esperado, ele configura por você, e você escreve apenas o que é específico do seu sistema.

Na prática, isso significa três coisas: dependências agrupadas em starters (`spring-boot-starter-web` traz Spring MVC, Jackson e Tomcat embutido), um servidor dentro do próprio jar e configuração por propriedades em vez de XML. O resultado é um `main` que sobe a aplicação inteira.

Não é mágica: o Boot liga recursos quando encontra classes no classpath. Entender esse mecanismo de autoconfiguração evita horas de tentativa e erro quando algo não funciona como esperado.

## Gerando o projeto

O caminho oficial é o **start.spring.io**. Nele você escolhe o gerenciador (Maven ou Gradle), a linguagem (Java, Kotlin ou Groovy), a versão do Java e as dependências iniciais. Para uma API, adicione **Spring Web**; para persistência, **Spring Data JPA** e o driver do banco.

Baixe o `.zip`, descompacte e abra na IDE. A estrutura é sempre parecida:

```
catalogo/
├── pom.xml
└── src/
    ├── main/java/br/com/catalogo/CatalogoApplication.java
    ├── main/resources/application.properties
    └── test/java/...
```

O `pom.xml` (ou `build.gradle`) declara dependências e versão do Java. `src/main/java` guarda o código; `src/main/resources`, configurações e arquivos estáticos; `src/test/java`, os testes.

O gerador também inclui o wrapper (`mvnw` ou `gradlew`), que baixa a versão correta da ferramenta sem depender da instalação local, e o `.gitignore`. Em `src/main/resources/static` ficam arquivos servidos diretamente, como CSS e imagens; em `templates`, as páginas quando há renderização no servidor.

## A classe de entrada

```java
@SpringBootApplication
public class CatalogoApplication {

    public static void main(String[] args) {
        SpringApplication.run(CatalogoApplication.class, args);
    }
}
```

`@SpringBootApplication` reúne três anotações: `@Configuration` (a classe pode declarar beans), `@EnableAutoConfiguration` (liga as autoconfigurações) e `@ComponentScan` (procura componentes no pacote da classe e nos subpacotes). Por isso a classe de entrada fica no pacote raiz: tudo abaixo dela é encontrado.

## Configuração com application.properties

O arquivo `src/main/resources/application.properties` centraliza ajustes:

```properties
spring.application.name=catalogo
server.port=8080
spring.jpa.show-sql=true
```

Cada linha é `chave=valor`, e o Spring converte o texto para o tipo esperado. É possível usar perfis (`application-dev.properties`, `application-prod.properties`) e variáveis de ambiente, o que evita segredos no repositório: `spring.datasource.password=${DB_PASSWORD}`.

A precedência existe e importa: argumentos de linha de comando vencem variáveis de ambiente, que vencem o arquivo do perfil ativo, que vence o `application.properties`. Quando um valor parece não pegar, quase sempre há uma camada acima sobrescrevendo.

## O primeiro endpoint

```java
@RestController
public class OlaController {

    @GetMapping("/ola")
    public String ola() {
        return "Olá, Spring!";
    }
}
```

`@RestController` marca a classe como componente web e faz o retorno virar corpo da resposta (texto puro aqui; JSON quando o retorno é um objeto). `@GetMapping("/ola")` associa a requisição `GET /ola` ao método.

Rode com `./mvnw spring-boot:run` e acesse `http://localhost:8080/ola`. O log de inicialização mostra a porta e o tempo de subida. Se a porta estiver ocupada, mude `server.port` ou encerre o processo anterior. Durante o desenvolvimento, o `spring-boot-devtools` reinicia a aplicação quando classes mudam e desativa caches, encurtando o ciclo de ajuste; ele é opcional e, por padrão, fica fora do jar de produção.

O próximo passo natural é separar responsabilidades: controller recebe HTTP, service concentra regra de negócio e repository fala com o banco, todos conectados por injeção de dependência.
