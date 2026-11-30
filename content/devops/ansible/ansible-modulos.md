---
id: "ansible-modulos"
category: "devops"
course: "ansible"
emoji: "🧰"
title: "Módulos do dia a dia"
summary: "Copiar arquivos com template, gerenciar pacotes e serviços sem reinventar a roda."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Usar apt, service, copy e template"
  - "Renderizar configuração com variáveis Jinja2"
  - "Reiniciar serviços só quando algo mudar (handlers)"
takeaways:
  - "Módulo certo > shell genérico: idempotência de graça"
  - "template + variáveis = um playbook, N ambientes"
  - "notify + handlers evitam restarts desnecessários"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Por que preferir o módulo copy ao invés de um echo via shell?","hint":"Pense no que acontece na segunda execução.","choices":["É mais rápido","O módulo é idempotente; o echo reescreve e sempre marca mudança","O shell não funciona no Ansible"],"answer":"O módulo é idempotente; o echo reescreve e sempre marca mudança","explanation":"Módulos verificam o estado antes de agir e reportam ok quando nada mudou; shell sempre executa — e um playbook que sempre 'muda' não é confiável para detectar deriva."}
---

## Módulos em vez de shell

Cada módulo encapsula uma tarefa com verificação de estado. Os que cobrem 80% da operação:

```yaml
- name: Garantir nginx instalado e rodando
  apt:
    name: nginx
    state: present
    update_cache: true
- name: Garantir serviço ativo no boot
  service:
    name: nginx
    state: started
    enabled: true
```

Prefira sempre o módulo específico ao `shell`/`command` genérico: só ele sabe dizer "já está assim" sem fingir mudança.

## Templates com variáveis

Arquivos de configuração variam por ambiente (porta, domínio, senha). Em vez de um arquivo por ambiente, um **template** Jinja2:

```jinja
server {
    listen {{ http_port }};
    server_name {{ dominio }};
}
```

```yaml
- name: Publicar configuração do site
  template:
    src: site.conf.j2
    dest: /etc/nginx/sites-enabled/site.conf
  notify: Recarregar nginx
```

## Handlers: restart só quando precisa

```yaml
handlers:
  - name: Recarregar nginx
    service:
      name: nginx
      state: reloaded
```

O `notify` agenda o handler, que roda **uma vez no fim** — e só se algo realmente mudou. Configuração idêntica, zero restarts. É assim que deploys de config ficam seguros e silenciosos.

> Próximo passo: variáveis, inventário organizado e segredos.
