---
id: "ansible-vars"
category: "devops"
course: "ansible"
emoji: "🗂️"
title: "Variáveis, inventário e segredos"
summary: "Precedência de variáveis, group_vars/host_vars e Vault para não commitar senha."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Organizar variáveis por grupo e host"
  - "Entender a precedência (específico vence genérico)"
  - "Criptografar segredos com Ansible Vault"
takeaways:
  - "group_vars/host_vars espelham o inventário em arquivos"
  - "Quanto mais específico, maior a precedência"
  - "Segredo em texto claro no repo é incidente"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Onde colocar a senha do banco de produção no Ansible?","hint":"Nem no playbook, nem em texto claro.","choices":["Direto no playbook","Em arquivo criptografado com Vault, referenciado por variável","No inventário em texto claro"],"answer":"Em arquivo criptografado com Vault, referenciado por variável","explanation":"O Vault criptografa valores sensíveis; o playbook usa a variável normalmente e a senha só existe em claro na memória durante a execução."}
---

## Um valor, muitos lugares

Portas, domínios e versões mudam por ambiente. Espalhar no playbook vira caos; o Ansible organiza em camadas que espelham o inventário:

```
group_vars/
  web.yml        # vale para o grupo [web]
  db.yml         # vale para o grupo [db]
host_vars/
  db1.yml        # só para o host db1
```

A regra de precedência: **o mais específico vence**. Padrão no role, sobrescrito por grupo, sobrescrito por host, sobrescrito por `-e` na linha de comando (o rei da precedência, ideal para testes pontuais).

## Segredos com Vault

```bash
ansible-vault create group_vars/db/vault.yml
ansible-vault edit group_vars/db/vault.yml
ansible-playbook -i inventario site.yml --ask-vault-pass
```

Arquivos Vault ficam criptografados no repo — legíveis só com a senha. O playbook referencia `{{ db_senha }}` normalmente. Guarde a senha do Vault fora do repo (gerenciador de segredos, variável de ambiente em CI) e **nunca** commite arquivo `--ask-vault-pass` contornado com senha em texto.

> Fim do curso. Para executar playbooks a cada commit, veja Jenkins; para o que roda dentro das máquinas, systemd e Docker.
