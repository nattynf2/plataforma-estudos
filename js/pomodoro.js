// Pomodoro opcional: no foco os jogos travam; no descanso os estudos travam e os jogos liberam.
// Começa desligado e pode ser pausado, pulado ou encerrado a qualquer momento.
{
  const P = window.Plataforma, U = P.U;
  const $ = id => document.getElementById(id);
  const CHAVE = 'caderno.pomodoro.v1';
  const PADRAO = { cfg: { foco: 25, pausa: 5, longa: 15, cada: 4, usarLonga: true, auto: true, som: true },
    ativo: false, fase: 'foco', fim: 0, resta: null, espera: false, feitos: 0, dia: {} };
  let E = Object.assign(structuredClone(PADRAO), U.carregar(CHAVE, {}));
  E.cfg = Object.assign({}, PADRAO.cfg, E.cfg);
  const salvar = () => U.guardar(CHAVE, E);

  const NOME = { foco: 'Foco', pausa: 'Descanso', longa: 'Descanso longo' };
  const durMin = f => f === 'foco' ? E.cfg.foco : f === 'longa' ? E.cfg.longa : E.cfg.pausa;
  const hoje = () => new Date().toLocaleDateString('sv');
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const restante = () => E.resta != null ? E.resta : E.fim - Date.now();
  const rodando = () => E.ativo && !E.espera && E.resta == null;

  // ---------- categoria da página atual ----------
  function categoria() {
    const h = location.hash.slice(1);
    if (h === 'jogos' || h === 'cobrinha' || h === 'quiz' || h === 'digitar') return 'jogo';
    if (h === 'estudos' || h === 'porcentagem' || h === 'praticar' || h === 'lista' || h === 'aws' || h.startsWith('aws-')) return 'estudo';
    return 'livre';
  }
  // o que está travado agora
  function travaAtual() {
    if (!E.ativo || E.espera) return null;
    return E.fase === 'foco' ? 'jogo' : 'estudo';
  }
  const travado = cat => travaAtual() === cat;

  // ---------- som e aviso ----------
  let audio = null;
  function tocar() {
    if (!E.cfg.som) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [0, .22, .44].forEach((t, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + t;
        o.frequency.value = [660, 880, 990][i]; o.type = 'sine';
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.25, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .35);
        o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + .4);
      });
    } catch (e) {}
    try { navigator.vibrate?.([120, 80, 120]); } catch (e) {}
  }
  let avisoT;
  function avisar(msg) {
    const t = $('toast'); if (!t) return;
    $('toast-msg').textContent = msg; $('toast-btn').hidden = true; t.hidden = false;
    clearTimeout(avisoT); avisoT = setTimeout(() => { t.hidden = true; }, 5000);
  }

  // ---------- máquina de estados ----------
  function proximaFase(contar = true) {
    if (E.fase === 'foco') {
      E.feitos++;
      if (contar) {
        const d = hoje(); E.dia[d] = E.dia[d] || { focos: 0, min: 0 };
        E.dia[d].focos++; E.dia[d].min += E.cfg.foco;
        Object.keys(E.dia).sort().slice(0, -30).forEach(k => delete E.dia[k]);
      }
      return E.cfg.usarLonga && E.feitos % E.cfg.cada === 0 ? 'longa' : 'pausa';
    }
    return 'foco';
  }
  function avancar(inicio, silencioso, contar = true) {
    E.fase = proximaFase(contar); E.resta = null;
    if (E.cfg.auto) { E.espera = false; E.fim = inicio + durMin(E.fase) * 60000; }
    else { E.espera = true; E.fim = 0; }
    if (!silencioso) {
      tocar();
      avisar(E.fase === 'foco' ? (E.cfg.auto ? 'Hora do foco! Os jogos ficam travados.' : 'Descanso acabou. Comece o próximo foco quando quiser.')
        : (E.cfg.auto ? `Foco concluído! Descanse ${durMin(E.fase)} min: os jogos estão liberados.` : 'Foco concluído! Comece o descanso quando quiser.'));
    }
  }
  function iniciar() {
    E.ativo = true; E.fase = 'foco'; E.espera = false; E.resta = null; E.feitos = 0;
    E.fim = Date.now() + E.cfg.foco * 60000;
    if (P.jogoCobrinha && categoria() === 'jogo') P.jogoCobrinha.sair();
    salvar(); tudo();
  }
  function comecarEtapa() { E.espera = false; E.resta = null; E.fim = Date.now() + durMin(E.fase) * 60000; salvar(); tudo(); }
  function pausar() { if (!rodando()) return; E.resta = E.fim - Date.now(); salvar(); tudo(); }
  function retomar() { if (E.resta == null) return; E.fim = Date.now() + E.resta; E.resta = null; salvar(); tudo(); }
  // pular: a próxima etapa já começa (ninguém pula para ficar esperando)
  function pular() {
    if (!E.ativo) return;
    avancar(Date.now(), true, false);
    E.espera = false; E.fim = Date.now() + durMin(E.fase) * 60000;
    salvar(); tudo();
  }
  function encerrar() { E.ativo = false; E.espera = false; E.resta = null; salvar(); tudo(); avisar('Pomodoro encerrado. Tudo liberado.'); }

  // recupera etapas que terminaram com o app fechado (ou em outro aparelho)
  function alcancar() {
    let mudou = false, n = 0;
    while (rodando() && Date.now() >= E.fim && n++ < 50) { const fimAnt = E.fim; avancar(fimAnt, n > 1 || document.hidden); mudou = true; }
    if (mudou) salvar();
    return mudou;
  }

  // ---------- interface ----------
  const ICONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 6c-.3-1.6.4-3 2-3.6M9 5.5c1.6.9 4.4.9 6 0M12 10v3.5l2.3 1.4"/></svg>';
  function botao() {
    const b = $('pomo-btn'); if (!b) return;
    b.className = 'pomo-btn' + (E.ativo ? ' ativo ' + E.fase : '') + (E.resta != null ? ' pausado' : '');
    b.innerHTML = ICONE + (E.ativo ? `<span class="pomo-t">${E.espera ? 'pronto' : mmss(restante())}</span>` : '<span class="pomo-nome">Pomodoro</span>');
    b.setAttribute('aria-label', E.ativo ? `Pomodoro: ${NOME[E.fase]}, ${E.espera ? 'aguardando você começar' : 'faltam ' + mmss(restante())}` : 'Abrir Pomodoro');
  }
  const baseTitulo = () => document.title.replace(/^\d+:\d\d (Foco|Descanso|Descanso longo) · /, '');
  function titulo() { const b = baseTitulo(); document.title = E.ativo && !E.espera ? `${mmss(restante())} ${NOME[E.fase]} · ${b}` : b; }

  function trava() {
    const t = $('pomo-trava'), cat = categoria(), tr = travaAtual();
    const bloquear = tr && tr === cat;
    const alvo = cat === 'jogo' ? [$('jogos'), $('jogo'), $('quiz'), $('digitar')] : [$('estudos'), $('app'), $('aws')];
    ['jogos', 'jogo', 'quiz', 'digitar', 'estudos', 'app', 'aws'].forEach(id => { const el = $(id); if (el) el.inert = !!(bloquear && alvo.includes(el)); });
    document.body.dataset.pomo = E.ativo && !E.espera ? (E.fase === 'foco' ? 'foco' : 'pausa') : '';
    if (!bloquear) { t.hidden = true; return; }
    if (cat === 'jogo') P.jogoCobrinha?.sair();
    const simAberto = (U.carregar('caderno.aws.v1', {}).sim || {}).fim === null;
    t.className = 'pomo-trava ' + (E.fase === 'foco' ? 'foco' : 'pausa');
    t.hidden = false;
    t.innerHTML = E.fase === 'foco' ? `
      <div class="pomo-trava-c" role="alertdialog" aria-labelledby="pomo-tt">
        <div class="pomo-trava-ico">${ICONE}</div>
        <h2 id="pomo-tt">Hora do foco</h2>
        <p>Os jogos liberam no descanso, daqui a <b class="pomo-vivo">${mmss(restante())}</b>.</p>
        <div class="pomo-acoes"><a class="pri" href="#estudos">Ir estudar</a><button class="sec" data-pomo="encerrar">Encerrar Pomodoro</button></div>
      </div>` : `
      <div class="pomo-trava-c" role="alertdialog" aria-labelledby="pomo-tt">
        <div class="pomo-trava-ico">${ICONE}</div>
        <h2 id="pomo-tt">Hora de descansar</h2>
        <p>Os estudos voltam em <b class="pomo-vivo">${mmss(restante())}</b>. Aproveite para jogar, alongar ou beber água.</p>
        ${simAberto && location.hash.startsWith('#aws') ? '<p class="pomo-obs">Atenção: o cronômetro do seu simulado continua correndo durante o descanso.</p>' : ''}
        <div class="pomo-acoes"><a class="pri" href="#jogos">Ir jogar</a><button class="sec" data-pomo="pular">Pular descanso</button><button class="link" data-pomo="encerrar">Encerrar Pomodoro</button></div>
      </div>`;
  }

  function painel() {
    const d = $('pomo-dlg'); if (!d.open) return;
    const st = E.dia[hoje()] || { focos: 0, min: 0 };
    const total = durMin(E.fase) * 60000, r = E.espera ? total : restante();
    const L = 2 * Math.PI * 54, frac = E.ativo ? Math.max(0, Math.min(1, 1 - r / total)) : 0;
    const chips = (campo, vals) => vals.map(v => `<button type="button" class="pomo-chip${E.cfg[campo] === v ? ' on' : ''}" data-cfg="${campo}" data-v="${v}">${v} min</button>`).join('');
    $('pomo-corpo').innerHTML = E.ativo ? `
      <div class="pomo-relogio ${E.fase}">
        <svg viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="54" class="f"/><circle cx="64" cy="64" r="54" class="v" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - frac)}" transform="rotate(-90 64 64)"/></svg>
        <div><span>${NOME[E.fase]}${E.resta != null ? ' · pausado' : ''}</span><b class="pomo-vivo">${E.espera ? mmss(total) : mmss(r)}</b><small>${E.fase === 'foco' ? `foco ${(E.feitos % (E.cfg.usarLonga ? E.cfg.cada : 1e9)) + 1}${E.cfg.usarLonga ? ' de ' + E.cfg.cada : ''}` : E.fase === 'longa' ? 'você merece' : 'respira'}</small></div>
      </div>
      <p class="pomo-regra">${E.espera ? `Pronto para ${E.fase === 'foco' ? 'o próximo foco' : 'o descanso'}. Nada fica travado até você começar.` : E.fase === 'foco' ? 'Jogos travados até o descanso.' : 'Estudos travados até o fim do descanso. Jogos liberados.'}</p>
      <div class="pomo-acoes">
        ${E.espera ? `<button class="pri" data-pomo="comecar">Começar ${E.fase === 'foco' ? 'foco' : 'descanso'}</button>`
          : E.resta != null ? '<button class="pri" data-pomo="retomar">Retomar</button>' : '<button class="pri" data-pomo="pausar">Pausar</button>'}
        <button class="sec" data-pomo="pular">${E.fase === 'foco' ? 'Ir para o descanso' : 'Pular descanso'}</button>
        <button class="link" data-pomo="encerrar">Encerrar</button>
      </div>
      <p class="pomo-hoje">Hoje: <b>${st.focos}</b> foco${st.focos === 1 ? '' : 's'} concluído${st.focos === 1 ? '' : 's'} · ${st.min} min de foco</p>` : `
      <p class="pomo-intro">É opcional: use só se quiser. Durante o <b>foco</b> os jogos ficam travados; no <b>descanso</b> os estudos ficam travados e os jogos liberados. Você pode pausar, pular ou encerrar quando quiser.</p>
      <fieldset><legend>Foco</legend><div class="pomo-chips">${chips('foco', [15, 25, 45, 50])}<label class="pomo-num">outro <input type="number" min="1" max="180" data-num="foco" value="${E.cfg.foco}" aria-label="Minutos de foco"></label></div></fieldset>
      <fieldset><legend>Descanso</legend><div class="pomo-chips">${chips('pausa', [5, 10, 15])}<label class="pomo-num">outro <input type="number" min="1" max="60" data-num="pausa" value="${E.cfg.pausa}" aria-label="Minutos de descanso"></label></div></fieldset>
      <label class="pomo-check"><input type="checkbox" data-chk="usarLonga" ${E.cfg.usarLonga ? 'checked' : ''}> <span>Descanso longo de <span class="nw"><input type="number" min="1" max="90" data-num="longa" value="${E.cfg.longa}" aria-label="Minutos do descanso longo"> min</span> a cada <span class="nw"><input type="number" min="2" max="10" data-num="cada" value="${E.cfg.cada}" aria-label="Focos até o descanso longo"> focos</span></span></label>
      <label class="pomo-check"><input type="checkbox" data-chk="auto" ${E.cfg.auto ? 'checked' : ''}> Começar a próxima etapa sozinho</label>
      <label class="pomo-check"><input type="checkbox" data-chk="som" ${E.cfg.som ? 'checked' : ''}> Som e vibração ao trocar de etapa</label>
      <div class="pomo-acoes"><button class="pri" data-pomo="iniciar">Começar foco de ${E.cfg.foco} min</button></div>
      <p class="pomo-hoje">Hoje: <b>${st.focos}</b> foco${st.focos === 1 ? '' : 's'} concluído${st.focos === 1 ? '' : 's'} · ${st.min} min de foco</p>`;
  }

  function tudo() { botao(); titulo(); trava(); painel(); }
  function tick() {
    if (alcancar()) { tudo(); return; }
    if (!E.ativo) return;
    botao(); titulo();
    const txt = E.espera ? mmss(durMin(E.fase) * 60000) : mmss(restante());
    document.querySelectorAll('.pomo-vivo').forEach(el => { el.textContent = txt; });
    const v = document.querySelector('.pomo-relogio .v');
    if (v && !E.espera) { const L = 2 * Math.PI * 54, tot = durMin(E.fase) * 60000; v.setAttribute('stroke-dashoffset', L * Math.max(0, Math.min(1, restante() / tot))); }
  }

  // ---------- eventos ----------
  document.addEventListener('click', e => {
    if (e.target.closest('#pomo-btn')) { const d = $('pomo-dlg'); d.showModal(); painel(); return; }
    if (e.target.closest('#pomo-fechar')) { $('pomo-dlg').close(); return; }
    const c = e.target.closest('[data-cfg]');
    if (c) { E.cfg[c.dataset.cfg] = +c.dataset.v; salvar(); painel(); return; }
    const b = e.target.closest('[data-pomo]'); if (!b) return;
    const acao = b.dataset.pomo;
    if (acao === 'iniciar') { iniciar(); avisar(`Foco de ${E.cfg.foco} min começou. Bons estudos!`); $('pomo-dlg').close(); }
    else if (acao === 'comecar') comecarEtapa();
    else if (acao === 'pausar') pausar();
    else if (acao === 'retomar') retomar();
    else if (acao === 'pular') pular();
    else if (acao === 'encerrar') encerrar();
  });
  document.addEventListener('change', e => {
    const n = e.target.closest?.('[data-num]'), k = e.target.closest?.('[data-chk]');
    if (n) { const v = Math.round(+n.value); if (v >= +n.min && v <= +n.max) { E.cfg[n.dataset.num] = v; salvar(); painel(); } else n.value = E.cfg[n.dataset.num]; }
    if (k) { E.cfg[k.dataset.chk] = k.checked; salvar(); }
  });
  $('pomo-dlg').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  addEventListener('hashchange', () => setTimeout(trava));
  addEventListener('caderno:remoto', e => {
    if (e.detail.chave !== CHAVE) return;
    E = Object.assign(structuredClone(PADRAO), U.carregar(CHAVE, {})); E.cfg = Object.assign({}, PADRAO.cfg, E.cfg);
    tudo();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  P.pomodoro = { travado, estado: () => E };
  alcancar(); setTimeout(tudo); setInterval(tick, 1000);
}
