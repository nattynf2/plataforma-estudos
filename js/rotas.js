// Navegação entre as páginas do app pelo endereço (#inicio, #estudos, #jogos, #porcentagem, #cobrinha).
{
  const { U } = window.Plataforma;
  const $ = id => document.getElementById(id);

  // endereço -> [página, item do menu, título]
  const ROTAS = {
    inicio: ['inicio', 'inicio', 'Mundo da Nat: Estudos e Jogos'],
    estudos: ['estudos', 'estudos', 'Mundo da Nat: Estudos'],
    jogos: ['jogos', 'jogos', 'Mundo da Nat: Jogos'],
    porcentagem: ['app', 'estudos', 'Estudos: Porcentagem'],
    praticar: ['app', 'estudos', 'Estudos: Porcentagem'],
    lista: ['app', 'estudos', 'Estudos: Porcentagem'],
    cobrinha: ['jogo', 'jogos', 'Jogos: Cobrinha'],
    aws: ['aws', 'estudos', 'Estudos: AWS Cloud Practitioner'],
    quiz: ['quiz', 'jogos', 'Jogos: Quiz'],
    advento: ['advento', 'inicio', 'Calendário do Advento'],
    digitar: ['digitar', 'jogos', 'Jogos: Datilografia']
  };
  const VISTAS = ['inicio', 'estudos', 'jogos', 'app', 'jogo', 'aws', 'quiz', 'advento', 'digitar'];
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
    const aws = window.Plataforma.awsApp?.resumo();
    const txtAws = aws && aws.iniciado ? `Curso ${Math.round(aws.curso * 100)}%${aws.curso < 1 ? ` · ~${aws.diasFalta} dia${aws.diasFalta > 1 ? 's' : ''} para concluir` : ' · concluído'} · nível ${aws.nivel.n}` : `Comece pela trilha de ${window.Plataforma.aws.licoes.length} lições`;
    $('info-estudos').textContent = txtEst; $('prog-estudos').textContent = txtEst; $('prog-aws').textContent = txtAws;
    const qz = window.Plataforma.quizApp?.resumo();
    const txtQuiz = qz && qz.partidas ? `Melhor partida: ${qz.melhor} pontos` : 'Ainda sem partidas. Teste seus conhecimentos!';
    $('info-jogos').textContent = txtJog; $('prog-jogos').textContent = txtJog; $('prog-quiz').textContent = txtQuiz;
    const dg = window.Plataforma.digitar?.resumo();
    $('prog-digitar').textContent = dg && dg.partidas ? `${dg.licoes} de ${dg.total} lições${dg.melhor ? ` · recorde ${dg.melhor} PPM` : ''}` : 'Quantas palavras por minuto você digita?';
    $('ola').textContent = saudacao() + ' O que vamos fazer hoje?';
  }

  function ir() {
    let chave = location.hash.slice(1), awsSub = null;
    if (chave.startsWith('aws-')) { awsSub = chave.slice(4); chave = 'aws'; }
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
    if (atual === 'aws' && vista !== 'aws') window.Plataforma.awsApp?.sair();
    if (vista === 'aws') window.Plataforma.awsApp?.mostrar(awsSub);
    if (vista === 'quiz') window.Plataforma.quizApp?.entrar();
    if (vista === 'advento') window.Plataforma.advento?.entrar();
    if (atual === 'digitar' && vista !== 'digitar') window.Plataforma.digitar?.sair();
    if (vista === 'digitar') window.Plataforma.digitar?.entrar();
    if (vista === 'inicio' || vista === 'estudos' || vista === 'jogos') resumos();
    if (atual && atual !== vista) scrollTo(0, 0);
    atual = vista;
  }

  addEventListener('hashchange', ir);
  addEventListener('caderno:remoto', () => { if (atual === 'inicio' || atual === 'estudos' || atual === 'jogos') resumos(); });
  ir();
}
