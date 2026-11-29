---
id: "flutter-intro"
category: "mobile"
course: "flutter"
emoji: "🦋"
title: "Flutter: primeiros passos"
summary: "O que é o Flutter, como preparar o ambiente, criar um projeto e ver as mudanças com hot reload."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Explicar o modelo de renderização e a linguagem do Flutter"
  - "Verificar o ambiente com flutter doctor e criar um projeto"
  - "Executar o app e usar hot reload durante o desenvolvimento"
takeaways:
  - "Flutter desenha a interface com o próprio motor, em vez de usar widgets nativos"
  - "flutter create gera um projeto completo com pubspec.yaml e lib/main.dart"
  - "Hot reload aplica mudanças de código em menos de um segundo, preservando o estado"
sources:
  - "docs.flutter.dev — BSD-3-Clause (texto autoral)"
  - "dart.dev — BSD-3-Clause (linguagem Dart)"
exercise: {"type":"quiz","question":"Qual tecla no terminal aplica um hot reload enquanto o app está rodando?","hint":"É uma letra minúscula, diferente do hot restart.","choices":["r","R","h"],"answer":"r","explanation":"r faz hot reload preservando o estado; R faz hot restart, que reinicia o app e perde o estado."}
---

## O que é o Flutter

Flutter é um kit de interface criado pelo Google para construir aplicativos para Android, iOS, web, desktop e até embarcados a partir de uma única base de código. A linguagem é o **Dart**, compilada para código nativo nas plataformas móveis e para JavaScript ou WebAssembly na web.

A diferença central em relação a abordagens que embrulham componentes nativos: o Flutter traz o próprio motor de renderização e desenha cada pixel. Um botão não é um botão do sistema, é um desenho feito pelo Flutter seguindo as especificações visuais. Isso garante que a interface fique igual em aparelhos diferentes e permite animações fluidas a 60 ou 120 quadros por segundo.

A contrapartida é o tamanho do aplicativo, um pouco maior que o de apps totalmente nativos, e a necessidade de recriar comportamentos específicos de cada plataforma quando o padrão do sistema importa muito.

## Preparando o ambiente

Instale o SDK do Flutter, que já inclui o Dart, e confira as dependências:

```bash
flutter --version
flutter doctor
```

O `flutter doctor` faz um diagnóstico: SDK instalado, Android Studio e licenças, Xcode no macOS, extensões do editor, dispositivos conectados. Ele lista cada item com um símbolo e indica o comando de correção. Não é preciso ter tudo verde para começar — para rodar no navegador, por exemplo, só o essencial do Flutter basta.

No VS Code ou Android Studio, instale a extensão oficial do Flutter. Ela adiciona autocomplete, execução com depuração e atalhos para hot reload.

## Criando o projeto

```bash
flutter create meu_app
cd meu_app
flutter run
```

O `create` gera a estrutura completa: `lib/` com o código Dart, `test/` com um teste de exemplo, `pubspec.yaml` com nome, versão e dependências, além das pastas de cada plataforma (`android/`, `ios/`, `web/`). O nome do projeto deve usar letras minúsculas, números e sublinhado.

`flutter run` compila e instala no dispositivo escolhido. Sem dispositivo físico, use um emulador ou rode no navegador:

```bash
flutter devices
flutter run -d chrome
```

O `devices` lista o que está disponível e o `-d` escolhe o alvo.

## main, runApp e a árvore de widgets

Todo app Flutter começa em uma função `main` que chama `runApp` com um widget. O arquivo `lib/main.dart` gerado é um ponto de partida; troque o conteúdo por algo mínimo:

```dart
import 'package:flutter/material.dart';

void main() {
  runApp(const MeuApp());
}

class MeuApp extends StatelessWidget {
  const MeuApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: const Text('Meu app')),
        body: const Center(child: Text('Olá, Flutter!')),
      ),
    );
  }
}
```

`MaterialApp` configura o tema, a navegação e o suporte ao Material Design. `Scaffold` monta a estrutura visual básica: barra superior, corpo e áreas para botões flutuantes. `Center` centraliza o filho, e `Text` exibe a string. Tudo é widget, inclusive o espaçamento e o alinhamento.

## Hot reload

Com o app rodando, salve o arquivo e o terminal aplica a mudança em menos de um segundo, mantendo o estado da tela — um formulário preenchido continua preenchido. É o ciclo mais produtivo do Flutter: ajuste, salve, veja.

Algumas mudanças não podem ser aplicadas incrementalmente, como alterar variáveis globais ou a assinatura de um método de inicialização. Nesses casos, use hot restart, que reinicia o app e perde o estado: `R` no terminal, ou o botão de restart no editor.

Se o app travar ou a interface ficar estranha depois de muitas alterações, um hot restart limpa o terreno antes de investigar. E se o erro aparecer em vermelho na tela, leia a primeira linha da mensagem: quase sempre ela aponta o widget e a linha do código.
