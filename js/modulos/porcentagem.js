// Módulo de estudo: Porcentagem.
// Cada tópico tem: id, nome, teoria (HTML) e gerar() -> exercício.
// Exercício: { enun (HTML), resp (número), unid ('%' | 'R$' | texto), dica, passos[], grade, gradeFinal? }
// grade: { azul, laranja, grande, legenda } desenha a grade de 100 quadradinhos.
{
  const { U } = window.Plataforma;
  const { rand, pick, arred, num, reais, pct } = U;
  const mdc = (a, b) => (b ? mdc(b, a % b) : a);
  const multiplo = (p, lo, hi) => {
    const m = 100 / mdc(p, 100);
    const a = Math.ceil(lo / m), b = Math.floor(hi / m);
    return m * (a <= b ? rand(a, b) : rand(1, 5));
  };
  const S = x => `<strong>${x}</strong>`;
  const dec = p => num(p / 100, 4);
  const itens = [['um tênis', 'o tênis'], ['uma mochila', 'a mochila'], ['um fone de ouvido', 'o fone'], ['uma bicicleta', 'a bicicleta'], ['um livro', 'o livro'], ['uma jaqueta', 'a jaqueta'], ['uma cadeira', 'a cadeira']];

  const topicos = [
    {
      id: 'de', nome: 'Porcentagem de um número',
      teoria: `<h2>Porcentagem de um número</h2>
        <p>"Por cento" quer dizer "a cada 100". Então 15% é 15 partes de 100, ou seja, 15 ÷ 100 = 0,15. Para achar a porcentagem de um valor, transforme a porcentagem em decimal e multiplique.</p>
        <div class="formula">p% de V = (p ÷ 100) × V</div>
        <p class="ex">Exemplo: 15% de 240 → 0,15 × 240 = <b>36</b></p>
        <p>Atalhos que ajudam a fazer de cabeça:</p>`,
      atalhos: true,
      gerar() {
        const p = pick([2, 5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80, 90, 120, 150]);
        const t = pick(['puro', 'puro', 'alunos', 'dinheiro', 'gb']);
        let b, enun, unid = '';
        if (t === 'alunos' && p <= 100) {
          b = multiplo(p, 20, 900);
          enun = `Uma escola tem ${S(num(b))} alunos e ${S(p + '%')} deles praticam algum esporte. Quantos alunos praticam esporte?`;
        } else if (t === 'dinheiro' && p <= 50) {
          b = rand(20, 120) * 50;
          enun = `Você recebe ${S(reais(b))} por mês e guarda ${S(p + '%')} desse valor. Quanto você guarda por mês?`; unid = 'R$';
        } else if (t === 'gb' && p <= 100) {
          b = pick([32, 64, 128, 256, 512]);
          enun = `Um celular tem ${S(b + ' GB')} de memória e ${S(p + '%')} estão ocupados. Quantos GB estão ocupados?`; unid = 'GB';
        } else {
          b = rand(2, 100) * 20;
          enun = `Quanto é ${S(p + '%')} de ${S(num(b))}?`;
        }
        const r = arred(p * b / 100);
        return {
          enun, resp: r, unid,
          dica: `Transforme ${p}% em decimal (${p} ÷ 100 = ${dec(p)}) e multiplique por ${num(b)}.`,
          passos: [`${p}% = ${p} ÷ 100 = <code>${dec(p)}</code>`, `<code>${dec(p)} × ${num(b)} = ${num(r)}</code>`],
          grade: { azul: p, grande: pct(p), legenda: p > 100 ? `mais que o todo: ${p} partes a cada 100` : `${p} de cada 100 partes` }
        };
      }
    },
    {
      id: 'quanto', nome: 'Quantos por cento?',
      teoria: `<h2>Quantos por cento é uma parte do todo?</h2>
        <p>Divida a parte pelo todo. O resultado é um decimal; multiplique por 100 para ler em porcentagem.</p>
        <div class="formula">p% = (parte ÷ todo) × 100</div>
        <p class="ex">Exemplo: 18 acertos em 24 questões → 18 ÷ 24 = 0,75 → 0,75 × 100 = <b>75%</b></p>
        <p>Cuidado com a ordem: o todo (a referência) vai sempre embaixo, na divisão.</p>`,
      gerar() {
        const p = pick([5, 10, 12, 15, 20, 24, 25, 30, 35, 40, 45, 50, 60, 64, 70, 75, 80, 85, 90, 95]);
        const t = pick(['puro', 'prova', 'jogos', 'salario']);
        let b, a, enun;
        if (t === 'prova') {
          b = multiplo(p, 10, 80); a = p * b / 100;
          enun = `Numa prova de ${S(b)} questões, Lia acertou ${S(a)}. Qual foi a porcentagem de acertos?`;
        } else if (t === 'jogos') {
          b = multiplo(p, 10, 60); a = p * b / 100;
          enun = `Um time jogou ${S(b)} partidas no campeonato e venceu ${S(a)}. Em quantos por cento das partidas ele venceu?`;
        } else if (t === 'salario' && p <= 50) {
          b = rand(15, 80) * 100; a = p * b / 100;
          enun = `De um salário de ${S(reais(b))}, ${S(reais(a))} vão para o aluguel. Que porcentagem do salário é o aluguel?`;
        } else {
          b = multiplo(p, 20, 600); a = p * b / 100;
          enun = `${S(num(a))} é quantos por cento de ${S(num(b))}?`;
        }
        return {
          enun, resp: p, unid: '%',
          dica: `Divida a parte (${num(a)}) pelo todo (${num(b)}) e multiplique por 100.`,
          passos: [`<code>${num(a)} ÷ ${num(b)} = ${num(a / b, 4)}</code>`, `<code>${num(a / b, 4)} × 100 = ${p}%</code>`],
          grade: { azul: 0, grande: '?%', legenda: 'Descubra quantos quadradinhos de 100' },
          gradeFinal: { azul: p, grande: pct(p), legenda: `${num(a)} de ${num(b)} = ${p} de cada 100` }
        };
      }
    },
    {
      id: 'aumdesc', nome: 'Aumento e desconto',
      teoria: `<h2>Aumento e desconto</h2>
        <p>Em vez de calcular a porcentagem e depois somar ou subtrair, use o <b>fator</b>: com desconto você paga o que sobra de 100%; com aumento, paga 100% mais o acréscimo.</p>
        <div class="formula">Desconto de p%: V × (1 − p/100)<br>Aumento de p%: V × (1 + p/100)</div>
        <p class="ex">Exemplo: R$ 250 com 20% de desconto → 250 × 0,80 = <b>R$ 200</b><br>R$ 1.200 com aumento de 8% → 1.200 × 1,08 = <b>R$ 1.296</b></p>`,
      gerar() {
        const p = pick([5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50]);
        const desc = Math.random() < 0.55;
        let b, enun;
        if (desc) {
          const [it] = pick(itens);
          b = rand(4, 90) * 10;
          enun = `${it[0].toUpperCase() + it.slice(1)} custa ${S(reais(b))} e está com ${S(p + '% de desconto')}. Qual é o preço com desconto?`;
        } else if (Math.random() < 0.5) {
          b = rand(8, 40) * 100;
          enun = `O aluguel de ${S(reais(b))} foi reajustado em ${S(p + '%')}. Qual é o novo valor do aluguel?`;
        } else {
          b = rand(6, 40) * 10;
          enun = `Uma conta de luz de ${S(reais(b))} ficou ${S(p + '% mais cara')}. Qual é o novo valor da conta?`;
        }
        const f = desc ? 1 - p / 100 : 1 + p / 100;
        const r = arred(b * f);
        return {
          enun, resp: r, unid: 'R$',
          dica: desc ? `Com ${p}% de desconto você paga ${100 - p}% do preço: multiplique por ${num(f, 4)}.` : `Com aumento de ${p}% o valor vira ${100 + p}% do original: multiplique por ${num(f, 4)}.`,
          passos: [`Fator: <code>1 ${desc ? '−' : '+'} ${dec(p)} = ${num(f, 4)}</code>`, `<code>${num(b)} × ${num(f, 4)} = ${num(r)}</code>`, `Resposta: ${reais(r)}`],
          grade: desc ? { azul: 100 - p, laranja: p, grande: pct(100 - p), legenda: `azul: o que você paga · laranja: o desconto de ${p}%` }
                      : { azul: 100, grande: pct(100 + p), legenda: `100% do valor antigo + ${p}% de aumento` }
        };
      }
    },
    {
      id: 'variacao', nome: 'Variação percentual',
      teoria: `<h2>Variação percentual</h2>
        <p>Quando um valor muda de A para B, a variação percentual compara a diferença com o valor <b>inicial</b>.</p>
        <div class="formula">variação = (B − A) ÷ A × 100</div>
        <p class="ex">Exemplo: de 12.000 para 13.800 habitantes → 1.800 ÷ 12.000 = 0,15 → aumento de <b>15%</b></p>
        <p>Se B for menor que A, a variação é negativa: houve redução. Nos exercícios, responda o tamanho da variação, sem sinal.</p>`,
      gerar() {
        const p = pick([5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60]);
        const sobe = Math.random() < 0.5 || p > 50;
        const s = sobe ? p : -p;
        const t = pick(['cidade', 'preco', 'seguidores']);
        let A, enun;
        const pal = sobe ? 'aumento' : 'redução';
        if (t === 'cidade') {
          A = rand(2, 90) * 1000;
          enun = `Uma cidade tinha ${S(num(A))} habitantes e passou a ter ${S(num(A * (1 + s / 100)))}. De quantos por cento foi a ${pal}?`;
        } else if (t === 'preco') {
          A = rand(2, 60) * 20;
          enun = `O preço de um produto passou de ${S(reais(A))} para ${S(reais(A * (1 + s / 100)))}. De quantos por cento foi a ${pal}?`;
        } else {
          A = rand(5, 90) * 100;
          enun = `Um perfil tinha ${S(num(A))} seguidores e agora tem ${S(num(A * (1 + s / 100)))}. De quantos por cento foi a ${pal}?`;
        }
        const B = A * (1 + s / 100), d = B - A;
        return {
          enun, resp: p, unid: '%',
          dica: `Calcule a diferença entre o novo e o antigo valor e divida pelo valor antigo (${num(A)}).`,
          passos: [`Diferença: <code>${num(B)} − ${num(A)} = ${num(d)}</code>`, `<code>${num(d)} ÷ ${num(A)} = ${num(d / A, 4)}</code>`, `<code>${num(d / A, 4)} × 100 = ${num(s)}%</code> → ${pal} de ${p}%`],
          grade: { azul: 0, grande: '?%', legenda: 'Compare a diferença com o valor inicial' },
          gradeFinal: sobe ? { azul: 100, grande: '+' + pct(p), legenda: `100% do valor inicial + ${p}%` }
                           : { azul: 100 - p, laranja: p, grande: '−' + pct(p), legenda: `azul: o que restou · laranja: a redução` }
        };
      }
    },
    {
      id: 'original', nome: 'Valor original',
      teoria: `<h2>Descobrindo o valor original</h2>
        <p>Aqui você conhece o resultado e quer voltar ao valor de partida. A operação contrária da multiplicação é a divisão: divida pelo decimal ou pelo fator.</p>
        <div class="formula">p% de X = R → X = R ÷ (p/100)<br>Depois de aumento/desconto: X = final ÷ fator</div>
        <p class="ex">Exemplo: com 20% de desconto, uma camisa saiu por R$ 64 → 64 ÷ 0,80 = <b>R$ 80</b></p>
        <p>Erro comum: somar 20% de 64. Isso dá 76,80, e não 80, porque o desconto foi calculado sobre o preço original.</p>`,
      gerar() {
        const t = pick(['puro', 'desconto', 'aumento']);
        let p, X, R, f, enun, unid = '', passos;
        if (t === 'puro') {
          p = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]);
          X = multiplo(p, 20, 1200); R = p * X / 100;
          enun = `${S(p + '%')} de um número é ${S(num(R))}. Qual é esse número?`;
          passos = [`${p}% = <code>${dec(p)}</code>`, `<code>${num(R)} ÷ ${dec(p)} = ${num(X)}</code>`];
          return { enun, resp: X, unid, dica: `Se ${p}% vale ${num(R)}, divida ${num(R)} por ${dec(p)}.`, passos,
            grade: { azul: p, grande: pct(p), legenda: `${p} quadradinhos valem ${num(R)}. Quanto valem os 100?` } };
        }
        if (t === 'desconto') {
          p = pick([10, 15, 20, 25, 30, 40, 50]);
          const [, it] = pick(itens);
          X = rand(4, 60) * 10; f = 1 - p / 100; R = arred(X * f); unid = 'R$';
          enun = `Com ${S(p + '% de desconto')}, ${it} saiu por ${S(reais(R))}. Qual era o preço sem desconto?`;
        } else {
          p = pick([5, 8, 10, 12, 15, 20, 25]);
          X = rand(15, 60) * 100; f = 1 + p / 100; R = arred(X * f); unid = 'R$';
          enun = `Depois de um aumento de ${S(p + '%')}, um salário passou a ser ${S(reais(R))}. Qual era o salário antes do aumento?`;
        }
        passos = [`Fator: <code>1 ${t === 'desconto' ? '−' : '+'} ${dec(p)} = ${num(f, 4)}</code>`, `<code>${num(R)} ÷ ${num(f, 4)} = ${num(X)}</code>`, `Resposta: ${reais(X)}`];
        return { enun, resp: X, unid, passos,
          dica: `${num(R)} corresponde a ${t === 'desconto' ? 100 - p : 100 + p}% do original. Divida por ${num(f, 4)}.`,
          grade: t === 'desconto' ? { azul: 100 - p, laranja: p, grande: pct(100 - p), legenda: `${reais(R)} são ${100 - p}% do preço original` }
                                  : { azul: 100, grande: pct(100 + p), legenda: `${reais(R)} são ${100 + p}% do salário antigo` } };
      }
    },
    {
      id: 'sucessivos', nome: 'Percentuais sucessivos',
      teoria: `<h2>Aumentos e descontos sucessivos</h2>
        <p>Quando há duas mudanças seguidas, a segunda é calculada sobre o valor que já mudou. Por isso não se somam as porcentagens: multiplicam-se os fatores.</p>
        <div class="formula">final = V × fator₁ × fator₂</div>
        <p class="ex">Exemplo: aumento de 10% e depois desconto de 10% → 1,10 × 0,90 = 0,99 → o preço cai <b>1%</b>, não volta ao original.</p>
        <p>Dois descontos de 20% e 10% equivalem a 0,80 × 0,90 = 0,72, isto é, um desconto único de 28%.</p>`,
      gerar() {
        if (Math.random() < 0.5) {
          const a = pick([10, 20, 25, 30, 40, 50]), b = pick([10, 20, 25, 30]);
          const fa = 1 - a / 100, fb = 1 - b / 100, eq = arred((1 - fa * fb) * 100);
          return {
            enun: `Uma loja dá ${S(a + '% de desconto')} e, no caixa, mais ${S(b + '%')} sobre o novo preço. Esses dois descontos equivalem a um desconto único de quantos por cento?`,
            resp: eq, unid: '%',
            dica: `Multiplique os fatores ${num(fa)} e ${num(fb)}. O que falta para 1 é o desconto total.`,
            passos: [`Fatores: <code>${num(fa)}</code> e <code>${num(fb)}</code>`, `<code>${num(fa)} × ${num(fb)} = ${num(fa * fb, 4)}</code>`, `<code>1 − ${num(fa * fb, 4)} = ${num(1 - fa * fb, 4)}</code> → ${pct(eq)}`],
            grade: { azul: 0, grande: '?%', legenda: `Não é ${a + b}%: o segundo desconto incide sobre o preço já reduzido` },
            gradeFinal: { azul: 100 - eq, laranja: eq, grande: pct(eq), legenda: `azul: o que você paga · laranja: desconto total` }
          };
        }
        const V = rand(1, 25) * 100;
        const m1 = pick([10, 20, 25, 30, 50]) * pick([1, -1]), m2 = pick([10, 20, 25, 30, 50]) * (Math.random() < 0.6 ? -Math.sign(m1) : Math.sign(m1));
        const f1 = 1 + m1 / 100, f2 = 1 + m2 / 100, r = arred(V * f1 * f2);
        const txt = m => m > 0 ? `aumento de ${S(m + '%')}` : `desconto de ${S(-m + '%')}`;
        const fin = arred(f1 * f2 * 100);
        return {
          enun: `Um produto de ${S(reais(V))} teve ${txt(m1)} e, depois, ${txt(m2)}. Qual é o preço final?`,
          resp: r, unid: 'R$',
          dica: `Multiplique ${num(V)} pelos dois fatores: ${num(f1)} e ${num(f2)}.`,
          passos: [`Fatores: <code>${num(f1)}</code> e <code>${num(f2)}</code>`, `<code>${num(V)} × ${num(f1)} = ${num(V * f1)}</code>`, `<code>${num(V * f1)} × ${num(f2)} = ${num(r)}</code>`, `Resposta: ${reais(r)}`],
          grade: fin <= 100 ? { azul: fin, laranja: 100 - fin, grande: pct(fin), legenda: `o preço final é ${pct(fin)} do original` }
                            : { azul: 100, grande: pct(fin), legenda: `o preço final é ${pct(fin)} do original` }
        };
      }
    }
  ];

  const misto = {
    id: 'misto', nome: 'Misturado',
    teoria: `<h2>Tudo misturado</h2>
      <p>Exercícios de todos os tópicos, sorteados. Antes de calcular, identifique o tipo: você conhece a porcentagem e quer a parte? Quer descobrir a porcentagem? Quer voltar ao valor original?</p>
      <div class="formula">parte = (p ÷ 100) × todo</div>
      <p>Toda a porcentagem sai dessa relação: conhecendo duas das três grandezas, você descobre a terceira.</p>`,
    atalhos: true,
    gerar() { const t = pick(topicos); return { ...t.gerar(), topico: t.id }; }
  };

  const atalhos = [['10%', 'divida por 10'], ['1%', 'divida por 100'], ['50%', 'metade'], ['25%', 'divida por 4'], ['20%', 'divida por 5'], ['5%', 'metade de 10%']];

  window.Plataforma.modulos.porcentagem = { nome: 'Porcentagem', topicos: [...topicos, misto], atalhos };
}
