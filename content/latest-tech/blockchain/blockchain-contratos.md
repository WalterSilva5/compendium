---
id: "blockchain-contratos"
category: "latest-tech"
course: "blockchain"
emoji: "📜"
title: "Consenso e contratos inteligentes"
summary: "Como prova de trabalho e prova de participação funcionam, o que são contratos inteligentes e por que gas e riscos importam."
level: "intermediário"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Comparar prova de trabalho e prova de participação"
  - "Explicar o que um contrato inteligente executa e onde ele guarda estado"
  - "Relacionar gas, falha de execução e riscos de segurança"
takeaways:
  - "Consenso troca custo computacional ou econômico por segurança"
  - "Contrato inteligente é código determinístico executado pela rede"
  - "Transação pode reverter por falta de gas e ainda cobrar a taxa"
sources:
  - "ethereum.org — CC BY 4.0 (referência, texto autoral)"
  - "soliditylang.org (referência) — material autoral"
exercise: {"type":"quiz","question":"Por que uma transação em Ethereum pode reverter mesmo com saldo suficiente para o valor enviado?","hint":"Existe um orçamento separado para a computação executada.","choices":["Porque o gas fornecido pode acabar antes do fim da execução.","Porque o hash do bloco anterior foi recalculado.","Porque o nó estava sem conexão com a internet."],"answer":"Porque o gas fornecido pode acabar antes do fim da execução.","explanation":"O limite de gas é um orçamento de computação. Se acabar, a execução reverte, mas a taxa consumida não é devolvida."}
---

## Dois caminhos para o consenso

Redes blockchain precisam decidir quem propõe o próximo bloco e como os demais validam. A **prova de trabalho (PoW)** exige que o proponente resolva um desafio computacional: encontrar um valor que produza um hash abaixo de um alvo. É fácil verificar e caro produzir. A segurança vem do custo de refazer o trabalho; a desvantagem é o consumo de energia e a finalidade probabilística.

A **prova de participação (PoS)** substitui o poder computacional por capital em stake. Validadores são escolhidos para propor blocos, e quem tenta trapacear pode perder parte do valor apostado (slashing). O custo de ataque vira econômico, não energético. A finalidade tende a ser mais explícita: checkpoints confirmados dificilmente são revertidos sem punição.

Nenhum mecanismo é "grátis". PoW concentra poder em quem tem equipamento e energia barata; PoS concentra em quem tem capital. A descentralização real depende de distribuição, regras de entrada e governança, não só do algoritmo.

## Contratos inteligentes

Um contrato inteligente é código executado pela rede, com estado próprio. Ele pode guardar saldo, registrar propriedade, aplicar regras de um empréstimo ou criar um token. Na Ethereum, o código é compilado para bytecode da EVM e executado por todos os nós que validam a transação.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Cofre {
    address public dono;
    uint256 public saldo;

    constructor() {
        dono = msg.sender;
    }

    function depositar() external payable {
        saldo += msg.value;
    }

    function sacar(uint256 valor) external {
        require(msg.sender == dono, "apenas o dono");
        require(valor <= saldo, "saldo insuficiente");
        saldo -= valor;
        payable(dono).transfer(valor);
    }
}
```

O contrato executa exatamente o que está escrito. Não existe "atendente" para corrigir uma exceção, e a transação é atômica: se uma verificação falha, tudo é desfeito. Isso dá previsibilidade, mas também significa que um bug pode ser explorado por qualquer pessoa que saiba chamá-lo.

## Gas: pagar por computação

Cada operação na EVM consome **gas**: somar custa pouco, gravar no estado custa muito. O usuário define um limite de gas e um preço por unidade. Se o limite acabar, a transação reverte, mas a taxa já consumida é cobrada — o trabalho de validação foi feito.

Desde a atualização EIP-1559, a taxa tem uma base que é queimada e uma gorjeta para o validador. Em períodos de congestionamento, a base sobe e transações simples ficam caras. Por isso, contratos devem evitar loops longos e armazenamento desnecessário; cada escrita de estado é dinheiro real.

Taxas também moldam o design. Uma operação que parece elegante no papel pode ser inviável se gravar muitos campos. Em redes alternativas, o custo é menor, mas segurança e descentralização precisam ser avaliadas separadamente do preço.

## Riscos que o código não perdoa

Os ataques mais famosos exploram interações, não senhas. **Reentrância**: um contrato chama outro antes de atualizar o próprio estado, e o chamado reentra na função original. A defesa clássica é atualizar o saldo antes de transferir e usar um mutex.

**Oráculos** trazem dados externos (preço, taxa de câmbio). Se o oráculo pode ser manipulado, o contrato toma decisões erradas com dados aparentemente válidos. **Aprovações** ilimitadas de tokens permitem que um contrato malicioso drene a carteira; revise e revogue permissões antigas.

Há ainda riscos fora do código: chaves privadas vazadas, phishing, pontes entre redes e contratos atualizáveis cujo administrador pode trocar a lógica. Auditoria ajuda, mas não garante ausência de bugs. Comece com pouco valor, limite a exposição e trate cada contrato como dinheiro em produção.
