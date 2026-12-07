// Quiz: conhecimentos gerais ou por tema, nos níveis fácil, médio e difícil.
{
  const P = window.Plataforma, U = P.U, Q = P.quiz;
  const $ = id => document.getElementById(id);
  const esc = U.esc;
  const CHAVE = 'caderno.quiz.v1';
  const NIVEIS = [['f', 'Fácil', 10], ['m', 'Médio', 20], ['d', 'Difícil', 30]];
  const nivelInfo = n => NIVEIS.find(x => x[0] === n);
  const POR_RODADA = 10, LIMITE = 20000;

  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  // todas as perguntas, com categoria e nível
  const TODAS = Q.categorias.flatMap(c => ['f', 'm', 'd'].flatMap(n => c[n].map(p => ({ id: hash(p[0]), cat: c.id, nivel: n, t: p[0], o: p.slice(1) }))));
  const cat = id => Q.categorias.find(c => c.id === id);

  const novo = () => ({ sel: { cat: 'geral', nivel: 'f', tempo: true }, rec: {}, ult: null, partidas: 0, respondidas: 0, acertos: 0, vistos: {} });
  let S = Object.assign(novo(), U.carregar(CHAVE, {}));
  const salvar = () => U.guardar(CHAVE, S);
  let R = null, relogio = null, ultimoTick = 0;
  const C = () => $('qz-conteudo');

  const embaralhar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const icone = (c, cls = '') => `<svg class="qz-ico ${cls}" viewBox="0 0 64 64" aria-hidden="true">${c ? c.ico : '<circle cx="32" cy="32" r="22"/><path d="M25 26a7 7 0 1 1 10 6.3c-2 1-3 2.5-3 4.7v1M32 46v1"/>'}</svg>`;
  const nomeTema = id => id === 'geral' ? 'Conhecimentos gerais' : cat(id).nome;
  const chaveRec = () => S.sel.cat + '-' + S.sel.nivel;

  // ---------- menu ----------
  function menu() {
    pararRelogio(); R = null; $('quiz').classList.remove('jogando');
    const s = S.sel, rec = S.rec[chaveRec()];
    const temas = [{ id: 'geral', nome: 'Conhecimentos gerais', cor: 'rosa', n: TODAS.filter(p => p.nivel === s.nivel).length }]
      .concat(Q.categorias.map(c => ({ id: c.id, nome: c.nome, cor: c.cor, n: c[s.nivel].length, c })));
    C().innerHTML = `
      <div class="qz-menu">
        <section class="qz-bloco">
          <h2>1. Escolha o tema</h2>
          <div class="qz-temas" role="radiogroup" aria-label="Tema">
            ${temas.map(t => `<button class="qz-tema c-${t.cor}${s.cat === t.id ? ' on' : ''}${t.id === 'geral' ? ' geral' : ''}" role="radio" aria-checked="${s.cat === t.id}" data-acao="tema" data-id="${t.id}">
              ${icone(t.c)}<b>${esc(t.nome)}</b><small>${t.id === 'geral' ? 'Mistura todos os temas' : `${t.n} perguntas neste nível`}</small></button>`).join('')}
          </div>
        </section>
        <section class="qz-bloco">
          <h2>2. Escolha o nível</h2>
          <div class="qz-niveis" role="radiogroup" aria-label="Nível">
            ${NIVEIS.map(([k, nome, pts]) => `<button class="qz-nivel n-${k}${s.nivel === k ? ' on' : ''}" role="radio" aria-checked="${s.nivel === k}" data-acao="nivel" data-n="${k}"><b>${nome}</b><small>${pts} pontos por acerto</small></button>`).join('')}
          </div>
          <label class="qz-check"><input type="checkbox" id="qz-tempo" ${s.tempo ? 'checked' : ''}> Com cronômetro: 20 segundos por pergunta, com bônus por rapidez</label>
        </section>
        <div class="qz-comecar">
          <button class="pri" data-acao="jogar">Jogar: ${esc(nomeTema(s.cat))} · ${nivelInfo(s.nivel)[1]}</button>
          <span>${rec ? `Seu recorde aqui: <b>${rec}</b> pontos` : 'Ainda sem recorde neste tema e nível'}</span>
        </div>
        ${S.ult ? `<p class="qz-ult">Última partida: ${esc(nomeTema(S.ult.cat))} · ${nivelInfo(S.ult.nivel)[1]} · <b>${S.ult.pts} pontos</b> (${S.ult.acertos}/${S.ult.total} certas)</p>` : ''}
      </div>`;
  }

  // ---------- rodada ----------
  function sortear() {
    const { cat: c, nivel } = S.sel;
    const pool = TODAS.filter(p => p.nivel === nivel && (c === 'geral' || p.cat === c));
    const peso = p => (S.vistos[p.id] || 0) + Math.random() * 1.5; // prefere as menos vistas
    if (c !== 'geral') return embaralhar([...pool].sort((a, b) => peso(a) - peso(b)).slice(0, POR_RODADA));
    // conhecimentos gerais: reveza os temas
    const porCat = embaralhar(Q.categorias.map(k => pool.filter(p => p.cat === k.id).sort((a, b) => peso(a) - peso(b))));
    const sel = []; let i = 0;
    while (sel.length < POR_RODADA && porCat.some(l => l.length)) { const l = porCat[i++ % porCat.length]; if (l.length) sel.push(l.shift()); }
    return embaralhar(sel);
  }
  function jogar() {
    R = { itens: sortear().map(p => ({ p, ordem: embaralhar([0, 1, 2, 3]), resp: null, pts: 0, fora: [] })), i: 0, pts: 0, combo: 0, melhor: 0, meio: false, tempo: S.sel.tempo };
    pergunta();
  }
  function pergunta() {
    $('quiz').classList.add('jogando');
    const it = R.itens[R.i], p = it.p, c = cat(p.cat), resp = it.resp !== null;
    C().innerHTML = `
      <div class="qz-jogo">
        <div class="qz-topo">
          <button class="link" data-acao="sair">← Sair</button>
          <span>Pergunta <b>${R.i + 1}</b> de ${R.itens.length}</span>
          <span class="qz-pts">Pontos <b id="qz-pts">${R.pts}</b></span>
        </div>
        <div class="qz-prog"><i style="width:${(R.i + (resp ? 1 : 0)) / R.itens.length * 100}%"></i></div>
        <div class="qz-card c-${c.cor}">
          <div class="qz-meta">${icone(c, 'p')}<span>${esc(c.nome)} · ${nivelInfo(p.nivel)[1]}</span>${R.combo >= 2 ? `<span class="qz-combo">${R.combo} seguidas!</span>` : ''}</div>
          ${R.tempo ? `<div class="qz-tempo${resp ? ' parado' : ''}" aria-hidden="true"><i id="qz-barra" style="width:${resp ? 0 : (it.resta ?? LIMITE) / LIMITE * 100}%"></i></div>` : ''}
          <p class="qz-q">${esc(p.t)}</p>
          <div class="qz-ops">${it.ordem.map((oi, pos) => {
            const fora = it.fora.includes(oi), cls = ['qz-op', resp && oi === 0 ? 'certa' : '', resp && it.resp === oi && oi !== 0 ? 'errada' : '', fora ? 'fora' : ''].join(' ');
            return `<button class="${cls}" data-acao="op" data-op="${oi}" ${resp || fora ? 'disabled' : ''}><span class="qz-letra">${'ABCD'[pos]}</span><span>${esc(p.o[oi])}</span></button>`;
          }).join('')}</div>
          ${resp ? `<div class="qz-fb ${it.resp === 0 ? 'ok' : 'erro'}" role="status"><b>${it.resp === 0 ? `Certo! +${it.pts}` : it.resp === -1 ? 'Tempo esgotado!' : 'Errou!'}</b>${it.resp === 0 ? '' : ` A resposta é <b>${esc(p.o[0])}</b>.`}</div>` : ''}
          <div class="qz-acoes">
            ${resp ? `<button class="pri" data-acao="prox">${R.i + 1 < R.itens.length ? 'Próxima' : 'Ver resultado'}</button>`
              : `<button class="sec qz-meio" data-acao="meio" ${R.meio ? 'disabled' : ''} title="Elimina duas alternativas erradas, uma vez por partida">50/50${R.meio ? ' usado' : ''}</button>`}
          </div>
        </div>
      </div>`;
    if (!resp && R.tempo) iniciarRelogio(); else pararRelogio();
  }
  function responder(oi) {
    const it = R.itens[R.i]; if (it.resp !== null) return;
    pararRelogio();
    it.resp = oi; const ok = oi === 0;
    if (ok) {
      R.combo++; R.melhor = Math.max(R.melhor, R.combo);
      const base = nivelInfo(it.p.nivel)[2];
      const rapidez = R.tempo ? Math.round(10 * Math.max(0, it.resta ?? 0) / LIMITE) : 0;
      it.pts = base + rapidez + (R.combo >= 3 ? 5 : 0); R.pts += it.pts;
    } else R.combo = 0;
    S.vistos[it.p.id] = (S.vistos[it.p.id] || 0) + 1; S.respondidas++; if (ok) S.acertos++;
    try { navigator.vibrate?.(ok ? 30 : [60, 40, 60]); } catch (e) {}
    pergunta();
  }
  function resultado() {
    pararRelogio(); $('quiz').classList.remove('jogando');
    const ac = R.itens.filter(i => i.resp === 0).length, k = chaveRec(), antes = S.rec[k] || 0, recorde = R.pts > antes;
    if (recorde) S.rec[k] = R.pts;
    S.partidas++; S.ult = { cat: S.sel.cat, nivel: S.sel.nivel, pts: R.pts, acertos: ac, total: R.itens.length };
    salvar();
    const msg = ac === R.itens.length ? 'Gabaritou!' : ac >= 8 ? 'Mandou muito bem!' : ac >= 5 ? 'Boa partida!' : 'Bora tentar de novo?';
    C().innerHTML = `
      <div class="qz-res">
        <div class="qz-res-top">
          <div class="qz-res-n"><b>${R.pts}</b><span>pontos</span></div>
          <div><h2>${msg}</h2><p>${ac} de ${R.itens.length} certas · melhor sequência: ${R.melhor}</p>
          ${recorde ? '<p class="qz-recorde">Novo recorde neste tema e nível!</p>' : antes ? `<p>Seu recorde: ${antes} pontos</p>` : ''}</div>
        </div>
        <ul class="qz-lista">${R.itens.map(i => `<li class="${i.resp === 0 ? 'ok' : 'erro'}"><span aria-hidden="true">${i.resp === 0 ? '✓' : '✗'}</span><div><p>${esc(i.p.t)}</p><small>${i.resp === 0 ? `+${i.pts} pontos` : `Resposta: ${esc(i.p.o[0])}`}</small></div></li>`).join('')}</ul>
        <div class="qz-acoes"><button class="pri" data-acao="jogar">Jogar de novo</button><button class="sec" data-acao="menu">Mudar tema ou nível</button></div>
      </div>`;
    if (recorde && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const box = C().querySelector('.qz-res-n'); box.classList.add('festa');
    }
    R = null;
    dispatchEvent(new CustomEvent('caderno:quiz'));
  }

  // ---------- cronômetro (pausa sozinho se sair da tela ou se o Pomodoro travar os jogos) ----------
  function iniciarRelogio() {
    pararRelogio();
    const it = R.itens[R.i]; if (it.resta == null) it.resta = LIMITE;
    ultimoTick = performance.now();
    relogio = setInterval(() => {
      const agora = performance.now(), dt = agora - ultimoTick; ultimoTick = agora;
      if (!R || $('quiz').hidden || $('quiz').inert || document.hidden) return;
      it.resta -= dt;
      const b = $('qz-barra'); if (b) { b.style.width = Math.max(0, it.resta / LIMITE * 100) + '%'; b.parentElement.classList.toggle('pouco', it.resta < 5000); }
      if (it.resta <= 0) { it.resta = 0; responder(-1); }
    }, 100);
  }
  function pararRelogio() { clearInterval(relogio); relogio = null; }

  // ---------- eventos ----------
  $('quiz').addEventListener('click', e => {
    const b = e.target.closest('[data-acao]'); if (!b) return;
    const a = b.dataset.acao;
    if (a === 'tema') { S.sel.cat = b.dataset.id; salvar(); menu(); }
    else if (a === 'nivel') { S.sel.nivel = b.dataset.n; salvar(); menu(); }
    else if (a === 'jogar') jogar();
    else if (a === 'menu' || a === 'sair') menu();
    else if (a === 'op' && R) responder(+b.dataset.op);
    else if (a === 'prox' && R) { if (R.i + 1 < R.itens.length) { R.i++; pergunta(); } else resultado(); }
    else if (a === 'meio' && R && !R.meio) {
      const it = R.itens[R.i]; R.meio = true;
      it.fora = embaralhar([1, 2, 3]).slice(0, 2); pergunta();
    }
  });
  $('quiz').addEventListener('change', e => { if (e.target.id === 'qz-tempo') { S.sel.tempo = e.target.checked; salvar(); } });
  addEventListener('keydown', e => {
    if ($('quiz').hidden || $('quiz').inert || !R || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input,textarea')) return;
    const k = e.key.toUpperCase(), idx = 'ABCD'.indexOf(k) >= 0 ? 'ABCD'.indexOf(k) : '1234'.indexOf(k);
    const ops = [...C().querySelectorAll('.qz-op:not([disabled])')], todas = [...C().querySelectorAll('.qz-op')];
    if (idx >= 0 && k.length === 1 && todas[idx] && ops.includes(todas[idx])) { e.preventDefault(); todas[idx].click(); }
    else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { const b = C().querySelector('[data-acao=prox]'); if (b) { e.preventDefault(); b.click(); } }
  });
  addEventListener('caderno:remoto', e => {
    if (e.detail.chave !== CHAVE) return;
    S = Object.assign(novo(), U.carregar(CHAVE, {}));
    if (!R && !$('quiz').hidden) menu();
  });

  P.quizApp = {
    entrar() { if (!R) menu(); },
    sair() { /* o cronômetro já pausa sozinho fora da tela */ },
    resumo() { const melhor = Math.max(0, ...Object.values(S.rec)); return { partidas: S.partidas, melhor }; }
  };
  menu();
}
