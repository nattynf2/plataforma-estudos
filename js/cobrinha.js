// Jogo da cobrinha: modo clássico e modo porcentagem (coma a resposta certa).
// Também cuida da navegação entre as seções: #porcentagem e #cobrinha.
{
  const { U } = window.Plataforma;
  const $ = id => document.getElementById(id);
  const tela = $('tela'), ctx = tela.getContext('2d'), tab = $('tabuleiro');
  const CHAVE = 'caderno.cobrinha.v1';
  const rec = U.carregar(CHAVE, { classico: 0, pct: 0 });
  rec.ult = rec.ult || {}; // pontos da última partida de cada modo
  const DIRS = { cima: [0, -1], baixo: [0, 1], esq: [-1, 0], dir: [1, 0] };
  const OPOSTA = { cima: 'baixo', baixo: 'cima', esq: 'dir', dir: 'esq' };

  const g = { modo: 'classico', N: 18, cobra: [], dir: 'dir', fila: [], comidas: [], pontos: 0, vel: 140,
              estado: 'parado', perg: null, acc: 0, ultimo: 0, morte: null };

  window.Plataforma.cobrinha = g; // estado acessível para testes

  // ---------- cores (resolvidas do CSS para funcionar no tema claro e escuro) ----------
  const sonda = document.createElement('i'); sonda.hidden = true; document.body.appendChild(sonda);
  let C = {};
  const cor = v => { sonda.style.color = `var(${v})`; return getComputedStyle(sonda).color; };
  const lerCores = () => { C = { bg: cor('--bg'), linha: cor('--linha'), azul: cor('--azul'), laranja: cor('--laranja'), ink: cor('--ink'), erro: cor('--erro'), ok: cor('--ok') }; };

  // ---------- perguntas do modo porcentagem ----------
  const BASES = { 1: 100, 5: 20, 10: 10, 20: 5, 25: 4, 50: 2, 75: 4, 15: 20, 30: 10, 40: 5, 200: 1 };
  function pergunta() {
    const p = U.pick(Object.keys(BASES).map(Number));
    const m = BASES[p];
    let b; do { b = m * U.rand(Math.ceil(10 / m), Math.floor(400 / m)); } while (p * b / 100 > 400 || p * b / 100 < 1);
    const r = p * b / 100;
    const cand = [r * 2, Math.round(r / 2), r + 10, Math.abs(b - r), r + p, b / 10, r * 10, r - 5, r + 5].filter(x => Number.isInteger(x) && x > 0 && x !== r && x < 1000);
    const erradas = [...new Set(cand)].sort(() => Math.random() - 0.5).slice(0, 2);
    return { p, b, r, erradas };
  }

  // ---------- regras ----------
  const livre = () => {
    const ocup = new Set([...g.cobra, ...g.comidas].map(c => c.x + ',' + c.y));
    const cab = g.cobra[0];
    let x, y, n = 0;
    do { x = U.rand(0, g.N - 1); y = U.rand(0, g.N - 1); n++; }
    while ((ocup.has(x + ',' + y) || (cab && Math.abs(x - cab.x) + Math.abs(y - cab.y) < 3)) && n < 500);
    return { x, y };
  };

  function novasComidas() {
    g.comidas = [];
    if (g.modo === 'classico') { g.comidas.push({ ...livre() }); return; }
    g.perg = pergunta();
    [g.perg.r, ...g.perg.erradas].forEach(v => g.comidas.push({ ...livre(), valor: v, certa: v === g.perg.r }));
    $('j-pergunta').innerHTML = `Coma a resposta: <b>${g.perg.p}% de ${U.num(g.perg.b)}</b>`;
  }

  function reiniciar() {
    g.N = g.modo === 'pct' ? 14 : 18;
    const y = Math.floor(g.N / 2);
    g.cobra = [{ x: 5, y }, { x: 4, y }, { x: 3, y }];
    g.dir = 'dir'; g.fila = []; g.pontos = 0; g.vel = g.modo === 'pct' ? 190 : 140; g.morte = null;
    novasComidas(); placar(); lerCores(); medir();
  }

  function virar(d) {
    if (g.estado !== 'rodando') comecar();
    const ult = g.fila.length ? g.fila[g.fila.length - 1] : g.dir;
    if (d !== ult && d !== OPOSTA[ult] && g.fila.length < 3) g.fila.push(d);
  }

  function passo() {
    if (g.fila.length) g.dir = g.fila.shift();
    const [dx, dy] = DIRS[g.dir], cab = g.cobra[0];
    const nova = { x: cab.x + dx, y: cab.y + dy };
    const comida = g.comidas.find(c => c.x === nova.x && c.y === nova.y);
    const corpo = comida ? g.cobra : g.cobra.slice(0, -1);
    if (nova.x < 0 || nova.y < 0 || nova.x >= g.N || nova.y >= g.N) return fim('Bateu na parede!', nova);
    if (corpo.some(c => c.x === nova.x && c.y === nova.y)) return fim('Mordeu o próprio rabo!', nova);
    if (comida && g.modo === 'pct' && !comida.certa) {
      g.cobra.unshift(nova); g.cobra.pop();
      return fim(`${g.perg.p}% de ${U.num(g.perg.b)} é ${U.num(g.perg.r)}, não ${U.num(comida.valor)}.`, nova);
    }
    g.cobra.unshift(nova);
    if (comida) {
      g.pontos++; // 1 ponto = 1 comida
      g.vel = Math.max(g.modo === 'pct' ? 120 : 65, g.vel - (g.modo === 'pct' ? 4 : 3));
      novasComidas(); placar();
    } else g.cobra.pop();
  }

  function fim(msg, onde) {
    g.estado = 'fim'; g.morte = onde;
    const novo = g.pontos > (rec[g.modo] || 0);
    if (novo) rec[g.modo] = g.pontos;
    rec.ult[g.modo] = g.pontos;
    U.guardar(CHAVE, rec);
    placar(); desenhar();
    sobre(novo && g.pontos ? 'Novo recorde!' : 'Fim de jogo', `${msg} Você comeu ${g.pontos} ${g.pontos === 1 ? 'comida e fez 1 ponto' : `comidas e fez ${g.pontos} pontos`}.`, 'Jogar de novo');
  }

  // ---------- controle do jogo ----------
  function comecar() {
    if (g.estado === 'fim' || g.estado === 'parado') reiniciar();
    g.estado = 'rodando'; g.acc = 0; g.ultimo = performance.now();
    $('sobre').hidden = true; $('j-pausa').textContent = 'II';
    requestAnimationFrame(laco);
  }
  function pausar() {
    if (g.estado !== 'rodando') return;
    g.estado = 'pausado'; $('j-pausa').textContent = '▶';
    sobre('Pausado', 'Pressione Espaço ou toque em Continuar.', 'Continuar');
  }
  function alternar() { g.estado === 'rodando' ? pausar() : comecar(); }

  function laco(t) {
    if (g.estado !== 'rodando') return;
    g.acc += Math.min(t - g.ultimo, 250); g.ultimo = t;
    let mudou = false;
    while (g.acc >= g.vel && g.estado === 'rodando') { g.acc -= g.vel; passo(); mudou = true; }
    if (mudou && g.estado === 'rodando') desenhar();
    requestAnimationFrame(laco);
  }

  function sobre(t, m, b) { $('sobre-t').textContent = t; $('sobre-m').textContent = m; $('j-jogar').textContent = b; $('sobre').hidden = false; $('j-jogar').focus({ preventScroll: true }); }
  function placar() {
    $('j-pontos').textContent = g.pontos; $('j-recorde').textContent = rec[g.modo] || 0;
    $('j-ultima').textContent = rec.ult[g.modo] ?? '—'; $('j-tam').textContent = g.cobra.length;
  }

  // ---------- desenho ----------
  let W = 0, cel = 0, dpr = 1;
  function medir() {
    dpr = window.devicePixelRatio || 1;
    W = tab.clientWidth; cel = W / g.N;
    tela.width = Math.round(W * dpr); tela.height = Math.round(W * dpr);
    desenhar();
  }

  function desenhar() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, W);
    ctx.strokeStyle = C.linha; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < g.N; i++) { const p = Math.round(i * cel) + .5; ctx.moveTo(p, 0); ctx.lineTo(p, W); ctx.moveTo(0, p); ctx.lineTo(W, p); }
    ctx.stroke();

    // comida
    for (const c of g.comidas) {
      const cx = (c.x + .5) * cel, cy = (c.y + .5) * cel;
      ctx.fillStyle = C.laranja; ctx.beginPath(); ctx.arc(cx, cy, cel * (c.valor !== undefined ? .48 : .36), 0, 7); ctx.fill();
      if (c.valor !== undefined) {
        const txt = U.num(c.valor);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `800 ${Math.min(cel * .5, cel * 1.5 / Math.max(txt.length, 2))}px Outfit, sans-serif`;
        ctx.fillText(txt, cx, cy + 1);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(cx - cel * .12, cy - cel * .12, cel * .1, 0, 7); ctx.fill();
      }
    }

    // cobra: corpo como uma faixa arredondada, mais clara para o rabo
    const n = g.cobra.length;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = n - 1; i > 0; i--) {
      const a = g.cobra[i], b = g.cobra[i - 1];
      ctx.strokeStyle = C.azul; ctx.globalAlpha = 1 - (i / n) * .45;
      ctx.lineWidth = cel * (.78 - (i / n) * .22);
      ctx.beginPath(); ctx.moveTo((a.x + .5) * cel, (a.y + .5) * cel); ctx.lineTo((b.x + .5) * cel, (b.y + .5) * cel); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const h = g.cobra[0];
    if (h) {
      const hx = (h.x + .5) * cel, hy = (h.y + .5) * cel, [dx, dy] = DIRS[g.dir];
      ctx.fillStyle = g.morte ? C.erro : C.azul;
      ctx.beginPath(); ctx.arc(hx, hy, cel * .46, 0, 7); ctx.fill();
      // olhos olhando para a direção do movimento
      const px = -dy, py = dx;
      for (const s of [-1, 1]) {
        const ex = hx + dx * cel * .14 + px * s * cel * .2, ey = hy + dy * cel * .14 + py * s * cel * .2;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, cel * .13, 0, 7); ctx.fill();
        ctx.fillStyle = '#141a33'; ctx.beginPath(); ctx.arc(ex + dx * cel * .05, ey + dy * cel * .05, cel * .065, 0, 7); ctx.fill();
      }
    }
  }

  // ---------- modos ----------
  const AJUDA = {
    classico: 'Cada comida vale exatamente 1 ponto e deixa a cobrinha maior e mais rápida.',
    pct: 'Aparece uma conta de porcentagem. Cada resposta certa que a cobrinha come vale 1 ponto. Se comer a errada, o jogo acaba e ela não conta.'
  };
  function trocarModo(m) {
    g.modo = m;
    $('jm-classico').setAttribute('aria-selected', m === 'classico');
    $('jm-pct').setAttribute('aria-selected', m === 'pct');
    $('jm-ajuda').textContent = AJUDA[m];
    $('j-pergunta').hidden = m !== 'pct';
    g.estado = 'parado'; reiniciar();
    sobre(m === 'pct' ? 'Cobrinha da porcentagem' : 'Pronta para jogar?', 'Pressione Espaço ou toque em Jogar.', 'Jogar');
  }
  $('jm-classico').addEventListener('click', () => trocarModo('classico'));
  $('jm-pct').addEventListener('click', () => trocarModo('pct'));
  $('j-jogar').addEventListener('click', comecar);
  $('j-pausa').addEventListener('click', alternar);
  document.querySelectorAll('.dpad [data-d]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); virar(b.dataset.d); }));

  // ---------- teclado e toque ----------
  const TECLAS = { ArrowUp: 'cima', ArrowDown: 'baixo', ArrowLeft: 'esq', ArrowRight: 'dir', w: 'cima', s: 'baixo', a: 'esq', d: 'dir', W: 'cima', S: 'baixo', A: 'esq', D: 'dir' };
  addEventListener('keydown', e => {
    if ($('jogo').hidden || e.target.matches?.('input,textarea')) return;
    if (TECLAS[e.key]) { e.preventDefault(); virar(TECLAS[e.key]); }
    else if (e.key === ' ' || e.key === 'p' || e.key === 'P') { if (e.target.tagName === 'BUTTON' && e.key === ' ') return; e.preventDefault(); alternar(); }
  });
  let ini = null;
  tab.addEventListener('pointerdown', e => { ini = { x: e.clientX, y: e.clientY }; });
  tab.addEventListener('pointerup', e => {
    if (!ini) return;
    const dx = e.clientX - ini.x, dy = e.clientY - ini.y; ini = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    virar(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dir' : 'esq') : (dy > 0 ? 'baixo' : 'cima'));
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  const obsTam = new ResizeObserver(() => medir()); obsTam.observe(tab);
  const obsTema = new MutationObserver(() => { lerCores(); desenhar(); });
  obsTema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { lerCores(); desenhar(); });

  // ---------- navegação entre seções ----------
  function rota() {
    const jogo = location.hash === '#cobrinha';
    $('jogo').hidden = !jogo; $('app').hidden = jogo;
    document.querySelector('.rodape').hidden = jogo;
    $('placar').hidden = jogo;
    $('nav-cobrinha').classList.toggle('ativa', jogo);
    $('nav-porcentagem').classList.toggle('ativa', !jogo);
    document.title = jogo ? 'Caderno: Cobrinha' : 'Estudos: Porcentagem';
    if (jogo) { lerCores(); medir(); } else pausar();
  }
  addEventListener('hashchange', rota);
  trocarModo('classico');
  rota();
}
