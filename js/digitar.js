// Datilografia: palavras contra o relógio ou textos completos, medindo velocidade (PPM) e precisão.
{
  const P = window.Plataforma, U = P.U;
  const $ = id => document.getElementById(id);
  const esc = U.esc;
  const CHAVE = 'caderno.digitar.v1';

  // ---------- conteúdo ----------
  const PALAVRAS = ('casa gato mesa bola livro porta janela amigo amiga tempo vida mundo festa praia sol lua mar rio flor sala carro rua cidade escola papel caneta prato copo garfo faca bolo doce fruta banana uva pera manga laranja verde azul rosa roxo branco preto amarelo claro escuro grande pequeno novo velho bonito feliz calmo forte leve doce frio quente chuva vento nuvem neve terra fogo agua pedra areia campo floresta jardim parque ponte trem barco aviso noite dia tarde manha hora minuto semana ano mes data festa presente jogo time ponto letra texto frase ideia sonho plano meta foco nota prova aula curso tarefa estudo pagina caderno teclado tela mouse rede dados nuvem codigo sistema arquivo pasta senha conta perfil musica filme serie danca riso abraco beijo carinho gente pessoa mulher menina menino mae pai filha filho irma irmao tia tio vovo cafe leite pao queijo arroz feijao sopa salada suco agua bom boa mal muito pouco mais menos sempre nunca hoje ontem amanha agora antes depois perto longe dentro fora junto ' +
    'você não está também já até só então porém além através através pé café avó avô irmã mãe manhã maçã limão melão coração canção lição atenção emoção paixão sorriso estrela música física química história geografia matemática português inglês número médio fácil difícil rápido lento útil último próximo único público lâmpada árvore pássaro órgão açúcar cabeça praça criança lembrança esperança segurança abraço espaço força alegria ciência paciência experiência memória vitória glória família ônibus céu chapéu anéis papéis herói ideia veículo saúde país raiz baú').split(/\s+/).filter(Boolean);
  const SIMPLES = [...new Set(PALAVRAS.filter(p => /^[a-z]+$/.test(p) && p.length <= 7))];
  const TODAS = [...new Set(PALAVRAS)];
  const TEXTOS = [
    'O polvo tem três corações e sangue azul. Dois deles bombeiam o sangue pelas brânquias, e o terceiro cuida do resto do corpo.',
    'Os flamingos nascem acinzentados. Eles ficam cor-de-rosa por causa da alimentação, rica em pigmentos de algas e pequenos crustáceos.',
    'Estudar um pouco todo dia funciona melhor do que estudar muito de vez em quando. A constância transforma esforço em hábito.',
    'A computação em nuvem permite usar servidores, bancos de dados e armazenamento pela internet, pagando apenas pelo que se usa.',
    'O primeiro bug de computador registrado foi uma mariposa de verdade, encontrada presa num relé do computador Harvard Mark II em 1947.',
    'Um dia em Vênus dura mais do que um ano em Vênus. O planeta gira tão devagar que completa a volta ao redor do Sol antes de girar em torno de si.',
    'Lontras-marinhas às vezes dormem de mãos dadas para não se afastarem umas das outras enquanto flutuam na água.',
    'A Torre Eiffel pode ficar alguns centímetros mais alta no verão, porque o ferro se dilata quando esquenta.',
    'Na AWS, o modelo de responsabilidade compartilhada diz que a AWS cuida da segurança da nuvem, e o cliente cuida da segurança na nuvem.',
    'O mel quase não estraga. Arqueólogos já encontraram potes de mel com milhares de anos em tumbas do Egito antigo.',
    'Digitar sem olhar para o teclado é questão de treino: os dedos aprendem o caminho das teclas, e a velocidade vem com o tempo.',
    'A Amazônia é a maior floresta tropical do mundo e abriga uma enorme variedade de plantas, animais e rios.',
    'Respire fundo, alongue os ombros e beba um copo de água. Uma pausa curta também faz parte de um bom dia de estudos.',
    'O coração de uma baleia-azul pode pesar cerca de cento e oitenta quilos, e suas batidas podem ser ouvidas a quilômetros de distância.'
  ];

  const embaralhar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function gerarPalavras(tipo, n = 160) {
    const base = tipo === 'simples' ? SIMPLES : TODAS;
    const out = []; let maiuscula = tipo === 'pontuacao';
    while (out.length < n) {
      for (const w of embaralhar(base)) {
        if (out.length >= n) break;
        if (out.length && out[out.length - 1].toLowerCase().replace(/[.,]/, '') === w) continue;
        let p = w;
        if (tipo === 'pontuacao') {
          if (maiuscula) { p = p[0].toUpperCase() + p.slice(1); maiuscula = false; }
          const r = Math.random();
          if (r < .09) { p += '.'; maiuscula = true; } else if (r < .19) p += ',';
        }
        out.push(p);
      }
    }
    return out.join(' ');
  }

  // ---------- estado ----------
  const novo = () => ({ cfg: { modo: 'palavras', tempo: 30, tipo: 'simples' }, rec: {}, hist: [], erros: {}, partidas: 0 });
  let S = Object.assign(novo(), U.carregar(CHAVE, {}));
  S.cfg = Object.assign(novo().cfg, S.cfg);
  const salvar = () => U.guardar(CHAVE, S);
  const chaveRec = () => S.cfg.modo === 'textos' ? 'textos' : `palavras-${S.cfg.tempo}-${S.cfg.tipo}`;
  const NOME_TIPO = { simples: 'Simples', acentos: 'Com acentos', pontuacao: 'Com pontuação' };

  let alvo = '', spans = [], digitado = '', inicio = 0, fim = 0, teclas = 0, acertos = 0, errosTecla = {}, rodando = false, acabou = false, timer = null, ultimoTexto = -1;

  // ---------- desenho ----------
  function opcoes() {
    const c = S.cfg, chip = (grupo, val, txt) => `<button class="dg-chip${c[grupo] === val ? ' on' : ''}" data-cfg="${grupo}" data-v="${val}" aria-pressed="${c[grupo] === val}">${txt}</button>`;
    $('dg-opcoes').innerHTML = `
      <div class="dg-grupo"><span>Modo</span>${chip('modo', 'palavras', 'Palavras')}${chip('modo', 'textos', 'Textos')}</div>
      ${c.modo === 'palavras' ? `
      <div class="dg-grupo"><span>Tempo</span>${[15, 30, 60, 120].map(t => chip('tempo', t, t + ' s')).join('')}</div>
      <div class="dg-grupo"><span>Tipo</span>${Object.entries(NOME_TIPO).map(([k, v]) => chip('tipo', k, v)).join('')}</div>` :
      '<div class="dg-grupo"><span class="dg-dica">Curiosidades e frases com acentos e pontuação. O tempo conta até você terminar o texto.</span></div>'}`;
    const r = S.rec[chaveRec()];
    $('dg-recorde').innerHTML = r ? `Recorde neste modo: <b>${r.ppm} PPM</b> com ${r.prec}% de precisão` : 'Ainda sem recorde neste modo';
  }

  function preparar() {
    clearInterval(timer); rodando = false; acabou = false;
    digitado = ''; inicio = fim = 0; teclas = acertos = 0; errosTecla = {};
    if (S.cfg.modo === 'textos') {
      let i; do { i = Math.floor(Math.random() * TEXTOS.length); } while (i === ultimoTexto && TEXTOS.length > 1);
      ultimoTexto = i; alvo = TEXTOS[i];
    } else alvo = gerarPalavras(S.cfg.tipo);
    const box = $('dg-texto');
    box.innerHTML = [...alvo].map(ch => `<span>${ch === ' ' ? ' ' : esc(ch)}</span>`).join('');
    spans = [...box.children];
    spans[0]?.classList.add('atual');
    box.scrollTop = 0;
    const ent = $('dg-entrada'); ent.value = ''; ent.maxLength = alvo.length;
    $('dg-resultado').hidden = true; $('dg-jogo').hidden = false;
    opcoes(); painel();
  }

  function painel() {
    const seg = rodando || acabou ? ((acabou ? fim : performance.now()) - inicio) / 1000 : 0;
    const certos = corretosAteAgora();
    const ppm = seg >= 1 ? Math.round(certos / 5 / (seg / 60)) : 0;
    const prec = teclas ? Math.floor(acertos / teclas * 100) : 100;
    const tempo = S.cfg.modo === 'palavras' ? Math.max(0, Math.ceil(S.cfg.tempo - seg)) : Math.floor(seg);
    $('dg-tempo').textContent = S.cfg.modo === 'palavras' ? tempo + ' s' : `${Math.floor(tempo / 60)}:${String(tempo % 60).padStart(2, '0')}`;
    $('dg-tempo-l').textContent = S.cfg.modo === 'palavras' ? 'restam' : 'tempo';
    $('dg-ppm').textContent = ppm;
    $('dg-prec').textContent = prec + '%';
    if (S.cfg.modo === 'textos') $('dg-prog').style.width = (digitado.length / alvo.length * 100) + '%';
    else $('dg-prog').style.width = (seg / S.cfg.tempo * 100) + '%';
  }
  function corretosAteAgora() { let n = 0; for (let i = 0; i < digitado.length; i++) if (digitado[i] === alvo[i]) n++; return n; }

  // ---------- digitação ----------
  function aoDigitar() {
    if (acabou) return;
    const ent = $('dg-entrada');
    let v = ent.value.replace(/\n/g, ' ').slice(0, alvo.length);
    if (v === digitado) return;
    if (!rodando && v.length) {
      if (P.pomodoro?.travado('jogo')) { ent.value = ''; return; }
      rodando = true; inicio = performance.now();
      timer = setInterval(tick, 200);
    }
    // conta as teclas novas (para a precisão)
    if (v.length > digitado.length) {
      for (let i = digitado.length; i < v.length; i++) {
        teclas++;
        if (v[i] === alvo[i]) acertos++;
        else { const ch = alvo[i] === ' ' ? 'espaço' : alvo[i].toLowerCase(); errosTecla[ch] = (errosTecla[ch] || 0) + 1; }
      }
    }
    const ant = digitado.length; digitado = v;
    const de = Math.max(0, Math.min(ant, v.length) - 1), ate = Math.min(alvo.length, Math.max(ant, v.length) + 1);
    for (let i = de; i < ate; i++) {
      const s = spans[i]; if (!s) continue;
      s.className = i < v.length ? (v[i] === alvo[i] ? 'ok' : (alvo[i] === ' ' ? 'erro espaco' : 'erro')) : (i === v.length ? 'atual' : '');
    }
    rolar();
    painel();
    if (digitado.length >= alvo.length) terminar();
  }
  function rolar() {
    const box = $('dg-texto'), cur = spans[Math.min(digitado.length, spans.length - 1)];
    if (!cur) return;
    const linha = parseFloat(getComputedStyle(box).lineHeight) || 40;
    const idx = Math.floor((cur.offsetTop - box.offsetTop + linha / 2) / linha); // linha do cursor
    const alvoTop = Math.max(0, (idx - 1) * linha); // mantém uma linha já digitada visível
    if (Math.abs(box.scrollTop - alvoTop) > 2) box.scrollTop = alvoTop;
  }
  function tick() {
    if ($('digitar').hidden || $('digitar').inert || document.hidden) { pausarTempo(); return; }
    painel();
    if (S.cfg.modo === 'palavras' && (performance.now() - inicio) / 1000 >= S.cfg.tempo) terminar();
  }
  // se sair da tela (ou o Pomodoro travar), o tempo para de contar
  let pausadoEm = 0;
  function pausarTempo() { if (!pausadoEm) pausadoEm = performance.now(); }
  function retomarTempo() { if (pausadoEm) { inicio += performance.now() - pausadoEm; pausadoEm = 0; } }
  setInterval(() => { if (rodando && pausadoEm && !$('digitar').hidden && !$('digitar').inert && !document.hidden) retomarTempo(); }, 250);

  function terminar() {
    if (acabou) return;
    clearInterval(timer); acabou = true; rodando = false; fim = performance.now();
    if (S.cfg.modo === 'palavras') fim = Math.min(fim, inicio + S.cfg.tempo * 1000);
    painel();
    const seg = (fim - inicio) / 1000, certos = corretosAteAgora();
    const ppm = Math.round(certos / 5 / (seg / 60)), bruta = Math.round(digitado.length / 5 / (seg / 60));
    const prec = teclas ? Math.floor(acertos / teclas * 100) : 100;
    const erradosFinais = digitado.length - certos;
    const k = chaveRec(), antes = S.rec[k], recorde = teclas >= 10 && (!antes || ppm > antes.ppm);
    if (recorde) S.rec[k] = { ppm, prec };
    Object.entries(errosTecla).forEach(([ch, n]) => { S.erros[ch] = (S.erros[ch] || 0) + n; });
    S.partidas++;
    S.hist.unshift({ d: new Date().toLocaleDateString('sv'), modo: S.cfg.modo === 'textos' ? 'Texto' : `${S.cfg.tempo} s · ${NOME_TIPO[S.cfg.tipo]}`, ppm, prec });
    S.hist = S.hist.slice(0, 10);
    salvar();
    const piores = Object.entries(errosTecla).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const nivel = ppm < 20 ? 'Aquecendo os dedos' : ppm < 35 ? 'Bom ritmo' : ppm < 50 ? 'Dedos rápidos' : ppm < 70 ? 'Muito rápida' : 'Nível profissional';
    $('dg-jogo').hidden = true;
    const r = $('dg-resultado'); r.hidden = false;
    r.innerHTML = `
      <div class="dg-res-top">
        <div class="dg-res-big"><b>${ppm}</b><span>PPM</span></div>
        <div class="dg-res-big prec"><b>${prec}%</b><span>precisão</span></div>
        <div class="dg-res-txt"><h2>${nivel}</h2>
          ${recorde ? '<p class="dg-recorde-novo">Novo recorde neste modo!</p>' : antes ? `<p>Seu recorde: ${antes.ppm} PPM</p>` : ''}
          <p>${Math.round(seg)} s · ${certos} caracteres certos · ${erradosFinais} errado${erradosFinais === 1 ? '' : 's'} no final · velocidade bruta ${bruta} PPM</p></div>
      </div>
      ${piores.length ? `<div class="dg-piores"><b>Teclas que você mais errou:</b> ${piores.map(([ch, n]) => `<span class="dg-tecla">${esc(ch)} <small>${n}×</small></span>`).join('')}</div>` : '<p class="dg-perfeito">Nenhuma tecla errada. Perfeito!</p>'}
      <p class="dg-explica">PPM = palavras por minuto, contando 5 caracteres certos como uma palavra. A precisão conta todas as teclas que você digitou, mesmo as que corrigiu depois.</p>
      <div class="dg-acoes"><button class="pri" data-dg="de-novo">${S.cfg.modo === 'textos' ? 'Outro texto' : 'Jogar de novo'}</button><button class="sec" data-dg="menu">Mudar modo</button></div>
      ${historico()}`;
    r.querySelector('[data-dg=de-novo]').focus();
  }
  function historico() {
    if (!S.hist.length) return '';
    return `<div class="dg-hist"><h3>Últimas partidas</h3><table><thead><tr><th>Data</th><th>Modo</th><th>PPM</th><th>Precisão</th></tr></thead><tbody>${S.hist.map(h => `<tr><td>${esc(h.d.split('-').reverse().join('/'))}</td><td>${esc(h.modo)}</td><td><b>${h.ppm}</b></td><td>${h.prec}%</td></tr>`).join('')}</tbody></table></div>`;
  }

  // ---------- eventos ----------
  const ent = $('dg-entrada');
  // acentos (teclas mortas como ´ e ~) chegam como "composição": só avaliamos a letra final
  ent.addEventListener('input', e => { if (!e.isComposing) aoDigitar(); });
  ent.addEventListener('compositionend', () => setTimeout(aoDigitar));
  ent.addEventListener('focus', () => $('dg-area').classList.add('foco'));
  ent.addEventListener('blur', () => $('dg-area').classList.remove('foco'));
  ent.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); preparar(); ent.focus(); }
    else if (e.key === 'Enter') e.preventDefault();
  });
  ent.addEventListener('paste', e => e.preventDefault());
  $('dg-area').addEventListener('pointerdown', () => setTimeout(() => ent.focus()));
  $('digitar').addEventListener('click', e => {
    const c = e.target.closest('[data-cfg]');
    if (c) { const v = c.dataset.v; S.cfg[c.dataset.cfg] = isNaN(+v) ? v : +v; salvar(); preparar(); return; }
    const b = e.target.closest('[data-dg]'); if (!b) return;
    if (b.dataset.dg === 'recomecar' || b.dataset.dg === 'de-novo' || b.dataset.dg === 'menu') { preparar(); if (b.dataset.dg !== 'menu') ent.focus(); else $('dg-opcoes').scrollIntoView({ block: 'nearest' }); }
  });
  addEventListener('caderno:remoto', e => {
    if (e.detail.chave !== CHAVE) return;
    const cfg = S.cfg; S = Object.assign(novo(), U.carregar(CHAVE, {})); S.cfg = cfg;
    if (!rodando) opcoes();
  });

  P.digitar = {
    entrar() { if (!rodando) preparar(); if (matchMedia('(pointer: fine)').matches) setTimeout(() => ent.focus(), 50); },
    sair() { pausarTempo(); },
    resumo() { const best = Math.max(0, ...Object.values(S.rec).map(r => r.ppm)); return { partidas: S.partidas, melhor: best }; }
  };
  preparar();
}
