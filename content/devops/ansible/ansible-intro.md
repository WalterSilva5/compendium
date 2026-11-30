---
id: "ansible-intro"
category: "devops"
course: "ansible"
emoji: "🔧"
title: "Ansible: SSH com propósito"
summary: "Automação sem agente, inventário e o primeiro playbook idempotente."
level: "iniciante"
minutes: 12
order: 1
symbol: ""
objectives:
  - "Explicar a arquitetura sem agente do Ansible"
  - "Montar um inventário funcional"
  - "Executar comandos ad-hoc e o primeiro playbook"
takeaways:
  - "Só SSH e Python no destino: nada para instalar e manter"
  - "Inventário lista quem; playbook diz o quê"
  - "Idempotência: rodar duas vezes dá no mesmo"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que torna o Ansible diferente de Chef/Puppet nesse quesito?","hint":"Pense no que precisa existir no servidor gerenciado.","choices":["Usa YAML","Não precisa de agente instalado no destino","É mais rápido"],"answer":"Não precisa de agente instalado no destino","explanation":"O Ansible opera por SSH com Python já presente nos servidores — sem agente para instalar, atualizar e monitorar. Menos peça móvel, menos superfície de falha."}
---

## Automação sem agente

A maioria das ferramentas de configuração exige um **agente** rodando em cada servidor — mais um software para instalar, atualizar e vigiar. O Ansible abriu mão disso: ele se conecta por **SSH**, executa tarefas com o Python do destino e vai embora. O custo é não ter estado contínuo; o ganho é simplicidade radical.

## Inventário: quem entra no jogo

```ini
[web]
web1.exemplo.com
web2.exemplo.com

[db]
db1.exemplo.com ansible_user=admin
```

O inventário agrupa hosts com nomes e variáveis. Teste a conectividade antes de tudo:

```bash
ansible web -m ping
ansible web -a "uptime"
```

O `-m` escolhe o módulo; o `-a` passa argumentos. Comandos ad-hoc resolvem o "preciso rodar isso em 20 máquinas, agora".

## Primeiro playbook

```yaml
- name: Garantir nginx instalado
  hosts: web
  become: true
  tasks:
    - name: Instalar nginx
      apt:
        name: nginx
        state: present
```

`become: true` eleva para root. E o ponto central: rodar de novo **não duplica nada** — se o nginx já está instalado, o módulo `apt` reporta "ok" sem mudar nada. Essa **idempotência** é o que separa automação de script perigoso.

> Próximo passo: módulos essenciais do dia a dia.
