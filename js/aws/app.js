// AWS Cloud Practitioner: painel, trilha, treino, simulado, cartas e conquistas (com XP, níveis e missões).
{
  const P = window.Plataforma, A = P.aws, U = P.U;
  const $ = id => document.getElementById(id);
  const esc = U.esc;
  const CHAVE = 'caderno.aws.v1';

  // ---------- dados derivados ----------
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'q' + (h >>> 0).toString(36); };
  A.questoes.forEach(q => { q.id = hash(q.t); q.d = +q.l[0]; q.multi = q.c.length > 1; });
  const Q = Object.fromEntries(A.questoes.map(q => [q.id, q]));
  const licao = id => A.licoes.find(l => l.id === id);
  const dom = n => A.dominios.find(d => d.n === n);
  // cartas de memorização: geradas das tabelas das lições
  const CARTAS = [];
  {
    const div = document.createElement('div');
    A.licoes.forEach(l => {
      div.innerHTML = l.html;
      div.querySelectorAll('.aws-tab tbody tr').forEach(tr => {
        const [a, b] = [...tr.children].map(td => td.textContent.trim());
        if (a && b) CARTAS.push({ id: hash(l.id + a), d: l.d, l: l.id, frente: a, verso: b });
      });
    });
  }

  // ---------- estado salvo ----------
  const novo = () => ({ xp: 0, hist: {}, dom: { 1: [], 2: [], 3: [], 4: [] }, respondidas: 0, acertos: 0, melhorCombo: 0,
    licoes: {}, dias: [], missoes: null, conquistas: {}, simulados: [], cartas: {}, cartasRevisadas: 0, sim: null, dataProva: '', tempo: {} });
  let S = Object.assign(novo(), U.carregar(CHAVE, {}));
  const salvar = () => U.guardar(CHAVE, S);
  let combo = 0;

  // ---------- tempo de estudo (só conta com o curso aberto e você ativa) ----------
  let ultimaAcao = Date.now(), acumulado = 0;
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, () => { ultimaAcao = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    const parado = Date.now() - ultimaAcao > (sub === 'simulado' ? 300000 : 180000);
    if ($('aws').hidden || document.visibilityState !== 'visible' || parado) return;
    acumulado += 15;
    if (acumulado >= 60) {
      const h = hoje(); S.tempo[h] = (S.tempo[h] || 0) + acumulado; acumulado = 0;
      const dias = Object.keys(S.tempo).sort(); dias.slice(0, -60).forEach(d => delete S.tempo[d]);
      salvar();
    }
  }, 15000);

  // ---------- progresso do curso e estimativa de conclusão ----------
  const META_SIM = 2; // fechar o curso = passar em 2 simulados completos
  function curso() {
    const L = A.licoes, nq = A.questoes.length;
    const lidas = L.filter(l => S.licoes[l.id]?.lida).length;
    const quizzes = L.filter(l => (S.licoes[l.id]?.quiz || 0) >= 4).length;
    const vistas = A.questoes.filter(q => S.hist[q.id]).length;
    const aprov = Math.min(META_SIM, S.simulados.filter(x => x.nota >= 700).length);
    const pct = .3 * lidas / L.length + .15 * quizzes / L.length + .35 * vistas / nq + .2 * aprov / META_SIM;
    // minutos que ainda faltam: leitura + mini-quizzes + questões novas + simulados com revisão
    const leitura = L.filter(l => !S.licoes[l.id]?.lida).reduce((a, l) => a + l.min, 0);
    const falta = leitura + (L.length - quizzes) * 5 + (nq - vistas) * 1.5 + (META_SIM - aprov) * 100;
    // ritmo: média por dia nas últimas 2 semanas
    let total = 0, d = hoje();
    for (let i = 0; i < 14; i++) { total += (S.tempo[d] || 0) / 60; d = diaAnterior(d); }
    const medido = total >= 20;
    const porDia = medido ? Math.max(5, total / 14) : 30;
    const diasFalta = Math.ceil(falta / porDia);
    return { pct: Math.min(1, pct), lidas, quizzes, vistas, aprov, nl: L.length, nq, leitura, falta: Math.round(falta), porDia: Math.round(porDia), medido, diasFalta, hojeMin: Math.round(((S.tempo[hoje()] || 0) + acumulado) / 60), totalMin: Math.round(Object.values(S.tempo).reduce((a, b) => a + b, 0) / 60) };
  }
  const fmtMin = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') + ' min' : ''}`;
  const dataEm = dias => { const x = new Date(); x.setDate(x.getDate() + dias); return x.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  function cursoHTML() {
    const c = curso(), pc = Math.round(c.pct * 100);
    const diasProva = S.dataProva ? Math.ceil((new Date(S.dataProva + 'T12:00') - new Date()) / 864e5) : null;
    let tempo;
    if (c.pct >= 1) tempo = '<b>Curso concluído!</b> Agora mantenha a forma com um simulado por semana até a prova.';
    else {
      tempo = `Falta cerca de <b>${fmtMin(c.falta)}</b> de estudo. ${c.medido ? `No seu ritmo atual (<b>${c.porDia} min por dia</b>, média das últimas 2 semanas)` : 'Estudando <b>30 minutos por dia</b>'}, você conclui em <b>${c.diasFalta} dia${c.diasFalta > 1 ? 's' : ''}</b>, por volta de <b>${dataEm(c.diasFalta)}</b>.`;
      if (diasProva > 0) {
        const precisa = Math.ceil(c.falta / diasProva);
        tempo += c.diasFalta <= diasProva ? ` Dá tempo de terminar antes da prova, com ${diasProva - c.diasFalta} dia${diasProva - c.diasFalta === 1 ? '' : 's'} de folga para revisar.` : ` Para terminar antes da prova (em ${diasProva} dias), estude cerca de <b>${precisa} min por dia</b>.`;
      }
      if (!c.medido) tempo += ' A estimativa se ajusta ao seu ritmo conforme você estuda.';
    }
    return `
        <section class="aws-card aws-curso">
          <div class="aws-curso-top"><h2>Progresso do curso</h2><b class="aws-curso-pct">${pc}%</b></div>
          <div class="aws-barra grossa" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}" aria-label="Progresso do curso"><i style="width:${pc}%"></i></div>
          <div class="aws-curso-itens">
            <div><b>${c.lidas}/${c.nl}</b><span>lições estudadas</span></div>
            <div><b>${c.quizzes}/${c.nl}</b><span>mini-quizzes com 4+ acertos</span></div>
            <div><b>${c.vistas}/${c.nq}</b><span>questões do banco respondidas</span></div>
            <div><b>${c.aprov}/${META_SIM}</b><span>simulados com 700+</span></div>
          </div>
          <p class="aws-curso-tempo"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg><span>${tempo}</span></p>
          <p class="aws-mini">Tempo estudado: hoje ${fmtMin(c.hojeMin)} · total ${fmtMin(c.totalMin)}. Só conta enquanto o curso está aberto e você está ativa nele.</p>
        </section>`;
  }

  // ---------- datas ----------
  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const diaAnterior = s => { const [y, m, d] = s.split('-').map(Number); const x = new Date(y, m - 1, d - 1); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  function sequencia() {
    const dias = new Set(S.dias); let d = hoje(), n = 0;
    if (!dias.has(d)) d = diaAnterior(d);
    while (dias.has(d)) { n++; d = diaAnterior(d); }
    return n;
  }
  const marcarDia = () => { const h = hoje(); if (!S.dias.includes(h)) { S.dias.push(h); S.dias = S.dias.slice(-400); } };

  // ---------- níveis ----------
  const NIVEIS = [[0, 'Garoa'], [150, 'Nuvenzinha'], [400, 'Cúmulo'], [800, 'Estrato'], [1300, 'Nimbo'], [2000, 'Cirro'], [2900, 'Cúmulo-nimbo'], [4000, 'Arco-íris'], [5300, 'Estratosfera'], [7000, 'Cloud Practitioner']];
  function nivel(xp = S.xp) {
    let i = 0; while (i + 1 < NIVEIS.length && xp >= NIVEIS[i + 1][0]) i++;
    const ini = NIVEIS[i][0], prox = NIVEIS[i + 1] ? NIVEIS[i + 1][0] : null;
    return { n: i + 1, nome: NIVEIS[i][1], ini, prox, pct: prox ? (xp - ini) / (prox - ini) : 1 };
  }

  // ---------- maestria e prontidão ----------
  function maestria(n) {
    const r = S.dom[n] || []; if (!r.length) return 0;
    const acc = r.filter(Boolean).length / r.length;
    return acc * Math.min(1, r.length / 20); // precisa de volume para valer 100%
  }
  const prontidao = () => A.dominios.reduce((s, d) => s + d.peso / 100 * maestria(d.n), 0);
  const notaEstimada = p => Math.round(100 + 900 * p);
  const dominioFraco = () => A.dominios.map(d => ({ n: d.n, m: maestria(d.n) - d.peso / 1000 })).sort((a, b) => a.m - b.m)[0].n;

  // ---------- missões do dia ----------
  const MISSOES = {
    q10: { txt: 'Responda 10 questões', meta: 10, xp: 40 },
    ok8: { txt: 'Acerte 8 questões', meta: 8, xp: 40 },
    licao: { txt: 'Estude 1 lição da trilha', meta: 1, xp: 30 },
    cartas: { txt: 'Revise 15 cartas', meta: 15, xp: 30 },
    combo5: { txt: 'Acerte 5 seguidas', meta: 5, xp: 50 },
    fraco: { txt: 'Faça um treino do seu ponto fraco', meta: 1, xp: 40 }
  };
  function missoesHoje() {
    if (!S.missoes || S.missoes.data !== hoje()) {
      const outras = ['ok8', 'licao', 'cartas', 'combo5', 'fraco'];
      let s = [...hoje()].reduce((a, c) => a + c.charCodeAt(0), 0);
      const pick = () => { s = (s * 16807) % 2147483647; return outras.splice(s % outras.length, 1)[0]; };
      S.missoes = { data: hoje(), lista: ['q10', pick(), pick()], prog: {}, feitas: [] };
    }
    return S.missoes;
  }
  function progredir(id, valor, absoluto) {
    const m = missoesHoje(); if (!m.lista.includes(id) || m.feitas.includes(id)) return;
    m.prog[id] = absoluto ? Math.max(m.prog[id] || 0, valor) : (m.prog[id] || 0) + valor;
    if (m.prog[id] >= MISSOES[id].meta) { m.feitas.push(id); ganharXP(MISSOES[id].xp, 'Missão concluída: ' + MISSOES[id].txt); }
  }

  // ---------- conquistas ----------
  const CONQ = [
    ['primeira', 'Primeiro passo', 'Responda sua primeira questão', () => S.respondidas >= 1],
    ['licao1', 'Caderno aberto', 'Conclua uma lição da trilha', () => Object.values(S.licoes).some(l => l.lida)],
    ['trilha', 'Trilha completa', 'Conclua todas as lições da trilha', () => A.licoes.every(l => S.licoes[l.id]?.lida)],
    ['cem', 'Cem na conta', 'Responda 100 questões', () => S.respondidas >= 100],
    ['quinhentas', 'Maratonista', 'Responda 500 questões', () => S.respondidas >= 500],
    ['combo10', 'Em chamas', 'Acerte 10 questões seguidas', () => S.melhorCombo >= 10],
    ['seq3', 'Constância', 'Estude 3 dias seguidos', () => sequencia() >= 3],
    ['seq7', 'Semana perfeita', 'Estude 7 dias seguidos', () => sequencia() >= 7],
    ['sim1', 'Primeiro simulado', 'Termine um simulado completo', () => S.simulados.length >= 1],
    ['aprovada', 'Aprovação', 'Tire 700 ou mais em um simulado', () => S.simulados.some(s => s.nota >= 700)],
    ['nota900', 'Nota de ouro', 'Tire 900 ou mais em um simulado', () => S.simulados.some(s => s.nota >= 900)],
    ['dominio', 'Especialista', 'Chegue a 80% de maestria em um domínio', () => A.dominios.some(d => maestria(d.n) >= .8)],
    ['todos', 'Prontidão total', 'Chegue a 80% de maestria em todos os domínios', () => A.dominios.every(d => maestria(d.n) >= .8)],
    ['cartas100', 'Memória de elefante', 'Revise 100 cartas', () => S.cartasRevisadas >= 100],
    ['nivel5', 'Nimbo', 'Chegue ao nível 5', () => nivel().n >= 5]
  ];
  function verificarConquistas() {
    CONQ.forEach(([id, nome, , ok]) => {
      if (!S.conquistas[id] && ok()) { S.conquistas[id] = hoje(); fila.push({ t: 'Conquista desbloqueada', m: nome, festa: true }); }
    });
  }

  // ---------- XP e avisos ----------
  const fila = [];
  function ganharXP(n, motivo) {
    const antes = nivel().n; S.xp += n; marcarDia();
    fila.push({ t: `+${n} XP`, m: motivo || '' });
    const depois = nivel();
    if (depois.n > antes) fila.push({ t: `Nível ${depois.n}!`, m: `Agora você é ${depois.nome}`, festa: true });
  }
  let avisoTimer;
  function mostrarAvisos() {
    verificarConquistas(); salvar(); cabecalho();
    if (!fila.length) return;
    const box = $('aws-pop');
    const itens = fila.splice(0);
    box.innerHTML = itens.map(a => `<div class="aws-pop-i${a.festa ? ' festa' : ''}"><b>${esc(a.t)}</b>${a.m ? `<span>${esc(a.m)}</span>` : ''}</div>`).join('');
    box.hidden = false;
    if (itens.some(a => a.festa)) confete();
    clearTimeout(avisoTimer); avisoTimer = setTimeout(() => { box.hidden = true; }, 3200);
  }
  function confete() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('div'); c.className = 'aws-confete';
    const cores = ['#ff9cc6', '#c8b5ff', '#9fe0c4', '#ffe08a', '#ffc3a0'];
    c.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cores[i % 5]};animation-delay:${Math.random() * .4}s;--r:${Math.random() * 720 - 360}deg"></i>`).join('');
    document.body.appendChild(c); setTimeout(() => c.remove(), 2200);
  }

  // ---------- registrar uma resposta ----------
  function registrar(q, ok, ctx) {
    const h = S.hist[q.id] || (S.hist[q.id] = { a: 0, t: 0 });
    h.t++; if (ok) h.a++; h.ult = ok;
    const r = S.dom[q.d]; r.push(ok); if (r.length > 30) r.shift();
    S.respondidas++; if (ok) S.acertos++;
    marcarDia();
    if (ctx !== 'simulado') {
      combo = ok ? combo + 1 : 0; S.melhorCombo = Math.max(S.melhorCombo, combo);
      ganharXP(ok ? 10 : 2, ok ? (combo >= 3 ? `${combo} seguidas!` : 'Resposta certa') : 'Valeu a tentativa');
      progredir('combo5', combo, true);
    }
    progredir('q10', 1); if (ok) progredir('ok8', 1);
  }

  // ---------- utilidades de questões ----------
  const embaralhar = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const peso = q => { const h = S.hist[q.id]; return (h ? h.a / h.t + h.t * .05 : -.2) + Math.random() * .6; }; // prioriza não vistas e erradas
  const escolher = (pool, n) => [...pool].sort((a, b) => peso(a) - peso(b)).slice(0, n);
  const item = q => ({ id: q.id, ordem: embaralhar(q.o.map((_, i) => i)), resp: [], ok: null });
  const correta = (q, resp) => resp.length === q.c.length && q.c.every(c => resp.includes(c));
  const letra = i => 'ABCDE'[i];

  // ---------- cabeçalho (nível, XP, sequência) ----------
  function cabecalho() {
    const nv = nivel(), seq = sequencia();
    $('aws-nivel').innerHTML = `
      <div class="aws-nv-medalha" aria-hidden="true">${nv.n}</div>
      <div class="aws-nv-txt"><b>Nível ${nv.n} · ${esc(nv.nome)}</b>
        <div class="aws-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(nv.pct * 100)}" aria-label="XP para o próximo nível"><i style="width:${nv.pct * 100}%"></i></div>
        <span>${S.xp} XP${nv.prox ? ` · faltam ${nv.prox - S.xp} para o nível ${nv.n + 1}` : ' · nível máximo'}</span></div>
      <div class="aws-seq${seq ? ' on' : ''}" title="Dias seguidos estudando"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c-4 0-7-2.7-7-6.6 0-3 2-5 3.4-6.7.4 1.6 1.3 2.7 2.4 3.2C10.6 7.4 12.3 4.6 15 3c-.3 2.9.9 4.7 2.3 6.4 1.1 1.4 1.7 2.9 1.7 4.9C19 18.3 16 21 12 21Z"/></svg><b>${seq}</b><span>${seq === 1 ? 'dia' : 'dias'}</span></div>`;
  }

  // ---------- telas ----------
  let sub = 'painel', sessao = null, simTimer = null, cartaAtual = null, cartaVirada = false, filtroCartas = 0;
  const C = () => $('aws-conteudo');

  function anel(p) {
    const r = 52, L = 2 * Math.PI * r;
    return `<svg viewBox="0 0 140 140" class="aws-anel" aria-hidden="true"><circle cx="70" cy="70" r="${r}" class="fundo"/><circle cx="70" cy="70" r="${r}" class="valor" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - p)}" transform="rotate(-90 70 70)"/><line x1="70" y1="10" x2="70" y2="22" class="marca" transform="rotate(${(700 - 100) / 900 * 360} 70 70)"/></svg>`;
  }

  function painel() {
    const p = prontidao(), nota = notaEstimada(p), m = missoesHoje();
    const prox = A.licoes.find(l => !S.licoes[l.id]?.lida);
    const fraco = dom(dominioFraco());
    const dias = S.dataProva ? Math.ceil((new Date(S.dataProva + 'T12:00') - new Date()) / 864e5) : null;
    const ult = S.simulados.slice(-5).reverse();
    C().innerHTML = `
      <div class="aws-painel">${cursoHTML()}
        <section class="aws-card aws-pront">
          <div class="aws-anel-box">${anel(p)}<div class="aws-anel-txt"><b>${Math.round(p * 100)}%</b><span>prontidão</span></div></div>
          <div class="aws-pront-txt">
            <h2>${S.respondidas ? (nota >= 700 ? 'Você está na zona de aprovação' : 'Bora chegar aos 700') : 'Sua jornada começa aqui'}</h2>
            <p>Nota estimada hoje: <b>${S.respondidas ? nota : '—'}</b> de 1000. A aprovação é com <b>700</b>. A estimativa usa seus acertos recentes em cada domínio, com o peso de cada um na prova.</p>
            <div class="aws-acoes">
              ${prox ? `<button class="pri" data-acao="licao" data-id="${prox.id}">Continuar trilha: ${esc(prox.id)} ${esc(prox.titulo)}</button>` : `<button class="pri" data-acao="ir" data-sub="simulado">Fazer um simulado</button>`}
              <button class="sec" data-acao="treino" data-modo="fraco">Treinar ponto fraco: ${esc(fraco.nome)}</button>
            </div>
          </div>
        </section>
        <section class="aws-card aws-missoes">
          <h2>Missões de hoje</h2>
          <ul>${m.lista.map(id => { const x = MISSOES[id], v = Math.min(m.prog[id] || 0, x.meta), ok = m.feitas.includes(id); return `<li class="${ok ? 'ok' : ''}"><span class="aws-check" aria-hidden="true">${ok ? '✓' : ''}</span><div><b>${esc(x.txt)}</b><div class="aws-barra"><i style="width:${v / x.meta * 100}%"></i></div></div><span class="aws-xp">${ok ? 'feita' : `${v}/${x.meta} · +${x.xp} XP`}</span></li>`; }).join('')}</ul>
          <p class="aws-mini">As missões mudam todo dia. Estudar um pouco por dia mantém sua sequência acesa.</p>
        </section>
        <section class="aws-card aws-doms">
          <h2>Maestria por domínio</h2>
          ${A.dominios.map(d => { const ms = maestria(d.n), n = (S.dom[d.n] || []).length; return `<div class="aws-dom c-${d.cor}"><div class="aws-dom-top"><b>${d.n}. ${esc(d.nome)}</b><span>${d.peso}% da prova</span></div><div class="aws-barra grossa"><i style="width:${ms * 100}%"></i></div><div class="aws-dom-bx"><span>${n ? `${Math.round(ms * 100)}% · últimas ${n} respostas` : 'Ainda sem respostas'}</span><button class="link" data-acao="treino" data-modo="d${d.n}">Treinar</button></div></div>`; }).join('')}
        </section>
        <section class="aws-card aws-prova">
          <h2>O exame</h2>
          <dl class="aws-fatos"><div><dt>Questões</dt><dd>65</dd></div><div><dt>Tempo</dt><dd>90 min</dd></div><div><dt>Aprovação</dt><dd>700</dd></div><div><dt>Valor</dt><dd>100 USD</dd></div></dl>
          <p class="aws-mini">50 questões valem nota e 15 não contam (e você não sabe quais). Não há desconto por errar: nunca deixe em branco.</p>
          <label class="aws-data" for="aws-data">Data da sua prova</label>
          <div class="aws-data-l"><input type="date" id="aws-data" value="${esc(S.dataProva)}">${dias !== null ? `<span class="aws-falta">${dias > 0 ? `faltam <b>${dias}</b> dia${dias > 1 ? 's' : ''}` : dias === 0 ? '<b>é hoje!</b>' : 'prova já passou'}</span>` : ''}</div>
        </section>
        <section class="aws-card aws-hist">
          <h2>Seus simulados</h2>
          ${ult.length ? `<ul>${ult.map(s => `<li><span>${esc(s.data.split('-').reverse().join('/'))}</span><div class="aws-barra"><i style="width:${(s.nota - 100) / 9}%" class="${s.nota >= 700 ? 'ok' : ''}"></i></div><b class="${s.nota >= 700 ? 'ok' : 'erro'}">${s.nota}</b></li>`).join('')}</ul>` : '<p class="aws-mini">Nenhum simulado ainda. Quando a prontidão passar de 60%, faça o primeiro para treinar o tempo.</p>'}
          <button class="sec" data-acao="ir" data-sub="simulado">${S.sim && !S.sim.fim ? 'Continuar simulado' : 'Novo simulado'}</button>
        </section>
      </div>`;
  }

  function trilha() {
    const c = curso();
    C().innerHTML = `<p class="aws-trilha-resumo"><b>${c.lidas} de ${c.nl} lições estudadas</b> · ${c.leitura ? `${fmtMin(c.leitura)} de leitura restantes` : 'leitura concluída'} · curso ${Math.round(c.pct * 100)}% completo</p><div class="aws-trilha">${A.dominios.map(d => `
      <section class="aws-trilha-dom c-${d.cor}">
        <div class="aws-trilha-cab"><h2>${d.n}. ${esc(d.nome)}</h2><span>${d.peso}% da prova</span></div>
        <ol>${A.licoes.filter(l => l.d === d.n).map(l => { const st = S.licoes[l.id] || {}; return `<li><button class="aws-licao-b${st.lida ? ' lida' : ''}" data-acao="licao" data-id="${l.id}"><span class="aws-licao-n">${st.lida ? '✓' : esc(l.id)}</span><span class="aws-licao-t"><b>${esc(l.titulo)}</b><small>${l.min} min de leitura${st.quiz !== undefined ? ` · mini-quiz ${st.quiz}/5` : ''}</small></span></button></li>`; }).join('')}</ol>
      </section>`).join('')}</div>`;
  }

  function verLicao(id) {
    const l = licao(id), st = S.licoes[id] || {}, d = dom(l.d);
    const i = A.licoes.indexOf(l), ant = A.licoes[i - 1], prox = A.licoes[i + 1];
    sub = 'licao';
    C().innerHTML = `
      <article class="aws-licao">
        <button class="link" data-acao="ir" data-sub="trilha">← Trilha</button>
        <p class="aws-licao-dom c-${d.cor}">Domínio ${d.n} · ${esc(d.nome)}</p>
        <h2>${esc(l.id)} ${esc(l.titulo)}</h2>
        <div class="aws-licao-corpo">${l.html}</div>
        <div class="aws-licao-fim">
          ${st.lida ? '<p class="aws-ok-txt">Lição concluída ✓</p>' : `<button class="pri" data-acao="lida" data-id="${l.id}">Marcar como estudada · +30 XP</button>`}
          <button class="sec" data-acao="treino" data-modo="l${l.id}">Mini-quiz da lição (5 questões)</button>
        </div>
        <nav class="aws-licao-nav">${ant ? `<button class="link" data-acao="licao" data-id="${ant.id}">← ${esc(ant.id)} ${esc(ant.titulo)}</button>` : '<span></span>'}${prox ? `<button class="link" data-acao="licao" data-id="${prox.id}">${esc(prox.id)} ${esc(prox.titulo)} →</button>` : ''}</nav>
      </article>`;
    scrollTo(0, 0);
  }

  function treinoMenu() {
    C().innerHTML = `
      <div class="aws-treino-menu">
        <section class="aws-card"><h2>Treino rápido</h2><p class="aws-mini">10 questões com correção na hora e explicação. As que você nunca viu ou errou aparecem primeiro.</p>
          <div class="aws-opcoes-treino">
            <button class="aws-op c-rosa" data-acao="treino" data-modo="misto"><b>Misturado</b><span>Todos os domínios, com o peso da prova</span></button>
            <button class="aws-op c-pessego" data-acao="treino" data-modo="fraco"><b>Ponto fraco</b><span>${esc(dom(dominioFraco()).nome)}</span></button>
            <button class="aws-op c-lilas" data-acao="treino" data-modo="erradas"><b>Revisar erros</b><span>Questões que você errou da última vez</span></button>
            ${A.dominios.map(d => `<button class="aws-op c-${d.cor}" data-acao="treino" data-modo="d${d.n}"><b>Domínio ${d.n}</b><span>${esc(d.nome)}</span></button>`).join('')}
          </div></section>
        <p class="aws-mini">Banco atual: ${A.questoes.length} questões originais no estilo do exame (múltipla escolha e "escolha 2").</p>
      </div>`;
  }

  function iniciarTreino(modo) {
    let pool = A.questoes, n = 10, titulo = 'Treino misturado', missaoFraco = false;
    if (modo === 'fraco') { const d = dominioFraco(); pool = pool.filter(q => q.d === d); titulo = 'Ponto fraco: ' + dom(d).nome; missaoFraco = true; }
    else if (modo === 'erradas') { pool = pool.filter(q => S.hist[q.id] && S.hist[q.id].ult === false); titulo = 'Revisar erros'; if (!pool.length) { aviso('Nenhuma questão errada para revisar. Ótimo sinal!'); return; } }
    else if (modo[0] === 'd') { const d = +modo[1]; pool = pool.filter(q => q.d === d); titulo = 'Domínio ' + d + ': ' + dom(d).nome; }
    else if (modo[0] === 'l') { const id = modo.slice(1); pool = pool.filter(q => q.l === id); n = 5; titulo = 'Mini-quiz ' + id + ': ' + licao(id).titulo; }
    else { // misto proporcional ao peso
      const qtd = { 1: 2, 2: 3, 3: 4, 4: 1 };
      pool = A.dominios.flatMap(d => escolher(A.questoes.filter(q => q.d === d.n), qtd[d.n]));
      pool = embaralhar(pool);
    }
    const sel = modo === 'misto' ? pool : embaralhar(escolher(pool, Math.min(n, pool.length)));
    sessao = { modo, titulo, itens: sel.map(item), i: 0, conf: false, ganho: S.xp, missaoFraco, licao: modo[0] === 'l' ? modo.slice(1) : null };
    combo = 0; sub = 'quiz'; verQuiz();
  }

  function opcoesHTML(q, it, revelar, simulado) {
    return `<div class="aws-ops" role="${q.multi ? 'group' : 'radiogroup'}">${it.ordem.map((oi, pos) => {
      const sel = it.resp.includes(oi), cert = q.c.includes(oi);
      const cls = ['aws-opcao', sel ? 'sel' : '', revelar && cert ? 'certa' : '', revelar && sel && !cert ? 'errada' : ''].join(' ');
      return `<button class="${cls}" data-acao="${simulado ? 'sim-op' : 'op'}" data-op="${oi}" ${revelar ? 'disabled' : ''} role="${q.multi ? 'checkbox' : 'radio'}" aria-checked="${sel}"><span class="aws-letra">${letra(pos)}</span><span>${esc(q.o[oi])}</span></button>`;
    }).join('')}</div>`;
  }

  function verQuiz() {
    const s = sessao, it = s.itens[s.i], q = Q[it.id], d = dom(q.d);
    const ok = s.conf ? it.ok : null;
    C().innerHTML = `
      <div class="aws-quiz">
        <div class="aws-quiz-top"><button class="link" data-acao="sair-quiz">← Sair</button><b>${esc(s.titulo)}</b><span>${s.i + 1} de ${s.itens.length}</span></div>
        <div class="aws-barra"><i style="width:${(s.i + (s.conf ? 1 : 0)) / s.itens.length * 100}%"></i></div>
        <div class="aws-q c-${d.cor}">
          <p class="aws-q-meta">Domínio ${d.n} · Lição ${esc(q.l)}${combo >= 2 ? ` · <span class="aws-combo">${combo} seguidas</span>` : ''}</p>
          <p class="aws-q-t">${esc(q.t)}</p>
                    ${opcoesHTML(q, it, s.conf)}
          ${s.conf ? `<div class="fb ${ok ? 'ok' : 'erro'}"><b>${ok ? 'Certo!' : 'Não foi dessa vez.'}</b> ${esc(q.e)} <button class="link" data-acao="licao" data-id="${q.l}">Rever a lição ${esc(q.l)}</button></div>` : ''}
          <div class="aws-acoes">${s.conf ? `<button class="pri" data-acao="prox">${s.i + 1 < s.itens.length ? 'Próxima' : 'Ver resultado'}</button>` : `<button class="pri" data-acao="conf" ${it.resp.length === q.c.length ? '' : 'disabled'}>Confirmar</button>`}</div>
        </div>
      </div>`;
  }

  function fimQuiz() {
    const s = sessao, ac = s.itens.filter(i => i.ok).length, tot = s.itens.length;
    if (s.licao) {
      const st = S.licoes[s.licao] || (S.licoes[s.licao] = {});
      const antes = st.quiz; st.quiz = Math.max(st.quiz || 0, ac);
      if (ac === tot && antes !== tot) ganharXP(25, 'Mini-quiz perfeito');
      progredir('licao', 1);
    }
    if (s.missaoFraco) progredir('fraco', 1);
    const ganho = S.xp - s.ganho;
    mostrarAvisos();
    C().innerHTML = `
      <div class="aws-quiz aws-res">
        <div class="aws-res-num"><b>${ac}/${tot}</b><span>acertos</span></div>
        <h2>${ac === tot ? 'Perfeito!' : ac / tot >= .7 ? 'Mandou bem!' : 'Bom treino. Errar aqui é melhor que na prova.'}</h2>
        <p>Você ganhou <b>${ganho} XP</b> neste treino.</p>
        <ul class="aws-res-lista">${s.itens.map(it => { const q = Q[it.id]; return `<li class="${it.ok ? 'ok' : 'erro'}"><span>${it.ok ? '✓' : '✗'}</span><div><p>${esc(q.t)}</p>${it.ok ? '' : `<p class="aws-mini">Resposta: ${q.c.map(c => esc(q.o[c])).join(' + ')}</p>`}</div></li>`; }).join('')}</ul>
        <div class="aws-acoes"><button class="pri" data-acao="treino" data-modo="${esc(s.modo)}">Treinar de novo</button><button class="sec" data-acao="ir" data-sub="painel">Voltar ao painel</button></div>
      </div>`;
    sessao = null;
  }

  // ---------- simulado ----------
  const DIST = { 1: 16, 2: 19, 3: 22, 4: 8 }; // 65 questões com os pesos do exame
  function simuladoMenu() {
    const s = S.sim;
    if (s && !s.fim) return verSim();
    C().innerHTML = `
      <section class="aws-card aws-sim-intro">
        <h2>Simulado completo</h2>
        <p>Igual ao formato da prova: <b>65 questões</b> em <b>90 minutos</b>, sorteadas com o peso de cada domínio (16 · 19 · 22 · 8). Você só vê as respostas no final. Pode marcar questões para revisar e navegar livremente.</p>
        <ul class="aws-lista-dicas"><li>O cronômetro continua mesmo se você fechar o app. Seu progresso fica salvo.</li><li>A nota vai de 100 a 1000 e é uma estimativa: na prova real 15 questões não contam e a escala é ajustada pela AWS.</li><li>Questões de "escolha 2" só contam se as duas estiverem certas.</li></ul>
        <button class="pri" data-acao="sim-novo">Começar simulado</button>
      </section>
      ${S.simulados.length ? `<p class="aws-mini">Melhor nota até agora: <b>${Math.max(...S.simulados.map(x => x.nota))}</b></p>` : ''}`;
  }
  function novoSimulado() {
    const itens = embaralhar(A.dominios.flatMap(d => escolher(A.questoes.filter(q => q.d === d.n), DIST[d.n]))).map(q => ({ ...item(q), marcada: false }));
    S.sim = { inicio: Date.now(), limite: Date.now() + 90 * 60000, itens, i: 0, fim: null };
    salvar(); verSim();
  }
  function tempoTxt(ms) { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  function verSim(confirmar) {
    const s = S.sim; if (!s) return simuladoMenu();
    if (s.fim) return resultadoSim();
    if (Date.now() >= s.limite) return finalizarSim(true);
    sub = 'simulado';
    const it = s.itens[s.i], q = Q[it.id];
    const resp = s.itens.filter(x => x.resp.length).length;
    C().innerHTML = `
      <div class="aws-sim">
        <div class="aws-sim-top">
          <span class="aws-relogio" id="aws-relogio" aria-live="off">${tempoTxt(s.limite - Date.now())}</span>
          <span>${resp} de ${s.itens.length} respondidas</span>
          <button class="sec" data-acao="sim-finalizar">Finalizar</button>
        </div>
        ${confirmar ? `<div class="aws-confirma"><p><b>Finalizar o simulado?</b> ${s.itens.length - resp ? `Ainda há ${s.itens.length - resp} sem resposta (contam como erro).` : 'Todas respondidas.'}</p><button class="pri" data-acao="sim-ok">Sim, ver minha nota</button><button class="link" data-acao="sim-voltar">Continuar respondendo</button></div>` : ''}
        <div class="aws-q">
          <p class="aws-q-meta">Questão ${s.i + 1} de ${s.itens.length}${it.marcada ? ' · <span class="aws-marcada">marcada para revisão</span>' : ''}</p>
          <p class="aws-q-t">${esc(q.t)}</p>
                    ${opcoesHTML(q, it, false, true)}
          <div class="aws-acoes aws-sim-nav">
            <button class="sec" data-acao="sim-ir" data-i="${s.i - 1}" ${s.i ? '' : 'disabled'}>← Anterior</button>
            <button class="link" data-acao="sim-marcar">${it.marcada ? 'Desmarcar revisão' : 'Marcar para revisão'}</button>
            ${s.i + 1 < s.itens.length ? `<button class="pri" data-acao="sim-ir" data-i="${s.i + 1}">Próxima →</button>` : '<button class="pri" data-acao="sim-finalizar">Finalizar</button>'}
          </div>
        </div>
        <details class="aws-grade-q" open><summary>Mapa de questões</summary>
          <div class="aws-mapa">${s.itens.map((x, i) => `<button class="${i === s.i ? 'atual' : ''} ${x.resp.length ? 'aws-r' : ''} ${x.marcada ? 'aws-m' : ''}" data-acao="sim-ir" data-i="${i}" aria-label="Questão ${i + 1}${x.marcada ? ', marcada' : ''}${x.resp.length ? ', respondida' : ''}">${i + 1}</button>`).join('')}</div>
          <p class="aws-mini"><span class="leg aws-r"></span> respondida <span class="leg aws-m"></span> marcada para revisão</p>
        </details>
      </div>`;
    clearInterval(simTimer);
    simTimer = setInterval(() => {
      const el = $('aws-relogio'); if (!el || !S.sim || S.sim.fim) { clearInterval(simTimer); return; }
      const falta = S.sim.limite - Date.now();
      el.textContent = tempoTxt(falta); el.classList.toggle('pouco', falta < 10 * 60000);
      if (falta <= 0) { clearInterval(simTimer); finalizarSim(true); }
    }, 1000);
  }
  function finalizarSim(tempoEsgotado) {
    const s = S.sim; clearInterval(simTimer);
    s.fim = Date.now(); s.tempoEsgotado = !!tempoEsgotado;
    const porDom = {}; let ac = 0;
    s.itens.forEach(it => { const q = Q[it.id]; it.ok = correta(q, it.resp); if (it.ok) ac++; const p = porDom[q.d] || (porDom[q.d] = { a: 0, t: 0 }); p.t++; if (it.ok) p.a++; registrar(q, it.ok, 'simulado'); });
    const nota = Math.round(100 + 900 * ac / s.itens.length);
    s.nota = nota; s.acertos = ac;
    S.simulados.push({ data: hoje(), nota, acertos: ac, total: s.itens.length, porDom, min: Math.round((s.fim - s.inicio) / 60000) });
    ganharXP(100, 'Simulado concluído');
    if (nota >= 700) ganharXP(150, 'Passou no simulado!');
    resultadoSim();
    mostrarAvisos();
  }
  let filtroRev = 'erradas';
  function resultadoSim() {
    const s = S.sim; sub = 'simulado';
    const r = S.simulados[S.simulados.length - 1];
    const lista = s.itens.map((it, i) => ({ it, i, q: Q[it.id] })).filter(x => filtroRev === 'todas' || (filtroRev === 'erradas' ? !x.it.ok : x.it.marcada));
    C().innerHTML = `
      <div class="aws-sim-res">
        <section class="aws-card aws-nota ${s.nota >= 700 ? 'ok' : 'erro'}">
          <div class="aws-nota-n"><b>${s.nota}</b><span>de 1000</span></div>
          <div><h2>${s.nota >= 700 ? 'Você passou neste simulado!' : 'Ainda não passou. Faltaram ' + Math.max(1, Math.ceil((700 - 100) / 900 * s.itens.length) - s.acertos) + ' acertos.'}</h2>
          <p>${s.acertos} de ${s.itens.length} certas · ${r ? r.min : '—'} minutos${s.tempoEsgotado ? ' · tempo esgotado' : ''}</p></div>
        </section>
        <section class="aws-card"><h2>Por domínio</h2>
          ${A.dominios.map(d => { const p = r && r.porDom[d.n] || { a: 0, t: 0 }, pc = p.t ? p.a / p.t : 0; return `<div class="aws-dom c-${d.cor}"><div class="aws-dom-top"><b>${d.n}. ${esc(d.nome)}</b><span>${p.a}/${p.t}</span></div><div class="aws-barra grossa"><i style="width:${pc * 100}%"></i></div></div>`; }).join('')}
          <p class="aws-mini">A prova usa nota compensatória: você não precisa passar em cada domínio, só no total.</p>
        </section>
        <section class="aws-card aws-revisao"><h2>Revisão com explicações</h2>
          <div class="aws-filtros">${[['erradas', 'Erradas'], ['marcadas', 'Marcadas'], ['todas', 'Todas']].map(([k, t]) => `<button class="${filtroRev === k ? 'on' : ''}" data-acao="sim-filtro" data-f="${k}">${t}</button>`).join('')}</div>
          ${lista.length ? lista.map(({ it, i, q }) => `<div class="aws-rev ${it.ok ? 'ok' : 'erro'}"><p class="aws-q-meta">Questão ${i + 1} · Domínio ${q.d} · ${it.ok ? 'certa' : 'errada'}</p><p class="aws-q-t">${esc(q.t)}</p>${opcoesHTML(q, it, true, true)}<div class="fb ${it.ok ? 'ok' : 'erro'}">${esc(q.e)} <button class="link" data-acao="licao" data-id="${q.l}">Rever lição ${esc(q.l)}</button></div></div>`).join('') : '<p class="aws-mini">Nada nesta lista.</p>'}
        </section>
        <div class="aws-acoes"><button class="pri" data-acao="sim-novo">Fazer outro simulado</button><button class="sec" data-acao="ir" data-sub="painel">Voltar ao painel</button></div>
      </div>`;
  }

  // ---------- cartas ----------
  function proximaCarta() {
    const pool = CARTAS.filter(c => !filtroCartas || c.d === filtroCartas);
    const nivelC = c => (S.cartas[c.id] || 0) + Math.random() * 1.5;
    cartaAtual = pool.sort((a, b) => nivelC(a) - nivelC(b))[0]; cartaVirada = false;
  }
  function cartas() {
    if (!cartaAtual || (filtroCartas && cartaAtual.d !== filtroCartas)) proximaCarta();
    const c = cartaAtual, d = dom(c.d);
    const dominadas = CARTAS.filter(x => (S.cartas[x.id] || 0) >= 3).length;
    C().innerHTML = `
      <div class="aws-cartas">
        <div class="aws-filtros">${[0, 1, 2, 3, 4].map(n => `<button class="${filtroCartas === n ? 'on' : ''}" data-acao="cartas-filtro" data-n="${n}">${n ? 'Domínio ' + n : 'Todas'}</button>`).join('')}</div>
        <button class="aws-carta c-${d.cor}${cartaVirada ? ' virada' : ''}" data-acao="virar" aria-live="polite">
          <span class="aws-carta-l">${cartaVirada ? 'Para que serve' : `Domínio ${d.n} · Lição ${esc(c.l)}`}</span>
          <span class="aws-carta-t">${esc(cartaVirada ? c.verso : c.frente)}</span>
          <span class="aws-carta-dica">${cartaVirada ? '' : 'Toque para ver a resposta'}</span>
        </button>
        <div class="aws-acoes aws-cartas-b">${cartaVirada ? '<button class="sec" data-acao="carta" data-v="0">Revisar de novo</button><button class="pri" data-acao="carta" data-v="1">Eu sabia</button>' : '<button class="pri" data-acao="virar">Ver resposta</button>'}</div>
        <p class="aws-mini">${dominadas} de ${CARTAS.length} cartas dominadas (acertou 3 vezes). As que você não sabe voltam mais vezes. Cada carta revisada vale 2 XP.</p>
      </div>`;
  }

  function conquistas() {
    C().innerHTML = `
      <div class="aws-conq">
        <section class="aws-card aws-niveis"><h2>Níveis</h2><ol>${NIVEIS.map(([xp, nome], i) => `<li class="${S.xp >= xp ? 'ok' : ''}"><span>${i + 1}</span><b>${esc(nome)}</b><small>${xp} XP</small></li>`).join('')}</ol></section>
        <section class="aws-card"><h2>Conquistas · ${Object.keys(S.conquistas).length} de ${CONQ.length}</h2>
          <div class="aws-medalhas">${CONQ.map(([id, nome, desc]) => { const ok = S.conquistas[id]; return `<div class="aws-medalha${ok ? ' ok' : ''}"><span class="aws-med-ico" aria-hidden="true">${ok ? '★' : '☆'}</span><b>${esc(nome)}</b><small>${esc(desc)}</small>${ok ? `<em>${esc(ok.split('-').reverse().join('/'))}</em>` : ''}</div>`; }).join('')}</div></section>
        <section class="aws-card"><h2>Números</h2><dl class="aws-fatos"><div><dt>Respondidas</dt><dd>${S.respondidas}</dd></div><div><dt>Acertos</dt><dd>${S.respondidas ? Math.round(S.acertos / S.respondidas * 100) : 0}%</dd></div><div><dt>Melhor sequência</dt><dd>${S.melhorCombo}</dd></div><div><dt>Cartas</dt><dd>${S.cartasRevisadas}</dd></div></dl>
          <button class="link" data-acao="zerar">${zerarConf ? 'Clique de novo para apagar todo o progresso da AWS' : 'Zerar progresso da AWS'}</button></section>
      </div>`;
  }
  let zerarConf = false;

  function aviso(t) { fila.push({ t }); mostrarAvisos(); }

  // ---------- navegação interna ----------
  const ABAS = [['painel', 'Painel', 'aws'], ['trilha', 'Trilha', 'aws-trilha'], ['treino', 'Treino', 'aws-treino'], ['simulado', 'Simulado', 'aws-simulado'], ['cartas', 'Cartas', 'aws-cartas'], ['conquistas', 'Conquistas', 'aws-conquistas']];
  function abas(ativa) {
    $('aws-abas').innerHTML = ABAS.map(([k, t, h]) => `<a href="#${h}" class="${k === ativa ? 'on' : ''}" ${k === ativa ? 'aria-current="page"' : ''}>${t}${k === 'simulado' && S.sim && !S.sim.fim ? ' <i class="aws-ponto" title="Simulado em andamento"></i>' : ''}</a>`).join('');
    const on = $('aws-abas').querySelector('.on'); if (on) $('aws-abas').scrollLeft = on.offsetLeft - 16;
  }
  function mostrar(aba) {
    clearInterval(simTimer);
    sub = aba; sessao = sessao && aba === 'treino' ? sessao : null;
    abas(aba); cabecalho();
    ({ painel, trilha, treino: treinoMenu, simulado: simuladoMenu, cartas, conquistas })[aba]();
  }

  // ---------- cliques ----------
  $('aws').addEventListener('click', e => {
    // clicar na aba que já está no endereço também volta para ela
    const link = e.target.closest('#aws-abas a');
    if (link && link.getAttribute('href') === location.hash) { e.preventDefault(); mostrar(ABAS.find(x => '#' + x[2] === location.hash)[0]); return; }
    const b = e.target.closest('[data-acao]'); if (!b) return;
    const a = b.dataset.acao;
    if (a === 'ir') { const h = b.dataset.sub === 'painel' ? 'aws' : 'aws-' + b.dataset.sub; if (location.hash === '#' + h) mostrar(b.dataset.sub); else location.hash = h; }
    else if (a === 'licao') { abas('trilha'); verLicao(b.dataset.id); }
    else if (a === 'lida') { const st = S.licoes[b.dataset.id] || (S.licoes[b.dataset.id] = {}); if (!st.lida) { st.lida = hoje(); ganharXP(30, 'Lição estudada'); progredir('licao', 1); } mostrarAvisos(); verLicao(b.dataset.id); }
    else if (a === 'treino') { abas('treino'); iniciarTreino(b.dataset.modo); }
    else if (a === 'op' && sessao && !sessao.conf) {
      const it = sessao.itens[sessao.i], q = Q[it.id], oi = +b.dataset.op;
      if (q.multi) { it.resp = it.resp.includes(oi) ? it.resp.filter(x => x !== oi) : it.resp.length < q.c.length ? [...it.resp, oi] : it.resp; }
      else it.resp = [oi];
      verQuiz();
    }
    else if (a === 'conf' && sessao) { const it = sessao.itens[sessao.i], q = Q[it.id]; it.ok = correta(q, it.resp); sessao.conf = true; registrar(q, it.ok, 'treino'); mostrarAvisos(); verQuiz(); }
    else if (a === 'prox' && sessao) { if (sessao.i + 1 < sessao.itens.length) { sessao.i++; sessao.conf = false; verQuiz(); } else fimQuiz(); }
    else if (a === 'sair-quiz') { sessao = null; mostrar('treino'); }
    else if (a === 'sim-novo') { novoSimulado(); abas('simulado'); }
    else if (a === 'sim-op' && S.sim && !S.sim.fim) {
      const it = S.sim.itens[S.sim.i], q = Q[it.id], oi = +b.dataset.op;
      if (q.multi) { it.resp = it.resp.includes(oi) ? it.resp.filter(x => x !== oi) : it.resp.length < q.c.length ? [...it.resp, oi] : it.resp; }
      else it.resp = [oi];
      salvar(); verSim();
    }
    else if (a === 'sim-ir') { const i = +b.dataset.i; if (S.sim && i >= 0 && i < S.sim.itens.length) { S.sim.i = i; salvar(); verSim(); const q = C().querySelector('.aws-q'); if (q && q.getBoundingClientRect().top < 0) q.scrollIntoView({ block: 'start' }); } }
    else if (a === 'sim-marcar') { const it = S.sim.itens[S.sim.i]; it.marcada = !it.marcada; salvar(); verSim(); }
    else if (a === 'sim-finalizar') verSim(true);
    else if (a === 'sim-voltar') verSim();
    else if (a === 'sim-ok') { finalizarSim(false); abas('simulado'); }
    else if (a === 'sim-filtro') { filtroRev = b.dataset.f; resultadoSim(); }
    else if (a === 'virar') { cartaVirada = !cartaVirada; cartas(); }
    else if (a === 'carta') {
      const v = +b.dataset.v; S.cartas[cartaAtual.id] = v ? Math.min(5, (S.cartas[cartaAtual.id] || 0) + 1) : 0;
      S.cartasRevisadas++; ganharXP(2, v ? 'Carta dominada' : 'Carta revisada'); progredir('cartas', 1);
      proximaCarta(); mostrarAvisos(); cartas();
    }
    else if (a === 'cartas-filtro') { filtroCartas = +b.dataset.n; proximaCarta(); cartas(); }
    else if (a === 'zerar') { if (zerarConf) { S = novo(); salvar(); zerarConf = false; mostrar('painel'); } else { zerarConf = true; conquistas(); setTimeout(() => { zerarConf = false; }, 5000); } }
  });
  $('aws').addEventListener('change', e => {
    if (e.target.id === 'aws-data') { S.dataProva = e.target.value; salvar(); painel(); }
  });
  // atalhos de teclado no treino e no simulado: A–E escolhem, Enter confirma
  addEventListener('keydown', e => {
    if ($('aws').hidden || $('aws').inert || e.target.matches?.('input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toUpperCase();
    const ops = [...C().querySelectorAll('.aws-ops:not(:has(button[disabled])) .aws-opcao')];
    if ('ABCDE'.includes(k) && k.length === 1 && ops['ABCDE'.indexOf(k)]) { e.preventDefault(); ops['ABCDE'.indexOf(k)].click(); }
    else if (e.key === 'Enter') { const b = C().querySelector('[data-acao="conf"]:not([disabled]),[data-acao="prox"]'); if (b && e.target.tagName !== 'BUTTON') { e.preventDefault(); b.click(); } }
  });

  // chamado pelas rotas
  // progresso vindo do outro aparelho (notebook ou celular)
  addEventListener('caderno:remoto', e => {
    if (e.detail.chave !== CHAVE) return;
    S = Object.assign(novo(), U.carregar(CHAVE, {}));
    if ($('aws').hidden) return;
    if (sub === 'quiz' || sub === 'licao') { abas(sub === 'quiz' ? 'treino' : 'trilha'); cabecalho(); }
    else mostrar(sub);
  });

  P.awsApp = {
    mostrar(hashSub) { const aba = hashSub || 'painel'; if (sub === 'quiz' && sessao && aba === 'treino') { abas('treino'); verQuiz(); return; } mostrar(ABAS.some(x => x[0] === aba) ? aba : 'painel'); },
    sair() { clearInterval(simTimer); },
    resumo() { const p = prontidao(), c = curso(); return { prontidao: p, nivel: nivel(), seq: sequencia(), respondidas: S.respondidas, nota: notaEstimada(p), curso: c.pct, diasFalta: c.diasFalta, iniciado: S.respondidas > 0 || c.lidas > 0 }; }
  };
}
