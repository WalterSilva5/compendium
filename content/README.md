# Acervo do Compendium

Todo o conteúdo do Compendium vive aqui, em Markdown versionado. Clonar o repositório entrega o
acervo inteiro — não há banco de conteúdo nem chamada de rede para ler uma aula.

## Como está organizado

```
content/
├── catalog.json      # taxonomia: categorias → cursos
├── index.json        # gerado por scripts/build-content.mjs (não editar)
├── TREE.md           # árvore legível gerada por scripts/build-tree.mjs
├── <categoria>/
│   └── <curso>/
│       └── <aula>.md
```

- **Categoria** e **curso** são declarados em `catalog.json`.
- **Aula** é um `.md` com frontmatter (`id`, `category`, `course`, `title`, `level`, `minutes`,
  `objectives`, `takeaways`, `exercise`, `sources`) e o corpo em Markdown.
- O `id` é único no acervo inteiro e é a chave usada pelo progresso.

## Adicionar uma aula

1. Crie `content/<categoria>/<curso>/minha-aula.md` com o frontmatter.
2. Rode `node scripts/build-content.mjs` (ou `./scripts/install.sh`).
3. Reinicie a API — ela carrega `content/index.json` no boot.

## Adicionar categoria/curso

Edite `content/catalog.json` e crie a pasta correspondente. O build falha se um curso ficar sem
aulas ou se uma aula não estiver no catálogo — é a validação que evita conteúdo órfão.

## Licença e atribuição

O acervo-semente é **autoral**. Conteúdo de terceiros só entra com licença compatível e
atribuição no campo `sources` (ex.: CC-BY-SA). Textos de sites de tutoriais de terceiros
são protegidos por direitos autorais e não podem ser copiados — aqui a redação é original.

Guia completo: [`docs/16-acervo.md`](../docs/16-acervo.md).
