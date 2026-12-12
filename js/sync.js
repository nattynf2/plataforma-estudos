// Sincroniza o progresso com a nuvem quando o app é aberto pelo link do Claude:
// cada pessoa tem uma área privada (data/users/<id>/) e notebook e celular veem o mesmo progresso.
// Fora do Claude (site do GitHub), tudo continua salvo só no aparelho.
{
  const U = window.Plataforma.U;
  const CHAVES = { 'caderno.porcentagem.v1': 'porcentagem', 'caderno.cobrinha.v1': 'cobrinha', 'caderno.aws.v1': 'aws', 'caderno.pomodoro.v1': 'pomodoro', 'caderno.quiz.v1': 'quiz', 'caderno.advento.v1': 'advento', 'caderno.digitar.v1': 'digitar' };
  const META = 'caderno.sync.meta';
  const guardarLocal = U.guardar;
  const meta = U.carregar(META, {}); // chave -> momento da última alteração
  let col = null, estado = 'local';
  const timers = {}, enviando = {}, pendente = {}, enviado = {}, conectado = {};

  // toda gravação passa a marcar a hora e agendar o envio
  U.guardar = (chave, valor) => {
    guardarLocal(chave, valor);
    if (CHAVES[chave]) { meta[chave] = Date.now(); guardarLocal(META, meta); agendar(chave); }
  };

  const el = () => document.getElementById('nuvem');
  const TXT = { sinc: 'Sincronizando…', ok: 'Salvo na nuvem', erro: 'Sem conexão: salvo aqui e envia depois', local: '' };
  function status(s) {
    estado = s; const e = el(); if (!e) return;
    e.hidden = !TXT[s]; e.className = 'nuvem ' + s; e.title = TXT[s];
    e.querySelector('span').textContent = TXT[s];
  }

  function agendar(chave) { if (!col) return; clearTimeout(timers[chave]); timers[chave] = setTimeout(() => enviar(chave), 1200); }

  async function enviar(chave, tentativa = 0) {
    if (!col || !conectado[chave]) return;
    clearTimeout(timers[chave]);
    const t = meta[chave];
    if (!t || enviado[chave] === t) return;
    if (enviando[chave]) { pendente[chave] = true; return; }
    enviando[chave] = true; status('sinc');
    try {
      const v = JSON.stringify(U.carregar(chave, null));
      await col.doc(CHAVES[chave]).set({ t, v });
      enviado[chave] = t; status('ok');
    } catch (e) {
      status('erro');
      if (e?.code === 'unavailable' && tentativa < 3) setTimeout(() => enviar(chave, tentativa + 1), 2000 + Math.random() * 3000);
    } finally {
      enviando[chave] = false;
      if (pendente[chave]) { pendente[chave] = false; enviar(chave); }
    }
  }

  function receber(chave, snap) {
    if (snap.metadata.hasPendingWrites) return;
    if (!snap.metadata.fromCache) conectado[chave] = true;
    const local = meta[chave] || 0;
    if (!snap.exists) { if (conectado[chave] && local) enviar(chave); else if (conectado[chave]) status('ok'); return; }
    const d = snap.data(), t = +d.t || 0;
    if (t > local) {
      let valor; try { valor = JSON.parse(d.v); } catch (e) { return; }
      if (valor == null || typeof valor !== 'object') return;
      guardarLocal(chave, valor); meta[chave] = t; enviado[chave] = t; guardarLocal(META, meta);
      dispatchEvent(new CustomEvent('caderno:remoto', { detail: { chave } }));
    } else if (t < local && conectado[chave]) enviar(chave);
    if (conectado[chave] && estado !== 'erro') status('ok');
  }

  async function iniciar() {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    status('sinc');
    const espera = setTimeout(() => { if (estado === 'sinc') status('erro'); }, 10000);
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      const id = db && user ? await user.id() : null;
      if (!id) { clearTimeout(espera); status('local'); return; }
      col = db.collection('data/users/' + id);
      Object.keys(CHAVES).forEach(chave => {
        col.doc(CHAVES[chave]).onSnapshot(
          snap => { clearTimeout(espera); receber(chave, snap); },
          () => { clearTimeout(espera); status('erro'); });
      });
    } catch (e) { clearTimeout(espera); status('erro'); }
  }

  // ao sair ou trocar de aba, envia o que estiver pendente
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') Object.keys(CHAVES).forEach(k => { if (timers[k]) enviar(k); }); });
  addEventListener('online', () => Object.keys(CHAVES).forEach(k => enviar(k)));

  window.Plataforma.sync = { estado: () => estado };
  if (document.readyState === 'complete') iniciar(); else addEventListener('load', iniciar);
}
