---
id: "spring-jpa"
category: "java-e-jvm"
course: "spring-boot"
emoji: "💾"
title: "Persistência com JPA"
summary: "Mapear entidades, criar repositórios, controlar transações e versionar o schema."
level: "intermediário"
minutes: 13
order: 3
symbol: ""
objectives:
  - "Mapear uma tabela com @Entity e @Id"
  - "Criar consultas com Spring Data JPA"
  - "Delimitar transações e versionar migrações"
takeaways:
  - "A entidade representa uma linha; o repositório abstrai o acesso"
  - "@Transactional define a fronteira do caso de uso"
  - "Flyway versiona o schema; ddl-auto serve para desenvolvimento"
sources:
  - "docs.spring.io/spring-data/jpa — Apache-2.0 (referência)"
  - "jakarta.ee/specifications/persistence — EPL-2.0 (referência)"
exercise: {"type":"quiz","question":"Por que ddl-auto=update não é recomendado em produção?","hint":"Pense no que falta quando o schema muda sozinho.","choices":["Porque altera o schema sem histórico nem revisão","Porque impede o uso de transações","Porque apaga todos os dados a cada reinício"],"answer":"Porque altera o schema sem histórico nem revisão","explanation":"O update aplica mudanças automáticas e sem migração versionada, o que dificulta auditoria, rollback e revisão."}
---

## JPA, Hibernate e Spring Data

JPA (Jakarta Persistence API) é uma **especificação**: define anotações e interfaces para mapear objetos Java em tabelas relacionais. Quem implementa é um provedor, normalmente o Hibernate. O Spring Data JPA fica por cima e gera repositórios prontos, eliminando o código repetitivo de abrir sessão, montar consulta e fechar transação.

A ideia central é o mapeamento objeto-relacional: uma classe anotada com `@Entity` corresponde a uma tabela; cada atributo, a uma coluna; cada instância, a uma linha.

## A entidade

```java
@Entity
@Table(name = "produtos")
public class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nome;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal preco;

    protected Produto() {}

    public Produto(String nome, BigDecimal preco) {
        this.nome = nome;
        this.preco = preco;
    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public BigDecimal getPreco() { return preco; }
}
```

A JPA exige um construtor sem argumentos, que pode ser `protected`, para instanciar objetos ao ler do banco. O `@GeneratedValue` delega a geração do id ao banco. Relacionamentos usam `@ManyToOne`, `@OneToMany` e similares, com uma coluna de chave estrangeira; mantenha o lado muitos como dono da relação.

Cuidado com `equals` e `hashCode` baseados no id: antes de persistir, o id é `null`. Uma prática comum é comparar por identidade de objeto ou adotar uma chave natural.

## Repositórios

```java
public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    List<Produto> findByNomeContainingIgnoreCase(String trecho);

    @Query("select p from Produto p where p.preco < :limite")
    List<Produto> maisBaratosQue(@Param("limite") BigDecimal limite);
}
```

Ao estender `JpaRepository`, você ganha `save`, `findById`, `findAll`, `deleteById`, `count` e paginação. O Spring implementa a interface em tempo de execução — não há classe para escrever.

Consultas derivadas seguem o nome do método: `findByNome` vira `where nome = ?`, `Containing` vira `like`, `IgnoreCase` ajusta a comparação. Para casos complexos, `@Query` aceita JPQL, a linguagem de consulta da JPA, que usa entidades e atributos em vez de tabelas e colunas.

Um problema clássico é o **N+1**: buscar 50 pedidos e, para cada um, disparar uma consulta extra para carregar o cliente gera 51 idas ao banco. A solução é trazer o relacionamento na mesma consulta, com `join fetch` em JPQL ou `@EntityGraph` no repositório. Meça antes de otimizar, mas desconfie de telas lentas que percorrem listas e acessam associações.

## Transações

```java
@Service
public class ProdutoService {

    private final ProdutoRepository repository;

    public ProdutoService(ProdutoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Produto> listar() {
        return repository.findAll();
    }

    @Transactional
    public Produto criar(String nome, BigDecimal preco) {
        return repository.save(new Produto(nome, preco));
    }
}
```

`@Transactional` abre a transação na entrada do método e faz commit no retorno; se uma `RuntimeException` escapar, faz rollback. Coloque a anotação na camada de serviço, não no controller: é ali que um caso de uso começa e termina. Transações curtas também reduzem locks e o risco de timeout.

`readOnly = true` avisa o provedor de que não haverá escrita, o que permite otimizações. E cuidado com *lazy loading*: acessar uma coleção fora da transação gera `LazyInitializationException`. Resolva buscando o que precisa dentro do serviço, com `join fetch` ou `@EntityGraph`, em vez de manter a sessão aberta na camada web.

## Migrações de schema

`spring.jpa.hibernate.ddl-auto=update` parece conveniente, mas altera o banco sem histórico, sem revisão e sem rollback — inaceitável em produção. O padrão sério é versionar o schema:

```sql
-- src/main/resources/db/migration/V1__criar_produtos.sql
create table produtos (
    id bigint generated by default as identity primary key,
    nome varchar(120) not null,
    preco numeric(12,2) not null
);
```

Com Flyway no classpath, o Spring roda as migrações pendentes na inicialização e registra o que já foi aplicado. Em produção, use `spring.jpa.hibernate.ddl-auto=validate`: o Hibernate apenas confere se o mapeamento bate com o banco e falha cedo se algo divergir.

O SQL acima é um exemplo; cada banco tem detalhes próprios de tipos e geração de identidade. O importante é que toda mudança de schema passe por um arquivo versionado, revisado como código e aplicado na ordem. Assim, do notebook ao servidor, todos os ambientes chegam ao mesmo schema, e a alteração fica rastreável no histórico do repositório.
