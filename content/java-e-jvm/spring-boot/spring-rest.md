---
id: "spring-rest"
category: "java-e-jvm"
course: "spring-boot"
emoji: "🌐"
title: "REST com Spring"
summary: "Controllers, DTOs, validação e os status HTTP que formam o contrato da API."
level: "intermediário"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Mapear recursos com @RestController e os verbos HTTP"
  - "Separar entrada e saída com DTOs validados"
  - "Escolher o status HTTP correto para cada resposta"
takeaways:
  - "@RestController serializa o retorno direto no corpo da resposta"
  - "@Valid dispara o Bean Validation e gera 400 quando falha"
  - "Status, corpo de erro e headers fazem parte do contrato público"
sources:
  - "docs.spring.io/spring-framework — Apache-2.0 (referência)"
  - "developer.mozilla.org (HTTP) — CC-BY-SA 2.5 (referência)"
exercise: {"type":"quiz","question":"Qual status HTTP indica que um recurso foi criado com sucesso?","hint":"Não é o mesmo status de uma leitura comum.","choices":["200","201","204"],"answer":"201","explanation":"201 Created confirma a criação e costuma vir com o header Location apontando para o novo recurso."}
---

## Recursos, verbos e representação

REST é um estilo arquitetural, não uma biblioteca. A ideia central: a URL identifica um **recurso** (`/produtos`, `/produtos/42`) e o verbo HTTP diz o que fazer com ele. `GET` lê, `POST` cria, `PUT` substitui, `PATCH` altera parcialmente e `DELETE` remove. O servidor não guarda sessão entre chamadas: cada requisição carrega tudo de que precisa.

O formato de troca costuma ser JSON. O Spring usa Jackson para converter objetos Java em JSON e vice-versa, sem configuração extra quando o starter web está no classpath. Uma URL bem desenhada usa substantivos no plural e evita verbos: `/produtos/42`, não `/buscarProduto?id=42`.

## O controller

```java
@RestController
@RequestMapping("/produtos")
public class ProdutoController {

    private final ProdutoService service;

    public ProdutoController(ProdutoService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProdutoResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public ProdutoResponse buscar(@PathVariable Long id) {
        return service.buscar(id);
    }
}
```

`@RestController` equivale a `@Controller` mais `@ResponseBody`: o retorno do método é serializado direto na resposta. `@RequestMapping` define o prefixo comum; `@GetMapping` e `@PostMapping` são atalhos por verbo. O Spring injeta o service pelo construtor, então o controller não instancia dependências e fica fácil de testar.

`@PathVariable` extrai `{id}` da URL; `@RequestParam` lê a query string (`?pagina=2`); `@RequestBody` converte o JSON enviado em objeto Java.

## DTOs: contratos explícitos

Não devolva a entidade do banco diretamente. Um **DTO** (Data Transfer Object) define exatamente o que entra e o que sai. Em Java moderno, `record` é o formato ideal: imutável, conciso e com `equals` e `hashCode` prontos.

```java
public record ProdutoRequest(
    @NotBlank String nome,
    @Positive BigDecimal preco
) {}

public record ProdutoResponse(Long id, String nome, BigDecimal preco) {}
```

Separar DTO de entidade evita vazar campos internos, reduz o acoplamento com o schema e permite que a API evolua sem alterar o banco. O custo é uma conversão a mais — barata e explícita. Em APIs maiores, vale separar também os DTOs de resposta por caso de uso, em vez de manter um formato genérico para tudo.

## Validação

As anotações `@NotBlank`, `@Positive`, `@Email` e `@Size` vêm do Bean Validation. Para o Spring validá-las, o parâmetro precisa de `@Valid`:

```java
@PostMapping
@ResponseStatus(HttpStatus.CREATED)
public ProdutoResponse criar(@Valid @RequestBody ProdutoRequest request) {
    return service.criar(request);
}
```

É necessário o starter `spring-boot-starter-validation`. Quando a validação falha, o Spring lança `MethodArgumentNotValidException`, que por padrão vira `400 Bad Request`. Para devolver mensagens organizadas, um handler global:

```java
@RestControllerAdvice
public class ErroHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> invalido(MethodArgumentNotValidException ex) {
        return ex.getBindingResult().getFieldErrors().stream()
            .collect(Collectors.toMap(
                FieldError::getField,
                FieldError::getDefaultMessage));
    }
}
```

## Status HTTP fazem parte do contrato

- `200 OK` — leitura bem-sucedida.
- `201 Created` — recurso criado; o header `Location` aponta para ele.
- `204 No Content` — sucesso sem corpo, comum em `DELETE`.
- `400 Bad Request` — dados inválidos ou JSON malformado.
- `404 Not Found` — recurso inexistente.
- `409 Conflict` — conflito de estado, como e-mail duplicado.
- `500 Internal Server Error` — falha inesperada; não use para erro de validação.

Vale conhecer a noção de **idempotência**. `GET`, `PUT` e `DELETE` podem ser repetidos sem mudar o resultado além da primeira chamada; `POST` normalmente cria um recurso novo a cada envio. Isso importa em retentativas automáticas e filas: repetir um `POST` sem proteção pode duplicar pedidos, enquanto repetir um `PUT` com o mesmo corpo é seguro. Se a criação precisar ser repetível, uma chave de idempotência no header resolve.

`@ResponseStatus` cobre casos simples. Quando é preciso montar header ou escolher o status em tempo de execução, use `ResponseEntity`:

```java
@PostMapping
public ResponseEntity<ProdutoResponse> criar(@Valid @RequestBody ProdutoRequest request) {
    ProdutoResponse criado = service.criar(request);
    URI local = URI.create("/produtos/" + criado.id());
    return ResponseEntity.created(local).body(criado);
}
```

Uma API previsível devolve o status correto, um corpo de erro consistente e nunca expõe stack trace ao cliente. Esses detalhes parecem pequenos, mas são o que permite a outro time integrar sem adivinhar.
