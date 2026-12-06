// Navegação entre as páginas do app pelo endereço (#inicio, #estudos, #jogos, #porcentagem, #cobrinha).
{
  const { U } = window.Plataforma;
  const $ = id => document.getElementById(id);

  // endereço -> [página, item do menu, título]
  const ROTAS = {
    inicio: ['inicio', 'inicio', 'Caderno: Estudos e Jogos'],
    estudos: ['estudos', 'estudos', 'Caderno: Estudos'],
    jogos: ['jogos', 'jogos', 'Caderno: Jogos'],
    porcentagem: ['app', 'estudos', 'Estudos: Porcentagem'],
    praticar: ['app', 'estudos', 'Estudos: Porcentagem'],
    lista: ['app', 'estudos', 'Estudos: Porcentagem'],
    cobrinha: ['jogo', 'jogos', 'Jogos: Cobrinha']
  };
  const VISTAS = ['inicio', 'estudos', 'jogos', 'app', 'jogo'];
  let atual = null;

  function saudacao() {
    const h = new Date().getHours();
    return h < 5 ? 'Boa noite, coruja!' : h < 12 ? 'Bom dia!' : h < 18 ? 'Boa tarde!' : 'Boa noite!';
  }

  // resumo do progresso nos cartões
  function resumos() {
    const pct = U.carregar('caderno.porcentagem.v1', {});
    const tot = Object.values(pct.stats || {}).reduce((a, s) => ({ a: a.a + s.a, t: a.t + s.t }), { a: 0, t: 0 });
    const txtEst = tot.t
      ? `${tot.t} exercício${tot.t > 1 ? 's' : ''} feito${tot.t > 1 ? 's' : ''} · ${Math.round(tot.a / tot.t * 100)}% de acertos`
      : 'Ainda nenhum exercício. Comece pelo primeiro!';
    const cob = U.carregar('caderno.cobrinha.v1', {});
    const rec = Math.max(cob.classico || 0, cob.pct || 0);
    const txtJog = rec ? `Seu recorde na cobrinha: ${rec} frutinha${rec > 1 ? 's' : ''}` : 'Ainda sem recorde. Bora jogar?';
    $('info-estudos').textContent = txtEst; $('prog-estudos').textContent = txtEst;
    $('info-jogos').textContent = txtJog; $('prog-jogos').textContent = txtJog;
    $('ola').textContent = saudacao() + ' O que vamos fazer hoje?';
  }

  function ir() {
    const chave = location.hash.slice(1);
    const [vista, menu, titulo] = ROTAS[chave] || ROTAS.inicio;
    VISTAS.forEach(v => { $(v).hidden = v !== vista; });
    ['inicio', 'estudos', 'jogos'].forEach(m => {
      const a = $('nav-' + m);
      a.classList.toggle('ativa', m === menu);
      if (m === menu) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $('placar').hidden = vista !== 'app';
    document.querySelector('.rodape').hidden = vista !== 'app';
    document.title = titulo;
    if (atual === 'jogo' && vista !== 'jogo') window.Plataforma.jogoCobrinha?.sair();
    if (vista === 'jogo') window.Plataforma.jogoCobrinha?.entrar();
    if (vista === 'inicio' || vista === 'estudos' || vista === 'jogos') resumos();
    if (atual && atual !== vista) scrollTo(0, 0);
    atual = vista;
  }

  addEventListener('hashchange', ir);
  ir();
}
