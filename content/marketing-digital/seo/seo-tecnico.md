---
id: "seo-tecnico"
category: "marketing-digital"
course: "seo"
emoji: "🛠️"
title: "SEO técnico"
summary: "Como facilitar rastreamento e indexação, cuidar de Core Web Vitals e organizar links e redirecionamentos."
level: "intermediário"
minutes: 9
order: 2
symbol: ""
objectives:
  - "Diferenciar rastreamento, renderização e indexação"
  - "Usar robots.txt, noindex, sitemap e canonical com o efeito correto"
  - "Interpretar LCP, INP e CLS e planejar redirecionamentos"
takeaways:
  - "Robots.txt controla rastreamento; noindex controla indexação"
  - "Core Web Vitals avaliam o percentil 75 das visitas reais"
  - "Redirecionamento 301 é permanente e deve apontar para a URL equivalente"
sources:
  - "web.dev (referência) — material autoral"
  - "developers.google.com/search (referência) — material autoral"
exercise: {"type":"quiz","question":"Qual recurso bloqueia o rastreamento de uma pasta pelo robô, mas não garante a remoção da página do índice?","hint":"Ele fica na raiz do site e fala com os rastreadores.","choices":["sitemap.xml","robots.txt com Disallow","meta description"],"answer":"robots.txt com Disallow","explanation":"O robots.txt orienta o rastreamento; para tirar uma página do índice é preciso usar noindex ou solicitar remoção na ferramenta de busca."}
---

## Rastrear, renderizar, indexar

Antes de rankear, o buscador precisa descobrir a página, entendê-la e guardá-la no índice. São etapas diferentes, e confundir uma com outra gera diagnósticos errados.

**Rastreamento** é o robô buscando URLs e baixando o conteúdo. O arquivo `robots.txt`, na raiz do site, diz o que pode ou não ser rastreado:

```text
User-agent: *
Disallow: /admin/
Allow: /

Sitemap: https://exemplo.com/sitemap.xml
```

`Disallow` bloqueia o rastreamento, mas não garante que a página saia do índice. Para isso, use a diretiva `noindex` na própria página (meta robots ou cabeçalho HTTP). Bloquear o rastreamento de uma página que você quer remover é um erro clássico: o robô não consegue ler o `noindex` e a URL pode continuar indexada.

**Renderização**: páginas que montam conteúdo via JavaScript precisam ser executadas. Se o texto principal só aparece depois de várias chamadas, o robô pode ver uma versão vazia. Renderização no servidor ou pré-renderização reduzem esse risco.

**Indexação** é a decisão de guardar a página como candidata a resultado. Uma página pode ser rastreada e não indexada por ser duplicada, vazia ou de baixa qualidade. O relatório de cobertura do Search Console mostra o que ficou de fora e por quê.

## Sitemap e arquitetura

O `sitemap.xml` lista as URLs que você considera importantes, com data de modificação quando fizer sentido. Ele não garante indexação, mas acelera a descoberta — especialmente em sites grandes, novos ou com páginas pouco linkadas. Mantenha o sitemap atualizado e sem URLs que retornam erro.

A arquitetura do site também é rastreamento. Uma página importante deve estar a poucos cliques da home, com links internos claros. Categorias, breadcrumbs e menus ajudam pessoas e robôs a percorrer o site. Um conteúdo ótimo escondido atrás de filtros e paginação profunda pode nunca ser visitado.

URLs legíveis (`/blog/como-conservar-abacate`) comunicam o tema e são mais fáceis de compartilhar do que parâmetros sem sentido. Evite mudar URLs sem necessidade; quando mudar, redirecione. E use `canonical` quando a mesma página puder ser acessada por mais de um endereço, para indicar qual versão deve ser considerada principal.

## Core Web Vitals

Core Web Vitals são métricas de experiência real de carregamento e interação. As três principais:

- **LCP** (Largest Contentful Paint): quando o maior elemento visível termina de carregar. Bom até 2,5 segundos.
- **INP** (Interaction to Next Paint): latência entre uma interação e a próxima atualização visual. Bom até 200 milissegundos.
- **CLS** (Cumulative Layout Shift): quanto o layout "pula" durante o carregamento. Bom até 0,1.

As metas valem para o percentil 75 das visitas: 75% dos acessos precisam ficar dentro do limite. Otimizar a média esconde a cauda ruim, que é justamente onde estão os usuários com aparelho fraco e rede lenta.

Na prática, LCP melhora com imagem principal otimizada, servidor rápido e menos recursos bloqueando a renderização. INP melhora reduzindo trabalho de JavaScript e tarefas longas. CLS melhora reservando espaço para imagens, anúncios e fontes. Meça com dados de campo, não só com teste local.

## Links e redirecionamentos

Links internos distribuem autoridade e ajudam o robô a entender relações. Use texto de âncora descritivo: "guia de conservação de frutas" diz mais do que "clique aqui". Links quebrados desperdiçam rastreamento e frustram usuários; monitore-os.

Links externos para fontes confiáveis também são úteis, desde que não sejam troca de links artificiais. Não é preciso `nofollow` em tudo: ele é uma dica, não um bloqueio.

Redirecionamentos: `301` é permanente e transfere o sinal para a nova URL; `302` é temporário. Ao migrar um site, mapeie cada URL antiga para a nova, evite correntes de redirecionamento e não mande tudo para a home — isso confunde a atribuição. Páginas que não existem mais devem retornar `404` ou `410`, não um redirecionamento eterno.

Por fim, meça antes e depois. SEO técnico sem linha de base vira coleção de receitas. Escolha uma métrica, registre o estado atual e verifique se a mudança melhorou algo de fato.
