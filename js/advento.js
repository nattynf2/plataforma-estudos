// Tema de fim de ano: decoração sazonal (1/12 a 6/1, pode desligar) e calendário do advento com 25 portinhas.
{
  const P = window.Plataforma, U = P.U;
  const $ = id => document.getElementById(id);
  const esc = U.esc;
  const CHAVE = 'caderno.advento.v1';

  // cada dia: curiosidade, piada (com resposta), frase, desafio ou a surpresa de Natal
  const DIAS = [
    { tipo: 'curiosidade', t: 'O polvo tem três corações e sangue azul. Dois corações bombeiam o sangue pelas brânquias e o terceiro, pelo resto do corpo.' },
    { tipo: 'piada', t: 'Por que o livro de matemática vivia triste?', r: 'Porque tinha problemas demais.' },
    { tipo: 'curiosidade', t: 'O mel quase não estraga: arqueólogos já encontraram potes de mel com milhares de anos em tumbas do Egito antigo.' },
    { tipo: 'frase', t: 'Você não precisa ver a escada inteira. Só precisa subir o próximo degrau.' },
    { tipo: 'curiosidade', t: 'A Torre Eiffel pode ficar cerca de 15 centímetros mais alta no verão, porque o ferro dilata com o calor.' },
    { tipo: 'piada', t: 'O que o pato disse para a pata?', r: '"Vem quá!"' },
    { tipo: 'curiosidade', t: 'O costume de enfeitar pinheiros no Natal se espalhou pelo mundo a partir da Alemanha, há alguns séculos.' },
    { tipo: 'desafio', t: 'Mande hoje uma mensagem carinhosa para alguém com quem você não fala há um tempão.' },
    { tipo: 'curiosidade', t: 'Um dia em Vênus é mais longo que um ano em Vênus: o planeta leva cerca de 243 dias terrestres para girar em torno de si e só 225 para dar a volta no Sol.' },
    { tipo: 'piada', t: 'Qual é o animal mais antigo do mundo?', r: 'A zebra, porque ainda é em preto e branco.' },
    { tipo: 'curiosidade', t: 'O primeiro "bug" de computador registrado foi uma mariposa de verdade, encontrada presa num relé do computador Harvard Mark II em 1947.' },
    { tipo: 'piada', t: 'Por que o computador foi ao médico?', r: 'Porque estava com vírus.' },
    { tipo: 'curiosidade', t: 'Os flamingos são cor-de-rosa por causa do que comem: algas e pequenos crustáceos cheios de pigmentos. Os filhotes nascem acinzentados.' },
    { tipo: 'frase', t: 'Estudar um pouquinho todo dia vence estudar muito de vez em quando. Constância é superpoder.' },
    { tipo: 'curiosidade', t: 'Lontras-marinhas às vezes dormem de mãos dadas para não se separarem enquanto flutuam.' },
    { tipo: 'piada', t: 'O que o zero disse para o oito?', r: '"Que cinto bonito!"' },
    { tipo: 'curiosidade', t: 'Em 1965, os astronautas da Gemini 6 tocaram "Jingle Bells" no espaço com uma gaita e sininhos que levaram escondidos. Foi uma das primeiras músicas tocadas fora da Terra.' },
    { tipo: 'desafio', t: 'Escreva três coisas boas que aconteceram com você este ano. Vale coisa pequena!' },
    { tipo: 'curiosidade', t: 'O coração de uma baleia-azul pode pesar cerca de 180 quilos, e as batidas dele podem ser captadas a quilômetros de distância.' },
    { tipo: 'piada', t: 'Por que a árvore de Natal não sabe costurar?', r: 'Porque vive perdendo as agulhas.' },
    { tipo: 'curiosidade', t: 'No Natal de 1914, em plena Primeira Guerra Mundial, soldados inimigos fizeram uma trégua espontânea, trocaram presentes e, em alguns pontos, até jogaram futebol.' },
    { tipo: 'frase', t: 'Olhe para trás com orgulho do caminho que você fez este ano e para a frente com coragem para o que vem.' },
    { tipo: 'piada', t: 'O que um floco de neve disse para o outro?', r: '"Você é único!"' },
    { tipo: 'curiosidade', t: 'O panetone nasceu em Milão, na Itália, e virou uma das tradições mais queridas do Natal brasileiro.' },
    { tipo: 'natal', t: 'Feliz Natal! Obrigado por estudar e se divertir aqui ao longo do ano. Que o próximo venha cheio de conquistas, boas risadas e, quem sabe, uma certificação nova.' }
  ];
  const TIPOS = {
    curiosidade: ['Curiosidade', '?'], piada: ['Piada', 'ha'], frase: ['Frase do dia', '“'],
    desafio: ['Desafio do dia', '♥'], natal: ['Feliz Natal', '★']
  };
  // ordem embaralhada das portinhas, como nos calendários de verdade
  const ORDEM = [7, 15, 1, 22, 10, 18, 4, 25, 12, 3, 20, 9, 14, 24, 6, 17, 2, 11, 23, 8, 19, 13, 5, 21, 16];
  const CORES = ['rosa', 'lilas', 'menta', 'manteiga', 'pessego'];

  const agora = () => P.dataTeste ? new Date(P.dataTeste) : new Date();
  function epoca() {
    const d = agora(), m = d.getMonth(), dia = d.getDate();
    if (m === 11) return { temporada: true, ano: d.getFullYear(), hoje: dia };
    if (m === 0 && dia <= 6) return { temporada: true, ano: d.getFullYear() - 1, hoje: 32 }; // tudo liberado até Reis
    return { temporada: false, ano: m === 0 ? d.getFullYear() - 1 : d.getFullYear(), hoje: 0 };
  }

  let S = Object.assign({ decor: true, ano: 0, abertas: {} }, U.carregar(CHAVE, {}));
  const salvar = () => U.guardar(CHAVE, S);
  function anoAtual() { const e = epoca(); if (S.ano !== e.ano) { S.ano = e.ano; S.abertas = {}; } return e; }

  // ---------- decoração ----------
  function decorar() {
    const e = epoca(), on = e.temporada && S.decor;
    document.body.classList.toggle('sazonal', on);
    const neve = $('neve');
    const v = location.hash.slice(1) || 'inicio';
    const comNeve = on && (v === 'inicio' || v === 'advento') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (comNeve && !neve.childElementCount) {
      neve.innerHTML = Array.from({ length: 28 }, () => `<i style="left:${Math.random() * 100}%;font-size:${10 + Math.random() * 14}px;animation-duration:${9 + Math.random() * 10}s;animation-delay:-${Math.random() * 18}s;--x:${Math.random() * 60 - 30}px">❄</i>`).join('');
    }
    neve.hidden = !comNeve;
    // banner na página inicial
    const b = $('advento-banner');
    if (b) {
      b.hidden = !e.temporada;
      if (e.temporada) {
        const falta = e.hoje <= 25 ? DIAS.slice(0, Math.min(e.hoje, 25)).filter((_, i) => !S.abertas[i + 1]).length : 0;
        $('advento-banner-t').textContent = e.hoje <= 25
          ? (falta ? `Hoje é dia ${e.hoje}: ${falta === 1 ? 'tem 1 portinha' : `tem ${falta} portinhas`} esperando por você!` : 'Você já abriu todas as portinhas de hoje. Volte amanhã!')
          : (e.hoje === 32 && agora().getMonth() === 0 ? 'Feliz Ano Novo! Reveja as portinhas de dezembro.' : (32 - e.hoje === 1 ? 'Amanhã já é Ano Novo! Reveja as portinhas.' : `Faltam ${32 - e.hoje} dias para o Ano Novo. Reveja as portinhas!`));
      }
    }
  }

  // ---------- calendário ----------
  function calendario() {
    const e = anoAtual();
    const c = $('advento-grade');
    if (!e.temporada) {
      c.innerHTML = '<p class="adv-fora">O calendário do advento volta em 1º de dezembro. Até lá!</p>';
    } else {
      c.innerHTML = ORDEM.map((n, i) => {
        const livre = n <= e.hoje, aberta = !!S.abertas[n], d = DIAS[n - 1], hoje = n === e.hoje;
        return `<button class="adv-porta c-${CORES[i % 5]}${aberta ? ' aberta' : ''}${livre ? '' : ' fechada'}${hoje ? ' hoje' : ''}${n === 25 ? ' grande' : ''}" data-dia="${n}" aria-label="Dia ${n}${aberta ? ', aberta: ' + TIPOS[d.tipo][0] : livre ? ', pronta para abrir' : ', abre em ' + n + ' de dezembro'}">
          <span class="adv-dentro"><span class="adv-simb" aria-hidden="true">${TIPOS[d.tipo][1]}</span><small>${TIPOS[d.tipo][0]}</small></span>
          <span class="adv-frente"><b>${n}</b>${livre ? '' : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</span>
        </button>`;
      }).join('');
    }
    const abertas = Object.keys(S.abertas).length;
    $('advento-info').textContent = e.temporada ? `${abertas} de 25 portinhas abertas` : '';
    $('advento-decor').checked = S.decor;
  }

  function abrir(n, btn) {
    const e = anoAtual();
    if (n > e.hoje) {
      btn.classList.remove('treme'); void btn.offsetWidth; btn.classList.add('treme');
      const dias = n - e.hoje;
      avisar(`Calma! Essa portinha abre em ${dias} dia${dias > 1 ? 's' : ''}.`);
      return;
    }
    const primeira = !S.abertas[n];
    if (primeira) { S.abertas[n] = true; salvar(); btn.classList.add('aberta'); $('advento-info').textContent = `${Object.keys(S.abertas).length} de 25 portinhas abertas`; }
    setTimeout(() => mostrar(n, primeira), primeira ? 450 : 0);
    decorar();
  }

  function mostrar(n, primeira) {
    const d = DIAS[n - 1], [nome] = TIPOS[d.tipo], dlg = $('advento-dlg');
    $('advento-corpo').innerHTML = `
      <p class="adv-dia">${n} de dezembro</p>
      <span class="adv-tipo t-${d.tipo}">${nome}</span>
      <p class="adv-texto">${esc(d.t)}</p>
      ${d.r ? `<button class="sec adv-ver" data-adv="resposta">Ver a resposta</button><p class="adv-resp" hidden>${esc(d.r)}</p>` : ''}
      <div class="adv-acoes">
        <button class="pri" data-adv="fechar">Fechar</button>
        <button class="link" data-adv="compartilhar">Compartilhar</button>
      </div>`;
    dlg.dataset.dia = n;
    dlg.className = 'adv-dlg t-' + d.tipo;
    dlg.showModal();
    if (primeira && (d.tipo === 'natal' || n === epoca().hoje) && !matchMedia('(prefers-reduced-motion: reduce)').matches) festa();
  }

  function festa() {
    const c = document.createElement('div'); c.className = 'adv-confete';
    const cores = ['#ff9cc6', '#c8b5ff', '#9fe0c4', '#ffe08a', '#ffc3a0'];
    c.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cores[i % 5]};animation-delay:${Math.random() * .4}s;--r:${Math.random() * 720 - 360}deg"></i>`).join('');
    document.body.appendChild(c); setTimeout(() => c.remove(), 2400);
  }
  let avisoT;
  function avisar(msg) {
    const t = $('toast'); $('toast-msg').textContent = msg; $('toast-btn').hidden = true; t.hidden = false;
    clearTimeout(avisoT); avisoT = setTimeout(() => { t.hidden = true; }, 3000);
  }

  // ---------- eventos ----------
  $('advento-grade').addEventListener('click', e => { const b = e.target.closest('[data-dia]'); if (b) abrir(+b.dataset.dia, b); });
  $('advento-dlg').addEventListener('click', async e => {
    const dlg = e.currentTarget;
    if (e.target === dlg) { dlg.close(); return; }
    const b = e.target.closest('[data-adv]'); if (!b) return;
    const a = b.dataset.adv, d = DIAS[+dlg.dataset.dia - 1];
    if (a === 'fechar') dlg.close();
    else if (a === 'resposta') { b.hidden = true; dlg.querySelector('.adv-resp').hidden = false; }
    else if (a === 'compartilhar') {
      const txt = `${TIPOS[d.tipo][0]} do calendário do advento: ${d.t}${d.r ? ' ' + d.r : ''}`;
      try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); avisar('Copiado! É só colar onde quiser.'); } } catch (err) {}
    }
  });
  $('advento-decor').addEventListener('change', e => { S.decor = e.target.checked; salvar(); decorar(); });
  addEventListener('hashchange', () => setTimeout(decorar));
  addEventListener('caderno:remoto', e => { if (e.detail.chave !== CHAVE) return; S = Object.assign({ decor: true, ano: 0, abertas: {} }, U.carregar(CHAVE, {})); decorar(); if (!$('advento').hidden) calendario(); });

  P.advento = { entrar() { calendario(); decorar(); }, decorar, DIAS };
  decorar();
  // vira o dia com o app aberto
  setInterval(() => { decorar(); if (!$('advento').hidden) calendario(); }, 60000);
}
