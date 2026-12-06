{
  const { U, modulos } = window.Plataforma;
  const $ = id => document.getElementById(id);
  const mod = modulos.porcentagem;
  const CHAVE = 'caderno.porcentagem.v1';

  const salvo = U.carregar(CHAVE, {});
  const st = {
    topico: salvo.topico || 'de',
    modo: 'praticar',
    stats: salvo.stats || {},
    hist: salvo.hist || [],
    seq: 0,
    ex: null,
    lista: []
  };
  const guardar = () => U.guardar(CHAVE, { topico: st.topico, stats: st.stats, hist: st.hist.slice(0, 8) });
  const topicoAtual = () => mod.topicos.find(t => t.id === st.topico) || mod.topicos[0];
  const nomeTopico = id => (mod.topicos.find(t => t.id === id) || {}).nome || '';
  const semTags = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
  const fmtResp = (v, unid) => unid === 'R$' ? U.reais(v) : unid === '%' ? U.pct(v) : U.num(v) + (unid ? ' ' + unid : '');

  function registrar(ex, certo, digitado) {
    const id = ex.topico || st.topico;
    const s = st.stats[id] || (st.stats[id] = { a: 0, t: 0 });
    s.t++; if (certo) s.a++;
    st.seq = certo ? st.seq + 1 : 0;
    st.hist.unshift({ e: semTags(ex.enun).slice(0, 90), r: digitado, c: fmtResp(ex.resp, ex.unid), ok: certo });
    st.hist = st.hist.slice(0, 8);
    guardar(); placar(); progresso();
  }

  // ---------- grade de 100 quadradinhos ----------
  function grade(g) {
    const az = Math.max(0, Math.min(100, g.azul || 0)), la = Math.max(0, Math.min(100 - Math.ceil(az), g.laranja || 0));
    let h = '';
    for (let i = 0; i < 100; i++) {
      if (i < Math.floor(az)) h += '<i class="on"></i>';
      else if (i < az) h += `<i class="part" style="--f:${(az - i) * 100}%"></i>`;
      else if (i >= Math.ceil(az) && i < Math.ceil(az) + la) h += '<i class="extra"></i>';
      else h += '<i></i>';
    }
    $('grade').innerHTML = h;
    $('grade-leg').innerHTML = `<b>${U.esc(g.grande)}</b>${U.esc(g.legenda)}`;
  }

  // ---------- campo de resposta ----------
  const campo = (id, unid) =>
    `<label class="campo" for="${id}">${unid === 'R$' ? '<span>R$</span>' : ''}<input id="${id}" inputmode="decimal" autocomplete="off" placeholder="Sua resposta">${unid && unid !== 'R$' ? `<span>${U.esc(unid)}</span>` : ''}</label>`;
  const passos = ex => `<ol class="passos">${ex.passos.map(p => `<li>${p}</li>`).join('')}</ol>`;

  // ---------- modo praticar ----------
  function novoExercicio() {
    const t = topicoAtual();
    st.ex = { ...t.gerar(), tentativas: 0, contou: false, resolvido: false };
    if (!st.ex.topico && t.id !== 'misto') st.ex.topico = t.id;
    const ex = st.ex;
    $('cartao').innerHTML = `
      <div class="etq"><span>${U.esc(nomeTopico(ex.topico))}</span><span id="seq">${st.seq > 1 ? st.seq + ' acertos seguidos' : ''}</span></div>
      <p class="enun">${ex.enun}</p>
      <form class="resp" id="form-resp" novalidate>
        ${campo('resposta', ex.unid)}
        <button class="pri" type="submit">Verificar</button>
      </form>
      <div class="acoes">
        <button class="sec" id="b-dica" type="button">Dica</button>
        <button class="sec" id="b-prox" type="button">Próximo exercício</button>
        <button class="link" id="b-ver" type="button">Ver resolução</button>
      </div>
      <div id="fb" aria-live="polite"></div>`;
    grade(ex.grade);
    $('form-resp').addEventListener('submit', e => { e.preventDefault(); verificar(); });
    $('b-dica').addEventListener('click', () => { $('fb').innerHTML = `<div class="fb dica"><b>Dica:</b> ${U.esc(ex.dica)}</div>`; $('resposta').focus(); });
    $('b-prox').addEventListener('click', () => { novoExercicio(); $('resposta').focus(); });
    $('b-ver').addEventListener('click', () => {
      if (!ex.contou) { ex.contou = true; registrar(ex, false, '—'); }
      revelar(false);
    });
  }

  function revelar(certo) {
    const ex = st.ex;
    ex.resolvido = true;
    if (ex.gradeFinal) grade(ex.gradeFinal);
    $('fb').innerHTML = certo
      ? `<div class="fb ok"><b>Certo! ${U.esc(fmtResp(ex.resp, ex.unid))}</b>${passos(ex)}</div>`
      : `<div class="fb erro"><b>Resposta: ${U.esc(fmtResp(ex.resp, ex.unid))}</b>${passos(ex)}</div>`;
    $('b-prox').className = 'pri';
    $('b-prox').focus();
  }

  function verificar() {
    const ex = st.ex, inp = $('resposta'), cx = inp.parentElement;
    if (ex.resolvido) { novoExercicio(); $('resposta').focus(); return; }
    const v = U.lerNumero(inp.value);
    if (v === null) { $('fb').innerHTML = '<div class="fb dica">Digite sua resposta antes de verificar.</div>'; return; }
    if (Number.isNaN(v)) { $('fb').innerHTML = '<div class="fb erro">Não entendi esse número. Use só algarismos e, se precisar, vírgula: 12,5</div>'; return; }
    const certo = U.igual(v, ex.resp);
    ex.tentativas++;
    if (!ex.contou) { ex.contou = true; registrar(ex, certo, inp.value.trim()); }
    cx.classList.remove('ok', 'erro');
    cx.classList.add(certo ? 'ok' : 'erro');
    if (certo) {
      const c = $('cartao'); c.classList.remove('acertou'); void c.offsetWidth; c.classList.add('acertou');
      revelar(true);
      $('seq').textContent = st.seq > 1 ? st.seq + ' acertos seguidos' : '';
    } else if (ex.tentativas < 2) {
      $('fb').innerHTML = `<div class="fb erro"><b>Ainda não.</b> Confira a conta e tente de novo. Se quiser, peça uma dica.</div>`;
      inp.select();
    } else {
      revelar(false);
    }
  }

  // ---------- modo lista ----------
  function novaLista() {
    const t = topicoAtual();
    st.lista = Array.from({ length: 10 }, () => {
      const ex = t.gerar();
      if (!ex.topico) ex.topico = t.id;
      return ex;
    });
    st.listaCorrigida = false;
    $('lista-info').textContent = `10 exercícios de ${t.id === 'misto' ? 'todos os tópicos' : t.nome.toLowerCase()}. Responda todos e clique em Corrigir tudo.`;
    $('lista').innerHTML = st.lista.map((ex, i) => `
      <li id="q${i}">
        ${t.id === 'misto' ? `<span class="tp">${U.esc(nomeTopico(ex.topico))}</span>` : ''}
        <p class="enun">${ex.enun}</p>
        ${campo('l' + i, ex.unid)}
        <div class="saida" aria-live="polite"></div>
      </li>`).join('');
    $('lista-res').hidden = true;
    $('lista-corrigir').disabled = false;
    st.lista.forEach((_, i) => $('l' + i).addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const prox = $('l' + (i + 1));
      prox ? prox.focus() : $('lista-corrigir').focus();
    }));
  }

  function corrigirLista() {
    if (st.listaCorrigida) return;
    const vazias = st.lista.filter((_, i) => !$('l' + i).value.trim()).length;
    if (vazias && !st.avisou) {
      st.avisou = true;
      $('lista-info').textContent = `Faltam ${vazias} resposta${vazias > 1 ? 's' : ''}. Clique em Corrigir tudo de novo para corrigir assim mesmo.`;
      return;
    }
    st.avisou = false;
    let acertos = 0;
    st.lista.forEach((ex, i) => {
      const inp = $('l' + i), v = U.lerNumero(inp.value);
      const certo = typeof v === 'number' && !Number.isNaN(v) && U.igual(v, ex.resp);
      if (certo) acertos++;
      registrar(ex, certo, inp.value.trim() || '—');
      inp.readOnly = true;
      inp.parentElement.classList.add(certo ? 'ok' : 'erro');
      $('q' + i).classList.add(certo ? 'ok' : 'erro');
      $('q' + i).querySelector('.saida').innerHTML = certo
        ? `<div class="fb ok"><b>Certo!</b></div>`
        : `<div class="fb erro"><b>Resposta: ${U.esc(fmtResp(ex.resp, ex.unid))}</b><details><summary>Ver resolução</summary>${passos(ex)}</details></div>`;
    });
    st.listaCorrigida = true;
    $('lista-corrigir').disabled = true;
    const msg = acertos === 10 ? 'Gabaritou!' : acertos >= 7 ? 'Muito bem.' : acertos >= 4 ? 'Bom caminho. Revise as resoluções dos que errou.' : 'Vale reler a explicação abaixo e tentar uma nova lista.';
    $('lista-res').hidden = false;
    $('lista-res').innerHTML = `<b>${acertos} de 10</b> &nbsp;${msg}`;
    $('lista-info').textContent = 'Lista corrigida.';
    $('lista-res').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ---------- painéis ----------
  function placar() {
    const tot = Object.values(st.stats).reduce((a, s) => ({ a: a.a + s.a, t: a.t + s.t }), { a: 0, t: 0 });
    $('placar').innerHTML = tot.t ? `Acertos <b>${tot.a}</b>/${tot.t} · ${Math.round(tot.a / tot.t * 100)}%` : 'Nenhum exercício feito ainda';
  }

  function progresso() {
    $('prog').innerHTML = mod.topicos.filter(t => t.id !== 'misto').map(t => {
      const s = st.stats[t.id] || { a: 0, t: 0 }, p = s.t ? Math.round(s.a / s.t * 100) : 0;
      return `<div class="pl"><span>${U.esc(t.nome)}</span><span>${s.t ? `${s.a}/${s.t} · ${p}%` : 'não iniciado'}</span><div class="bar"><i style="width:${p}%"></i></div></div>`;
    }).join('');
    $('hist').innerHTML = st.hist.length
      ? st.hist.map(h => `<li><span class="s ${h.ok ? 'ok' : 'erro'}">${h.ok ? '✓' : '✗'}</span><span>${U.esc(h.e)}${h.e.length >= 90 ? '…' : ''}<br><small>Você: ${U.esc(h.r)} · Certo: ${U.esc(h.c)}</small></span></li>`).join('')
      : '<li class="vazio">Suas respostas aparecem aqui.</li>';
  }

  function teoria() {
    const t = topicoAtual();
    $('teoria').innerHTML = t.teoria + (t.atalhos ? `<div class="atalhos">${mod.atalhos.map(([a, b]) => `<div><b>${a}</b><br>${b}</div>`).join('')}</div>` : '');
  }

  function topicos() {
    $('topicos').innerHTML = mod.topicos.map(t => `<button role="tab" id="t-${t.id}" aria-selected="${t.id === st.topico}">${U.esc(t.nome)}</button>`).join('');
    mod.topicos.forEach(t => $('t-' + t.id).addEventListener('click', () => {
      st.topico = t.id; guardar(); topicos(); teoria();
      st.modo === 'praticar' ? novoExercicio() : novaLista();
    }));
  }

  function modo(m) {
    st.modo = m;
    $('modo-praticar').setAttribute('aria-selected', m === 'praticar');
    $('modo-lista').setAttribute('aria-selected', m === 'lista');
    $('vista-praticar').hidden = m !== 'praticar';
    $('vista-lista').hidden = m !== 'lista';
    m === 'praticar' ? novoExercicio() : novaLista();
  }

  $('modo-praticar').addEventListener('click', () => modo('praticar'));
  $('modo-lista').addEventListener('click', () => modo('lista'));
  $('lista-nova').addEventListener('click', novaLista);
  $('lista-corrigir').addEventListener('click', corrigirLista);
  $('zerar').addEventListener('click', () => {
    const b = $('zerar');
    if (b.dataset.conf) { st.stats = {}; st.hist = []; st.seq = 0; guardar(); placar(); progresso(); delete b.dataset.conf; b.textContent = 'Zerar progresso'; }
    else { b.dataset.conf = '1'; b.textContent = 'Clique de novo para confirmar'; setTimeout(() => { delete b.dataset.conf; b.textContent = 'Zerar progresso'; }, 4000); }
  });

  // atalhos do app instalado: ./#lista abre a lista de 10
  const pelaUrl = () => modo(location.hash === '#lista' ? 'lista' : 'praticar');
  addEventListener('hashchange', () => { if (location.hash === '#lista' || location.hash === '#praticar') pelaUrl(); });
  // progresso vindo do outro aparelho
  addEventListener('caderno:remoto', e => {
    if (e.detail.chave !== CHAVE) return;
    const s = U.carregar(CHAVE, {});
    st.stats = s.stats || {}; st.hist = s.hist || [];
    placar(); progresso();
  });
  topicos(); teoria(); placar(); progresso(); pelaUrl();
}
