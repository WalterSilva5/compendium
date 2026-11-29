---
id: "azure-app-service"
category: "microsoft"
course: "azure"
emoji: "☁️"
title: "Publicando no App Service"
summary: "Plano, deploy, variáveis de ambiente, logs e escala: o caminho para colocar uma API no ar sem administrar servidor."
level: "intermediário"
minutes: 13
order: 2
symbol: ""
objectives:
  - "Dimensionar um App Service Plan e entender o que ele cobra"
  - "Publicar uma aplicação por CLI e trocar slots com segurança"
  - "Configurar variáveis, diagnosticar logs e aplicar escala automática"
takeaways:
  - "O plano define região, sistema, SKU e instâncias compartilhadas"
  - "Slots permitem validar uma versão antes de trocar com produção"
  - "Escalar para cima muda o SKU; escalar para fora adiciona instâncias"
sources:
  - "learn.microsoft.com/azure/app-service — referência; material autoral, sem cópia"
  - "learn.microsoft.com/azure/app-service/deploy-best-practices — referência; material autoral, sem cópia"
exercise: {"type":"quiz","question":"Qual recurso define o poder de processamento e a maior parte do custo de um App Service?","hint":"Aplicações podem compartilhar o mesmo conjunto de máquinas.","choices":["O App Service Plan","O grupo de recursos","O slot de implantação"],"answer":"O App Service Plan","explanation":"O App Service Plan define região, sistema operacional, SKU e número de instâncias. As aplicações rodam dentro dele e compartilham os mesmos recursos; o grupo é só organização e o slot é uma instância paralela."}
---

## O plano antes da aplicação

No App Service você não cria uma máquina nem instala um servidor web. Cria um **App Service Plan**, que representa o conjunto de recursos computacionais onde uma ou mais aplicações vão rodar. O plano define a região, o sistema operacional (Linux ou Windows), o SKU e o número de instâncias.

Essa é a decisão de custo mais importante. Um plano `B1` tem uma instância pequena e cobra por hora, independentemente de quantas aplicações estão dentro. Colocar cinco APIs pequenas no mesmo plano pode sair bem mais barato do que cinco planos separados — desde que elas não disputem CPU.

Os SKUs sobem em capacidade e recursos: **Basic** para cargas leves, **Standard** para produção com slots e autoscale, **Premium** para mais memória e desempenho, **Isolated** para rede dedicada. Slots de implantação, autoscale e backup exigem Standard ou superior.

```bash
az appservice plan create \
  --name plano-loja \
  --resource-group rg-loja \
  --sku B1 \
  --is-linux

az webapp create \
  --name loja-api-2026 \
  --resource-group rg-loja \
  --plan plano-loja \
  --runtime "DOTNETCORE:8.0"
```

Confira os runtimes disponíveis com `az webapp list-runtimes --os-type linux` antes de fixar a versão. O nome da aplicação vira o subdomínio `loja-api-2026.azurewebsites.net` e precisa ser único.

## Publicando a aplicação

O deploy mais simples é o zip. Gere os artefatos, compacte e envie:

```bash
dotnet publish -c Release -o ./publish
cd publish && zip -r ../app.zip . && cd ..

az webapp deploy \
  --resource-group rg-loja \
  --name loja-api-2026 \
  --src-path app.zip \
  --type zip
```

Para um primeiro teste, `az webapp up` faz criação e deploy em um comando. Em equipe, o caminho maduro é um pipeline: GitHub Actions, Azure DevOps ou qualquer CI que gere o artefato e chame o endpoint de deploy. O importante é que o build aconteça fora do App Service, para o deploy ser rápido e reproduzível.

O **slot de implantação** é uma instância paralela com o mesmo plano e configuração, mas com endereço próprio. Você publica no slot `staging`, testa, e troca com produção:

```bash
az webapp deployment slot create \
  --name loja-api-2026 --resource-group rg-loja --slot staging

az webapp deployment slot swap \
  --name loja-api-2026 --resource-group rg-loja \
  --slot staging --target-slot production
```

A troca é praticamente instantânea porque o Azure aquece o slot antes de virar a chave. Se algo der errado, basta trocar de volta.

## Configuração e segredos

Aplicações sérias não guardam configuração no código. No App Service, **App settings** viram variáveis de ambiente. Em .NET, dois underscores representam nível de configuração:

```bash
az webapp config appsettings set \
  --name loja-api-2026 \
  --resource-group rg-loja \
  --settings \
    "ASPNETCORE_ENVIRONMENT=Production" \
    "ConnectionStrings__Padrao=Server=tcp:..."
```

Aqui `ConnectionStrings__Padrao` chega como `ConnectionStrings:Padrao` para o `IConfiguration`. O mesmo vale para `Logging__LogLevel__Default`.

Segredo em App setting é melhor que segredo no repositório, mas ainda fica legível para quem tem permissão no recurso. O padrão mais seguro é referenciar o **Key Vault** com identidade gerenciada:

```bash
az webapp config appsettings set \
  --name loja-api-2026 --resource-group rg-loja \
  --settings "ConnectionStrings__Padrao=@Microsoft.KeyVault(SecretUri=https://kv-loja.vault.azure.net/secrets/sql)"
```

Para isso, a aplicação precisa de uma identidade gerenciada com permissão de leitura no cofre. Vale também marcar configurações como **slot settings** quando não devem viajar na troca — por exemplo, o ambiente de cada slot.

## Logs e diagnóstico

Sem log, todo incidente vira adivinhação. Ative o registro de aplicação e acompanhe em tempo real:

```bash
az webapp log config \
  --name loja-api-2026 --resource-group rg-loja \
  --application-logging filesystem --level information

az webapp log tail \
  --name loja-api-2026 --resource-group rg-loja
```

O portal oferece o **Log stream** e o **Kudu**, com console de arquivos e diagnósticos. Para produção, porém, o lugar certo é o **Application Insights**: ele coleta requisições, dependências, exceções e tempos, correlaciona uma chamada de ponta a ponta e alerta quando a taxa de erro sobe.

Configure também o **health check** com um endpoint que responda rápido e verifique dependências essenciais. Se uma instância ficar doente, o App Service a retira de rotação. E habilite **Always On** em planos pagos: sem isso, a aplicação descarrega depois de alguns minutos ociosos e a primeira requisição paga o custo do cold start.

## Escala e custo

Existem duas direções de escala. **Escalar para cima** troca o SKU por um maior: mais CPU, memória e recursos. **Escalar para fora** adiciona instâncias ao plano.

```bash
# para cima: B1 -> S1
az appservice plan update \
  --name plano-loja --resource-group rg-loja --sku S1

# para fora: três instâncias
az appservice plan update \
  --name plano-loja --resource-group rg-loja --number-of-workers 3
```

Autoscale reage a métricas como CPU, memória ou tamanho da fila. Configure mínimo, máximo e regras com folga: subir cedo demais custa, subir tarde demais derruba a experiência. Aplicações sem estado escalam bem; sessão em memória e cache local quebram quando há mais de uma instância, então use cache distribuído e sessão fora do processo.

Por fim, lembre que o plano cobra pelas instâncias ligadas, não pelo tráfego. Ambientes de desenvolvimento devem ser desligados ou reduzidos fora do horário de uso, e o Cost Management deve ter orçamento com alerta. O App Service remove a administração do servidor, mas não remove a responsabilidade sobre o que está rodando e quanto custa.
