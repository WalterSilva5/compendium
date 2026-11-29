# 17 — Taxonomia de grupos (referência TutorialsPoint)

> **Importante:** o conteúdo do TutorialsPoint é **copyright** ("All Rights Reserved").
> Não copiamos os tutoriais. O que este documento faz é mapear os **grupos** (nomes de
> categorias não são protegidos) e registrar, para cada um, o status no Compendium e a
> **estratégia de conteúdo legal** (autoral ou licença aberta com atribuição).

## Status por grupo

| Grupo no TutorialsPoint | Status no Compendium | Categorias/cursos |
|---|---|---|
| Python Technologies | ✅ implementado | `programacao/python` |
| Databases | ✅ implementado | `banco-de-dados/sql`, `postgres`, `modelagem` |
| Computer Programming | ✅ implementado | `programacao/python`, `c`, `go`, `rust` |
| Web Development | ✅ implementado | `web/html`, `css`, `javascript`, `typescript` |
| Java Technologies | ✅ implementado | `java-e-jvm/java-fundamentos`, `spring-boot` |
| Computer Science | ✅ implementado | `ciencia-da-computacao/estruturas-de-dados` |
| Mobile Development | ✅ implementado | `mobile/flutter` |
| DevOps | ✅ implementado | `devops/git`, `docker` |
| Machine Learning | ✅ implementado | `machine-learning/fundamentos`, `python-para-dados` |
| Software Quality | ✅ implementado | `qualidade/testes` |
| Big Data & Analytics | ✅ implementado | `big-data/hadoop`, `spark`, `power-bi` |
| Latest Technologies | ✅ implementado | `latest-tech/blockchain`, `iot` |
| Script Programming | ✅ implementado | `script/bash`, `powershell` |
| Microsoft Technologies | ✅ implementado | `microsoft/csharp-dotnet`, `azure` |
| SAP Tutorials | ✅ implementado | `sap/abap` |
| Engineering Tutorials | ✅ implementado | `engenharia/sistemas-controle`, `eletronica` |
| Management | ✅ implementado | `gestao/gestao-projetos` |
| Digital Marketing | ✅ implementado | `marketing-digital/seo` |
| Mathematics | ✅ implementado | `matematica/algebra`, `estatistica` |
| Soft Skills | ✅ implementado | `soft-skills/comunicacao` |
| XML Technologies | ✅ implementado | `xml/xml`, `xslt` |
| MainFrame Development | ✅ implementado | `mainframe/cobol`, `jcl` |
| Telecom | ✅ implementado | `telecom/5g`, `lte` |
| Selected Reading | 🟡 parcial | `docs/` + `developers_best_practices` no app |
| Academic | ⏳ planejado | — |
| Sports Tutorials | ⛔ fora de escopo | produto é técnico/profissional |
| UPSC IAS Exams | ⛔ fora de escopo | concurso indiano |
| Famous Monuments | ⛔ fora de escopo | conteúdo enciclopédico |
| Misc Tutorials | ⏳ planejado | utilitários |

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

1. **Nunca copiar texto literal** de TutorialsPoint, W3Schools, GeeksforGeeks, JavaTPoint etc.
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
