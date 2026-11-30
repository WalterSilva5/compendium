# 17 — Taxonomia de grupos (planejamento interno)

> **Importante:** tutoriais de terceiros são protegidos por direitos autorais.
> Não copiamos textos, exemplos ou código de outros sites. Este documento mapeia
> **áreas de conhecimento** (nomes genéricos de áreas não são protegidos) e registra,
> para cada uma, o status no Compendium e a **estratégia de conteúdo legal**
> (autoral ou licença aberta com atribuição).

## Status por grupo

| Grupo de referência | Status no Compendium | Categorias/cursos |
|---|---|---|
| Python | ✅ implementado | `programacao/python` |
| Bancos de dados | ✅ implementado | `banco-de-dados/sql`, `postgres`, `modelagem` |
| Programação geral | ✅ implementado | `programacao/python`, `c`, `go`, `rust` |
| Desenvolvimento web | ✅ implementado | `web/html`, `css`, `javascript`, `typescript` |
| Java | ✅ implementado | `java-e-jvm/java-fundamentos`, `spring-boot` |
| Ciência da computação | ✅ implementado | `ciencia-da-computacao/estruturas-de-dados` |
| Mobile | ✅ implementado | `mobile/flutter` |
| DevOps | ✅ implementado | `devops/git`, `docker` |
| Machine learning | ✅ implementado | `machine-learning/fundamentos`, `python-para-dados` |
| Qualidade de software | ✅ implementado | `qualidade/testes` |
| Big data & analytics | ✅ implementado | `big-data/hadoop`, `spark`, `power-bi` |
| Tecnologias emergentes | ✅ implementado | `latest-tech/blockchain`, `iot` |
| Scripts | ✅ implementado | `script/bash`, `powershell` |
| Microsoft | ✅ implementado | `microsoft/csharp-dotnet`, `azure` |
| SAP | ✅ implementado | `sap/abap` |
| Engenharia | ✅ implementado | `engenharia/sistemas-controle`, `eletronica` |
| Gestão | ✅ implementado | `gestao/gestao-projetos` |
| Marketing digital | ✅ implementado | `marketing-digital/seo` |
| Matemática | ✅ implementado | `matematica/algebra`, `estatistica` |
| Soft skills | ✅ implementado | `soft-skills/comunicacao` |
| XML | ✅ implementado | `xml/xml`, `xslt` |
| Mainframe | ✅ implementado | `mainframe/cobol`, `jcl` |
| Telecom | ✅ implementado | `telecom/5g`, `lte` |
| Leitura selecionada | 🟡 parcial | `docs/` + `developers_best_practices` no app |
| Acadêmico | ⏳ planejado | — |
| Esportes | ⛔ fora de escopo | produto é técnico/profissional |
| Concursos internacionais | ⛔ fora de escopo | fora do público do produto |
| Enciclopédico | ⛔ fora de escopo | conteúdo enciclopédico |
| Miscelânea | ⏳ planejado | utilitários |

## Fontes legais por curso

| Curso | Fonte de referência | Licença |
|---|---|---|
| Web (HTML/CSS/JS) | MDN Web Docs | CC-BY-SA 2.5 |
| Python | docs.python.org | PSF License |
| Go | go.dev/doc | BSD-3-Clause |
| Rust | doc.rust-lang.org | MIT/Apache-2.0 |
| PostgreSQL | postgresql.org/docs | PostgreSQL License |
| Spring Boot | docs.spring.io | Apache-2.0 |
| Docker | docs.docker.com | Apache-2.0 |
| Flutter | docs.flutter.dev | BSD-3-Clause |
| Pandas / scikit-learn | pandas.pydata.org / scikit-learn.org | BSD-3-Clause |
| Git | git-scm.com | GPL-2.0 (texto do Pro Git é CC-BY-NC-SA — não copiar) |
| Java | docs.oracle.com (referência) | material autoral; sem cópia |
| C | cppreference / ISO (referência) | material autoral; sem cópia |
| ML | scikit-learn / Google ML | material autoral; sem cópia |
| Big Data / Microsoft / XML / Script / Mainframe / Telecom / Engenharia / Matemática / Soft Skills / Gestão / Marketing / SAP / Emergentes | Apache, Microsoft Learn, W3C, GNU, IBM, 3GPP, OpenStax, PMI, Google, SAP Help, ethereum.org (referência) | respectivas licenças; texto autoral |

## Regra editorial

1. **Nunca copiar texto literal** de sites de tutoriais de terceiros.
2. Fatos e APIs não são protegidos; a **redação** é original e didática.
3. Toda aula cita a fonte em `sources` (nome + licença), mesmo quando o texto é autoral.
4. Conteúdo CC-BY-SA exige atribuição e share-alike; o campo `sources` registra isso.
5. Imagens/ícones de terceiros só entram com licença explícita.

## Como o grupo vira conteúdo

```
content/<categoria>/<curso>/<aula>.md   →  build-content  →  content/index.json  →  API/Front
```

Adicionar um grupo novo = criar a categoria/curso em `content/catalog.json` + as aulas `.md`
+ rodar `node scripts/build-content.mjs`.
