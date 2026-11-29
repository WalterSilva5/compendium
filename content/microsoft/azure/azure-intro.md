---
id: "azure-intro"
category: "microsoft"
course: "azure"
emoji: "☁️"
title: "Microsoft Azure: panorama"
summary: "Regiões, grupos de recursos, serviços essenciais e o modelo mental de custos da nuvem da Microsoft."
level: "iniciante"
minutes: 11
order: 1
symbol: ""
objectives:
  - "Explicar a hierarquia de assinatura, grupo de recursos e recurso"
  - "Reconhecer os serviços principais e para que servem"
  - "Identificar os fatores que mais pesam na fatura"
takeaways:
  - "Um recurso pertence a um único grupo, e apagar o grupo apaga tudo"
  - "Região define latência, preço e disponibilidade de serviços"
  - "Máquina parada ainda cobra; é preciso desalocar"
sources:
  - "learn.microsoft.com/azure — referência; material autoral, sem cópia"
  - "learn.microsoft.com/azure/cloud-adoption-framework — referência; material autoral, sem cópia"
exercise: {"type":"quiz","question":"O que acontece ao excluir um grupo de recursos que contém máquinas e bancos?","hint":"O grupo é o contêiner de ciclo de vida dos recursos.","choices":["Todos os recursos do grupo são excluídos","Os recursos são movidos para outro grupo","Apenas o agrupamento lógico é removido"],"answer":"Todos os recursos do grupo são excluídos","explanation":"O grupo de recursos é um contêiner de ciclo de vida. Ao excluí-lo, o Azure remove todos os recursos que pertencem a ele, então a operação exige confirmação explícita."}
---

## A hierarquia do Azure

O Azure organiza tudo em uma árvore. No topo, **grupos de gerenciamento** agrupam assinaturas para aplicar políticas e permissões em escala. Abaixo vêm as **assinaturas**, que são a fronteira de cobrança e de acesso. Dentro de cada assinatura ficam os **grupos de recursos**, e dentro deles os **recursos**: máquinas virtuais, bancos, redes, contas de armazenamento.

O grupo de recursos é um contêiner de ciclo de vida. Um recurso pertence a exatamente um grupo, embora possa estar em uma região diferente dos demais. Excluir o grupo exclui todos os recursos dentro dele — é uma operação conveniente para laboratório e perigosa em produção, motivo pelo qual existe bloqueio de exclusão.

Tudo passa pelo **Azure Resource Manager**, o plano de controle que valida, autoriza e registra operações. Você pode criar recursos pelo portal, pela linha de comando, por SDK ou por modelos declarativos como Bicep e Terraform. O resultado é o mesmo; muda a reprodutibilidade.

## Regiões e zonas

Uma **região** é um conjunto de datacenters em uma localização geográfica, como Brazil South ou East US. Escolher a região certa envolve três fatores: latência até os usuários, disponibilidade do serviço desejado e preço — nem todo serviço existe em toda região.

Dentro de uma região, algumas oferecem **zonas de disponibilidade**: datacenters fisicamente separados, com energia e rede independentes. Distribuir instâncias entre zonas protege contra a falha de um prédio inteiro. Para recuperação de desastre entre regiões, existe o conceito de **par de regiões**, com replicação e ordem de recuperação coordenadas.

Para dados regulados, a **geografia** importa: dados de clientes brasileiros podem precisar permanecer no Brasil. Residência de dados é requisito legal, não detalhe técnico.

## Serviços principais

Não é preciso decorar o catálogo inteiro; basta reconhecer as famílias.

**Computação:** máquinas virtuais para controle total do sistema operacional; App Service para aplicações web gerenciadas; Azure Functions para código sob demanda; AKS para contêineres em Kubernetes.

**Armazenamento:** Blob para objetos e data lakes; Files para compartilhamentos SMB; Queue para mensagens; Table para chave-valor. Cada conta tem redundância local, por zona ou geográfica.

**Dados:** Azure SQL para bancos relacionais gerenciados; Cosmos DB para documentos distribuídos; Synapse e Fabric para análise; Database for PostgreSQL e MySQL para os equivalentes abertos.

**Rede e segurança:** Virtual Network para isolar sub-redes; Application Gateway e Load Balancer para distribuir tráfego; Microsoft Entra ID para identidade; Key Vault para segredos; Azure Policy para conformidade.

**Operação:** Azure Monitor para métricas, logs e alertas; Application Insights para telemetria de aplicação; Cost Management para acompanhar gastos.

```bash
az group create --name rg-estudo --location brazilsouth
az storage account create \
  --name stestudo2026 \
  --resource-group rg-estudo \
  --location brazilsouth \
  --sku Standard_LRS
```

O nome da conta de armazenamento é global: precisa ser único no mundo, com 3 a 24 caracteres minúsculos e sem hífen.

## Governança desde o começo

Três ferramentas resolvem boa parte da bagunça que aparece com o tempo. **Tags** são pares chave-valor para atribuir custo e dono: `ambiente=dev`, `centro-de-custo=financeiro`, `dono=time-x`. Sem tags, ratear a fatura vira arqueologia.

**RBAC** controla quem pode fazer o quê em qual escopo. Um usuário pode ser leitor na assinatura e contribuidor apenas no grupo de desenvolvimento. Aplique o menor privilégio e prefira grupos a usuários individuais.

**Azure Policy** impõe regras: permitir apenas regiões aprovadas, exigir tags, bloquear acesso público a contas de armazenamento. Política é preventiva; bloqueios de recurso (`CanNotDelete`) são a última linha de defesa contra exclusões acidentais.

## Como o custo funciona

A nuvem troca investimento inicial por consumo. Você paga por hora de máquina, por gigabyte armazenado, por operação e por tráfego de saída. Três armadilhas aparecem em quase toda primeira fatura.

A primeira: **máquina desligada de dentro do sistema operacional continua sendo cobrada**. O recurso segue reservado. O caminho certo é desalocar, com `az vm deallocate`, que libera o hardware — os discos continuam existindo e sendo cobrados.

A segunda: **saída de dados custa**. Transferir dados entre regiões ou para a internet gera cobrança; entrada geralmente é gratuita. Arquiteturas que conversam entre regiões sem necessidade pagam caro por isso.

A terceira: **serviços gerenciados têm camadas**. Um Azure SQL no nível serverless pode pausar e custar pouco; no nível provisionado, cobra mesmo ocioso. Escolher a camada errada para o volume real é mais comum do que escolher a região errada.

Para controlar, use **Azure Cost Management**, crie **orçamentos** com alerta, ative o **Advisor** e revise semanalmente os recursos sem uso. Descontos existem: instâncias reservadas para cargas estáveis, savings plans para flexibilidade e spot para trabalho tolerante a interrupção. Nenhum deles ajuda se você não sabe o que está rodando.
