---
id: "powerbi-intro"
category: "big-data"
course: "power-bi"
emoji: "📈"
title: "Power BI: primeiros passos"
summary: "O caminho de um relatório: extrair e limpar no Power Query, modelar, montar visuais e publicar no serviço."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Descrever as quatro etapas de um projeto no Power BI"
  - "Limpar e tipar dados no Power Query"
  - "Publicar um relatório e configurar a atualização"
takeaways:
  - "Power Query prepara; o modelo relaciona; os visuais apresentam"
  - "Um modelo em estrela simplifica filtros e medidas"
  - "Publicar exige licença e, para dados locais, um gateway"
sources:
  - "learn.microsoft.com/power-bi — referência; material autoral, sem cópia"
  - "learn.microsoft.com/power-query — referência; material autoral, sem cópia"
exercise: {"type":"quiz","question":"Em qual etapa do Power BI os dados são limpos, tipados e combinados antes de entrar no modelo?","hint":"É a tela que registra cada transformação como um passo.","choices":["Power Query","Exibição de relatório","Serviço do Power BI"],"answer":"Power Query","explanation":"O Power Query é a camada de preparação: conecta à fonte, remove colunas e linhas, ajusta tipos e registra cada passo. O modelo e os visuais vêm depois."}
---

## As quatro etapas

Todo projeto no Power BI passa pelas mesmas fases. Primeiro os dados são **obtidos e limpos** no Power Query. Depois são **modelados**: tabelas se relacionam, tipos são conferidos e medidas são criadas. Em seguida vêm os **visuais**, que respondem às perguntas do negócio. Por fim, o relatório é **publicado** no serviço para ser compartilhado e atualizado.

Pular a segunda etapa é o erro mais comum de quem está começando. Arrastar colunas para um gráfico funciona, mas sem relações corretas os filtros se propagam de forma errada e os totais não batem. Um modelo bem montado vale mais do que qualquer visual bonito.

## Power Query: preparar sem quebrar a fonte

O Power Query é um editor de transformações. Você conecta a uma fonte — CSV, Excel, banco, API — e cada ação vira um **passo** registrado na lateral. O arquivo original não é alterado: os passos são reaplicados a cada atualização.

```m
let
    Fonte = Csv.Document(
        File.Contents("C:\dados\vendas.csv"),
        [Delimiter = ";", Encoding = 65001]
    ),
    Cabecalhos = Table.PromoteHeaders(Fonte, [PromoteAllScalars = true]),
    Tipos = Table.TransformColumnTypes(
        Cabecalhos,
        {{"data", type date}, {"valor", type number}, {"uf", type text}}
    ),
    Positivos = Table.SelectRows(Tipos, each [valor] > 0)
in
    Positivos
```

Três hábitos economizam tempo depois. **Remova colunas cedo**, antes de qualquer junção, para não carregar peso morto. **Filtre linhas cedo**, especialmente em tabelas grandes. E **confira os tipos**: uma data lida como texto quebra a linha do tempo e uma moeda lida como texto não soma.

Quando a fonte é um banco, o Power Query tenta traduzir os passos para SQL — é o **query folding**. Se você adicionar um passo que o banco não entende, a transformação passa a acontecer localmente e a atualização fica lenta. O indicador de folding na interface mostra onde isso aconteceu.

## Modelo: tabelas que conversam

O modelo é a camada semântica. A recomendação clássica é o **esquema em estrela**: uma tabela **fato** com eventos e números — vendas, chamados, medições — cercada por **dimensões** com o contexto — cliente, produto, data, loja.

As relações costumam ser de um para muitos, com filtro em uma direção: a dimensão filtra a fato. Relações bidirecionais devem ser exceção, não regra; elas criam caminhos ambíguos e resultados difíceis de explicar.

Uma **tabela de datas** dedicada, marcada como tabela de datas, é quase obrigatória. Sem ela, funções de inteligência temporal como acumulado no ano e comparação com o ano anterior não funcionam direito. A tabela precisa ter uma linha por dia, sem buracos, cobrindo todo o período analisado.

Nessa etapa também nascem as **medidas**, fórmulas DAX avaliadas no momento da consulta. Uma medida como `Receita = SUM(vendas[valor])` não ocupa espaço no arquivo e reage a qualquer filtro do relatório.

## Visuais que respondem perguntas

Antes de escolher o gráfico, defina a pergunta. Comparar categorias pede barras; evolução no tempo pede linha; participação de poucos itens pode usar rosca, desde que sejam realmente poucos. Tabelas servem para detalhe, não para substituir um gráfico.

Alguns cuidados que evitam retrabalho: use títulos que afirmem algo, não apenas o nome da coluna; mantenha escalas consistentes entre visuais comparáveis; evite pizza com dez fatias; e não sobrecarregue uma página com vinte visuais. Um relatório bom conta uma história em três ou quatro blocos.

Recursos de interação ajudam bastante. **Segmentações** filtram a página inteira; **drill-down** permite descer de ano para mês; **dicas de ferramenta** mostram detalhe sem poluir; e **botões de navegação** transformam páginas em um pequeno aplicativo.

## Publicar e manter atualizado

No Power BI Desktop, o botão **Publicar** envia o arquivo `.pbix` para um **workspace** no serviço. O que sobe são duas peças: o modelo semântico, com dados e relações, e o relatório, com as páginas visuais. Quem tem permissão no workspace acessa pelo navegador ou pelo aplicativo móvel.

Compartilhar fora do workspace exige licença. O Power BI Pro cobre a maioria dos cenários; o Premium por usuário e as capacidades Fabric atendem volumes maiores. A conta gratuita serve para aprender no Desktop, mas não para distribuir relatórios.

Para dados que mudam, configure a **atualização agendada**. Fontes na nuvem conectam direto; fontes locais, como um SQL Server dentro da empresa, precisam de um **gateway** instalado em uma máquina sempre ligada. Os limites variam por licença — no Pro, até oito atualizações por dia.

Vale acompanhar a primeira atualização de perto. É comum o relatório funcionar no Desktop, onde as credenciais são suas, e falhar no serviço por falta de configuração de credencial ou por um caminho de arquivo local que ninguém mais enxerga.
