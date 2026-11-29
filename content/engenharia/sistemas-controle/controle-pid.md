---
id: "controle-pid"
category: "engenharia"
course: "sistemas-controle"
emoji: "🎛️"
title: "Controle PID"
summary: "Como os termos proporcional, integral e derivativo agem, e como ajustá-los sem desestabilizar a malha."
level: "intermediário"
minutes: 11
order: 2
symbol: ""
objectives:
  - "Explicar o efeito de cada termo do PID"
  - "Aplicar um método simples de sintonia"
  - "Reconhecer windup, ruído e limites de estabilidade"
takeaways:
  - "P responde ao erro presente, I ao acumulado, D à tendência de mudança"
  - "O integrador zera o erro em regime, mas pode provocar sobressinal"
  - "Sintonia é compromisso entre velocidade, sobressinal e robustez"
sources:
  - "MIT OpenCourseWare — CC BY-NC-SA 4.0"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual termo do PID é responsável por eliminar o erro em regime permanente?","hint":"Ele acumula o erro ao longo do tempo.","choices":["Proporcional","Integral","Derivativo"],"answer":"Integral","explanation":"O termo integral soma o erro continuamente; enquanto houver erro, a ação cresce até que a saída alcance a referência e o erro caia a zero."}
---

## A ideia central

O controlador PID é a resposta mais usada da engenharia de controle, e por um motivo simples: ele funciona bem em uma enorme variedade de processos sem exigir um modelo detalhado. A saída é a soma de três parcelas calculadas sobre o erro `e(t) = referência - medida`:

```text
u(t) = Kp·e(t) + Ki·∫e(τ)dτ + Kd·de(t)/dt
```

Na forma paralela, cada ganho age de maneira independente. Em muitas implementações industriais aparece a forma padrão, em que o ganho proporcional multiplica a soma e os tempos integral e derivativo entram como Ti e Td. As duas formas são equivalentes; o importante é saber qual convenção o equipamento usa antes de copiar números de um manual.

## Proporcional: resposta imediata

O termo P aplica uma ação proporcional ao erro atual. Se o erro dobra, a ação dobra. Ele reduz o tempo de subida e torna o sistema mais rápido, mas sozinho costuma deixar um erro residual: para manter uma saída acima de zero, é preciso haver erro que gere ação.

Aumentar Kp encurta a resposta e diminui o erro, até o ponto em que o sobressinal cresce e a malha começa a oscilar. Em sistemas com atraso, ganho alto é especialmente perigoso, porque a correção chega tarde e o controlador continua empurrando na mesma direção.

## Integral: memória do erro

O termo I acumula o erro no tempo. Sua contribuição cresce enquanto existir desvio, o que garante que, em regime, o erro tenda a zero: se a saída fica abaixo da referência, o integrador continua somando até corrigir. É o termo que compensa atrito, vazamentos e folgas do atuador.

O efeito colateral é a perda de velocidade de reação e o aumento do sobressinal, porque o integrador guarda energia mesmo depois que o erro muda de sinal. Outro problema clássico é o **windup**: quando o atuador satura, o erro continua sendo somado, o integrador cresce sem limite e, ao sair da saturação, o sistema demora a voltar. A solução é limitar o acumulador ou congelá-lo durante a saturação.

## Derivativo: antecipação

O termo D olha para a taxa de variação do erro. Se a saída está se aproximando rápido da referência, ele freia a ação; se está se afastando, ele reforça. Na prática, funciona como amortecimento e reduz o sobressinal, permitindo ganhos proporcional e integral mais altos.

O problema é o ruído: derivar um sinal ruidoso amplifica as variações de alta frequência. Por isso quase todo PID real aplica um filtro passa-baixa no termo derivativo e, de preferência, calcula a derivada sobre a medição, não sobre o erro, para evitar um pico brusco quando a referência muda de patamar.

## Sintonia e estabilidade

Sintonizar é escolher Kp, Ki e Kd para atender ao compromisso entre velocidade, sobressinal e robustez. Existem métodos sistemáticos, como Ziegler-Nichols, que mede a curva de reação do processo ou leva a malha ao limite de oscilação para extrair ganho e período críticos. Também há sintonia por relay, por modelo e por otimização.

```python
erro = setpoint - medida
integral += erro * dt          # com limite anti-windup
derivada = (erro - erro_anterior) / dt
saida = kp * erro + ki * integral + kd * derivada
erro_anterior = erro
```

O código acima é a versão discreta, que é o que roda em um CLP ou microcontrolador. O intervalo `dt` precisa ser constante e coerente com a dinâmica: amostrar rápido demais amplifica ruído, devagar demais perde informação. A ordem prática costuma ser começar só com P, adicionar I para zerar o erro e, se houver sobressinal, acrescentar D.

Um PID, porém, não torna qualquer planta estável. Atrasos de transporte, ressonâncias e saturação do atuador impõem limites. As margens de ganho e de fase, lidas no diagrama de Bode, indicam quanto o sistema tolera antes de oscilar. Regras de bolso ajudam no início, mas a validação precisa ser feita com o modelo ou com ensaios seguros.

Vale desconfiar de sintonia perfeita em bancada: a planta real envelhece, a carga muda e o sensor deriva. Um controlador um pouco mais lento e com boa margem costuma durar mais que um ajuste agressivo que só funciona nas condições do teste.
