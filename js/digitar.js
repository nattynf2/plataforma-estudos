// Datilografia no estilo de um curso de digitação: lições por teclas, teclado ABNT2 na tela com as cores
// de cada dedo, mãos mostrando o dedo certo, linha corrida e avanço só com a tecla certa.
{
  const P = window.Plataforma, U = P.U;
  const $ = id => document.getElementById(id);
  const esc = U.esc;
  const CHAVE = 'caderno.digitar.v1';

  // ---------- teclado ABNT2 ----------
  // [id, rótulo, largura, dedo]
  const DEDOS = { mE: 'mindinho esquerdo', aE: 'anelar esquerdo', meE: 'médio esquerdo', iE: 'indicador esquerdo', pol: 'polegar', iD: 'indicador direito', meD: 'médio direito', aD: 'anelar direito', mD: 'mindinho direito' };
  const ZONA = { mE: 'mind', mD: 'mind', aE: 'anel', aD: 'anel', meE: 'medio', meD: 'medio', iE: 'indE', iD: 'indD', pol: 'pol' };
  const LINHAS = [
    [["'", "'", 1, 'mE'], ['1', '1', 1, 'mE'], ['2', '2', 1, 'aE'], ['3', '3', 1, 'meE'], ['4', '4', 1, 'iE'], ['5', '5', 1, 'iE'], ['6', '6', 1, 'iD'], ['7', '7', 1, 'iD'], ['8', '8', 1, 'meD'], ['9', '9', 1, 'aD'], ['0', '0', 1, 'mD'], ['-', '-', 1, 'mD'], ['=', '=', 1, 'mD'], ['bksp', '⌫', 2, 'mD']],
    [['tab', 'Tab', 1.5, 'mE'], ['q', 'q', 1, 'mE'], ['w', 'w', 1, 'aE'], ['e', 'e', 1, 'meE'], ['r', 'r', 1, 'iE'], ['t', 't', 1, 'iE'], ['y', 'y', 1, 'iD'], ['u', 'u', 1, 'iD'], ['i', 'i', 1, 'meD'], ['o', 'o', 1, 'aD'], ['p', 'p', 1, 'mD'], ['´', '´ `', 1, 'mD'], ['[', '[', 1, 'mD'], ['enter', 'Enter', 1.5, 'mD']],
    [['caps', 'Caps', 1.8, 'mE'], ['a', 'a', 1, 'mE'], ['s', 's', 1, 'aE'], ['d', 'd', 1, 'meE'], ['f', 'f', 1, 'iE'], ['g', 'g', 1, 'iE'], ['h', 'h', 1, 'iD'], ['j', 'j', 1, 'iD'], ['k', 'k', 1, 'meD'], ['l', 'l', 1, 'aD'], ['ç', 'ç', 1, 'mD'], ['~', '~ ^', 1, 'mD'], [']', ']', 1, 'mD'], ['enter2', '', 1.2, 'mD']],
    [['shiftL', 'Shift', 1.3, 'mE'], ['\\', '\\', 1, 'mE'], ['z', 'z', 1, 'mE'], ['x', 'x', 1, 'aE'], ['c', 'c', 1, 'meE'], ['v', 'v', 1, 'iE'], ['b', 'b', 1, 'iE'], ['n', 'n', 1, 'iD'], ['m', 'm', 1, 'iD'], [',', ',', 1, 'meD'], ['.', '.', 1, 'aD'], [';', ';', 1, 'mD'], ['/', '/', 1, 'mD'], ['shiftR', 'Shift', 2.7, 'mD']],
    [['space', '', 7, 'pol']]
  ];
  const TECLA = {}; LINHAS.flat().forEach(([id, , , d]) => { TECLA[id] = d; });
  const MAO_ESQ = new Set(['mE', 'aE', 'meE', 'iE']);
  const SHIFT = { '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '&': '7', '*': '8', '(': '9', ')': '0', '_': '-', '+': '=', ':': ';', '?': '/', '"': "'", '<': ',', '>': '.' };
  const ACENTO = { 'á': ['´', 0, 'a'], 'é': ['´', 0, 'e'], 'í': ['´', 0, 'i'], 'ó': ['´', 0, 'o'], 'ú': ['´', 0, 'u'], 'à': ['´', 1, 'a'],
    'ã': ['~', 0, 'a'], 'õ': ['~', 0, 'o'], 'â': ['~', 1, 'a'], 'ê': ['~', 1, 'e'], 'ô': ['~', 1, 'o'] };
  // passos para digitar um caractere: [{k, shift}]
  function passos(ch) {
    const min = ch.toLowerCase(), mai = ch !== min;
    if (ACENTO[min]) { const [dead, sh, base] = ACENTO[min]; return [{ k: dead, shift: !!sh }, { k: base, shift: mai }]; }
    if (ch === ' ') return [{ k: 'space', shift: false }];
    if (TECLA[min] && min.length === 1) return [{ k: min, shift: mai }];
    if (SHIFT[ch]) return [{ k: SHIFT[ch], shift: true }];
    return [];
  }
  const ladoShift = k => MAO_ESQ.has(TECLA[k]) ? 'shiftR' : 'shiftL';

  // ---------- conteúdo ----------
  const PALAVRAS = ('a as da das la fala falas sala salas salsa gala galas falha falhas alga algas fada fadas dada ' +
    'casa gato mesa bola livro porta janela amigo amiga tempo vida mundo festa praia sol lua mar rio flor carro rua cidade escola papel caneta prato copo garfo faca bolo doce fruta banana uva pera manga laranja verde azul rosa roxo branco preto amarelo claro escuro grande pequeno novo velho bonito feliz calmo forte leve frio quente chuva vento nuvem neve terra fogo agua pedra areia campo jardim parque ponte trem barco noite dia tarde hora minuto semana ano mes data presente jogo time ponto letra texto frase ideia sonho plano meta foco nota prova aula curso tarefa estudo pagina caderno teclado tela mouse rede dados codigo sistema arquivo pasta senha conta perfil musica filme serie danca riso abraco beijo carinho gente pessoa mulher menina menino mae pai filha filho irma tia tio cafe leite pao queijo arroz feijao sopa salada suco bom boa mal muito pouco mais menos sempre nunca hoje ontem agora antes depois perto longe dentro fora junto fiel deles dela dele ele ela isso aqui ali lado sede seda redes sorte ' +
    'jaca faixa sufixo xale zelo azul fazer dizer queixa quase quilo quero pequeno parque bebe sabe baixo caixa vez voz luz paz feliz ' +
    'você não está também já até só então além pé café avó avô irmã mãe manhã maçã limão melão coração canção lição atenção emoção paixão estrela música física química história número médio fácil difícil rápido útil último próximo único lâmpada árvore pássaro açúcar cabeça praça criança lembrança esperança abraço espaço força ciência memória vitória família céu chapéu herói saúde país vovó três mês português inglês').split(/\s+/).filter(Boolean);
  const DICT = [...new Set(PALAVRAS)];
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
    'Respire fundo, alongue os ombros e beba um copo de água. Uma pausa curta também faz parte de um bom dia de estudos.'
  ];
  const LICOES = [
    { nome: 'Indicadores', novas: 'fj' }, { nome: 'Médios', novas: 'dk' }, { nome: 'Anelares', novas: 'sl' }, { nome: 'Mindinhos', novas: 'aç' },
    { nome: 'Fileira do meio', novas: 'gh' }, { nome: 'Subindo: E e I', novas: 'ei' }, { nome: 'R e U', novas: 'ru' }, { nome: 'T e O', novas: 'to' },
    { nome: 'C e M', novas: 'cm' }, { nome: 'V e N', novas: 'vn' }, { nome: 'P e Q', novas: 'pq' }, { nome: 'B, X e Z', novas: 'bxz' },
    { nome: 'W, Y, vírgula e ponto', novas: 'wy,.' }, { nome: 'Maiúsculas', tipo: 'maiusculas', teclas: 'Shift' },
    { nome: 'Acentos', tipo: 'acentos', teclas: '´ ~ ^' }, { nome: 'Números', tipo: 'numeros', teclas: '0–9' }, { nome: 'Pontuação', tipo: 'pontuacao', teclas: ', . : ?' }
  ];
  LICOES.forEach((l, i) => { l.n = i + 1; l.teclas = l.teclas || l.novas.split('').join(' ').toUpperCase(); });

  const sorteio = a => a[Math.floor(Math.random() * a.length)];
  const embaralhar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function textoLicao(l) {
    const idx = LICOES.indexOf(l);
    const letras = LICOES.slice(0, Math.min(idx + 1, 13)).map(x => x.novas || '').join('').replace(/[,.]/g, '');
    const novas = (l.novas || '').replace(/[,.]/g, '');
    const cabe = w => [...w].every(c => letras.includes(c));
    if (l.tipo === 'maiusculas') return embaralhar(DICT.filter(w => /^[a-z]+$/.test(w))).slice(0, 22).map((w, i) => i % 2 ? w : w[0].toUpperCase() + w.slice(1)).join(' ');
    if (l.tipo === 'acentos') return embaralhar(DICT.filter(w => /[áéíóúãõâêôà]/.test(w))).slice(0, 20).join(' ');
    if (l.tipo === 'numeros') return Array.from({ length: 18 }, (_, i) => i % 3 === 2 ? sorteio(['casa', 'nota', 'aula', 'ano', 'prova', 'dia', 'hora']) : String(Math.floor(Math.random() * (i % 2 ? 100 : 10000)))).join(' ');
    if (l.tipo === 'pontuacao') return sorteio(TEXTOS);
    const partes = [];
    for (let i = 0; i < 6; i++) partes.push(Array.from({ length: 3 }, () => sorteio([...novas])).join('')); // treino das novas
    for (let i = 0; i < 6; i++) { const g = Array.from({ length: 3 + (i % 3) }, () => sorteio([...letras])); g[Math.floor(Math.random() * g.length)] = sorteio([...novas]); partes.push(g.join('')); }
    let palavras = embaralhar(DICT.filter(w => cabe(w) && [...novas].some(c => w.includes(c))));
    if (palavras.length < 6) palavras = palavras.concat(embaralhar(DICT.filter(w => cabe(w) && !palavras.includes(w))));
    partes.push(...palavras.slice(0, 10));
    if (l.novas.includes(',')) return partes.map((p, i) => i % 4 === 3 ? p + ',' : i % 7 === 6 ? p + '.' : p).join(' ');
    return partes.join(' ');
  }

  // ---------- estado salvo ----------
  const novo = () => ({ licoes: {}, rec: {}, hist: [], erros: {}, partidas: 0 });
  let S = Object.assign(novo(), U.carregar(CHAVE, {}));
  if (!S.licoes || typeof S.licoes !== 'object') S.licoes = {};
  const salvar = () => U.guardar(CHAVE, S);

  // ---------- sessão ----------
  let J = null;
  let timer = null, pausadoEm = 0, consumidos = 0;
  const T = () => $('dg-tela');

  // ---------- menu (estilo curso) ----------
  function menu() {
    pararTempo(); J = null;
    $('digitar').classList.remove('jogando');
    const estrelas = Object.values(S.licoes).reduce((a, l) => a + (l.estrelas || 0), 0);
    const feitas = LICOES.filter(l => S.licoes[l.n]).length;
    const prox = LICOES.find(l => !S.licoes[l.n]) || LICOES[0];
    const rt = S.rec.teste, rx = S.rec.textos;
    T().innerHTML = `
      <div class="dg-modos">
        <button class="dg-modo m-curso" data-dg="licao" data-n="${prox.n}">
          <span class="dg-modo-t">Curso de digitação</span>
          <span class="dg-modo-d">${feitas ? `Continuar: lição ${prox.n}, ${esc(prox.nome)}` : 'Aprenda a digitar sem olhar, uma tecla de cada vez'}</span>
          <span class="dg-modo-p"><i style="width:${feitas / LICOES.length * 100}%"></i></span>
          <span class="dg-modo-s">${feitas} de ${LICOES.length} lições · ${estrelas} de ${LICOES.length * 3} estrelas</span>
        </button>
        <button class="dg-modo m-teste" data-dg="teste">
          <span class="dg-modo-t">Teste de 1 minuto</span>
          <span class="dg-modo-d">Descubra sua velocidade e sua precisão</span>
          <span class="dg-modo-s">${rt ? `Recorde: <b>${rt.ppm} PPM</b> · ${rt.prec}%` : 'Ainda sem recorde'}</span>
        </button>
        <button class="dg-modo m-texto" data-dg="texto">
          <span class="dg-modo-t">Textos</span>
          <span class="dg-modo-d">Curiosidades com acentos e pontuação, do começo ao fim</span>
          <span class="dg-modo-s">${rx ? `Recorde: <b>${rx.ppm} PPM</b> · ${rx.prec}%` : 'Ainda sem recorde'}</span>
        </button>
      </div>
      <h2 class="dg-h2">Lições</h2>
      <ol class="dg-licoes">${LICOES.map(l => { const r = S.licoes[l.n]; return `
        <li><button class="dg-licao${r ? ' feita' : ''}${l === prox ? ' prox' : ''}" data-dg="licao" data-n="${l.n}">
          <span class="dg-licao-n">${l.n}</span>
          <span class="dg-licao-t"><b>${esc(l.nome)}</b><span class="dg-teclinhas">${l.teclas.split(' ').map(t => `<kbd>${esc(t)}</kbd>`).join('')}</span></span>
          <span class="dg-licao-e" aria-label="${r ? r.estrelas : 0} de 3 estrelas">${[1, 2, 3].map(i => `<i class="${r && r.estrelas >= i ? 'on' : ''}">★</i>`).join('')}${r ? `<small>${r.ppm} PPM · ${r.prec}%</small>` : ''}</span>
        </button></li>`; }).join('')}</ol>
      ${historico()}`;
  }
  function historico() {
    if (!S.hist.length) return '';
    return `<div class="dg-hist"><h2 class="dg-h2">Últimas partidas</h2><table><thead><tr><th>Data</th><th>Atividade</th><th>PPM</th><th>Precisão</th></tr></thead><tbody>${S.hist.map(h => `<tr><td>${esc(h.d.split('-').reverse().join('/'))}</td><td>${esc(h.modo)}</td><td><b>${h.ppm}</b></td><td>${h.prec}%</td></tr>`).join('')}</tbody></table></div>`;
  }

  // ---------- tela de digitação ----------
  function teclado() {
    return `<div class="dg-teclado" aria-hidden="true">${LINHAS.map(r => `<div class="dg-fila">${r.map(([id, rot, w, d]) => `<span class="dg-k z-${ZONA[d]}${id.length > 1 && id !== 'space' ? ' esp' : ''}" data-k="${esc(id)}" style="flex-grow:${w}">${esc(rot)}</span>`).join('')}</div>`).join('')}</div>`;
  }
  function maos() {
    const dedo = (id, x, y, h, rot = 0) => `<rect class="dg-dedo z-${ZONA[id]}" data-d="${id}" x="${x}" y="${y}" width="22" height="${h}" rx="11" transform="rotate(${rot} ${x + 11} ${y + h})"/>`;
    const mao = lado => {
      const L = lado === 'E', ids = L ? ['mE', 'aE', 'meE', 'iE'] : ['mD', 'aD', 'meD', 'iD'];
      return `<g transform="${L ? '' : 'translate(330 0) scale(-1 1)'}">
        <rect class="dg-palma" x="14" y="66" width="112" height="52" rx="24"/>
        ${dedo(ids[0], 16, 38, 44)}${dedo(ids[1], 42, 22, 58)}${dedo(ids[2], 68, 14, 66)}${dedo(ids[3], 94, 24, 56)}
        ${dedo('pol', 128, 64, 40, 52)}</g>`;
    };
    return `<svg class="dg-maos" viewBox="0 0 330 124" aria-hidden="true">${mao('E')}${mao('D')}</svg>`;
  }
  function iniciar(modo, n) {
    pararTempo();
    let alvo, titulo, limite = 0;
    if (modo === 'licao') { const l = LICOES[n - 1]; alvo = textoLicao(l); titulo = `Lição ${l.n}: ${l.nome}`; }
    else if (modo === 'teste') { alvo = embaralhar(TEXTOS).join(' '); titulo = 'Teste de 1 minuto'; limite = 60; }
    else { alvo = sorteio(TEXTOS); titulo = 'Texto'; }
    alvo = alvo.normalize('NFC');
    J = { modo, n, alvo, titulo, limite, pos: 0, teclas: 0, acertos: 0, errosTecla: {}, inicio: 0, fim: 0, rodando: false, acabou: false, erroAqui: false };
    $('digitar').classList.add('jogando');
    T().innerHTML = `
      <div class="dg-jogo">
        <div class="dg-barra">
          <button class="link" data-dg="menu">← Voltar</button>
          <b class="dg-titulo">${esc(titulo)}</b>
          <button class="sec" data-dg="repetir">Recomeçar</button>
        </div>
        <div class="dg-stats">
          <div><b id="dg-tempo">${limite ? '1:00' : '0:00'}</b><span>${limite ? 'restante' : 'tempo'}</span></div>
          <div><b id="dg-ppm">0</b><span>PPM</span></div>
          <div><b id="dg-prec">100%</b><span>precisão</span></div>
          <div><b id="dg-erros">0</b><span>erros</span></div>
        </div>
        <div class="dg-prog"><i id="dg-prog"></i></div>
        <div class="dg-linha" id="dg-linha"><div class="dg-trilho" id="dg-trilho">${[...alvo].map(c => `<span>${esc(c)}</span>`).join('')}</div><p class="dg-clique">Clique aqui ou comece a digitar</p></div>
        <p class="dg-dica" id="dg-dica"></p>
        ${teclado()}
        ${maos()}
      </div>`;
    J.spans = [...$('dg-trilho').children];
    marcar(); focar();
  }
  function focar() { const e = $('dg-entrada'); e.value = ''; consumidos = 0; e.focus({ preventScroll: true }); }

  // destaca o próximo caractere, as teclas e o dedo
  function marcar() {
    const s = J.spans;
    s.forEach(x => x.classList.remove('atual'));
    if (J.pos < s.length) s[J.pos].classList.add('atual');
    // move o trilho para manter o cursor numa posição fixa
    const lin = $('dg-linha'), tr = $('dg-trilho'), cur = s[Math.min(J.pos, s.length - 1)];
    tr.style.transform = `translateX(${Math.round(lin.clientWidth * .38 - cur.offsetLeft - (J.pos >= s.length ? cur.offsetWidth : 0))}px)`;
    document.querySelectorAll('.dg-k.alvo,.dg-k.alvo2').forEach(k => k.classList.remove('alvo', 'alvo2'));
    document.querySelectorAll('.dg-dedo.on').forEach(k => k.classList.remove('on'));
    const ch = J.alvo[J.pos]; if (ch === undefined) { $('dg-dica').textContent = ''; return; }
    const ps = passos(ch);
    ps.forEach((p, i) => {
      document.querySelector(`.dg-k[data-k="${CSS.escape(p.k)}"]`)?.classList.add(i === 0 ? 'alvo' : 'alvo2');
      if (p.shift) document.querySelector(`.dg-k[data-k="${ladoShift(p.k)}"]`)?.classList.add(i === 0 ? 'alvo' : 'alvo2');
    });
    const p0 = ps[0];
    if (p0) {
      document.querySelector(`.dg-dedo[data-d="${TECLA[p0.k]}"]`)?.classList.add('on');
      if (p0.shift) document.querySelector(`.dg-dedo[data-d="${TECLA[ladoShift(p0.k)]}"]`)?.classList.add('on');
    }
    const nomeK = k => k === 'space' ? 'espaço' : k.toUpperCase();
    let dica = '';
    if (ps.length === 2) dica = `Acento: primeiro ${p0.shift ? 'Shift + ' : ''}${p0.k === '´' ? (p0.shift ? '` (crase)' : '´ (agudo)') : (p0.shift ? '^ (circunflexo)' : '~ (til)')}, depois ${ps[1].shift ? 'Shift + ' : ''}${nomeK(ps[1].k)}`;
    else if (p0 && p0.shift) dica = `Segure Shift com o ${DEDOS[TECLA[ladoShift(p0.k)]]} e aperte ${nomeK(p0.k)} com o ${DEDOS[TECLA[p0.k]]}`;
    else if (p0) dica = `${nomeK(p0.k)}: ${DEDOS[TECLA[p0.k]]}`;
    $('dg-dica').textContent = dica;
  }
  function painel() {
    if (!J) return;
    const seg = J.rodando || J.acabou ? ((J.acabou ? J.fim : performance.now()) - J.inicio) / 1000 : 0;
    const ppm = seg >= 1 ? Math.round(J.pos / 5 / (seg / 60)) : 0;
    const prec = J.teclas ? Math.floor(J.acertos / J.teclas * 100) : 100;
    const t = J.limite ? Math.max(0, Math.ceil(J.limite - seg)) : Math.floor(seg);
    $('dg-tempo').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    $('dg-ppm').textContent = ppm; $('dg-prec').textContent = prec + '%';
    $('dg-erros').textContent = J.teclas - J.acertos;
    $('dg-prog').style.width = (J.limite ? seg / J.limite : J.pos / J.alvo.length) * 100 + '%';
  }

  // ---------- digitação: só avança com a tecla certa ----------
  function digitarChar(c) {
    if (!J || J.acabou || $('digitar').hidden || $('digitar').inert) return;
    if (c === '\n' || c === '\r') return;
    c = c.normalize('NFC');
    if (!J.rodando) {
      if (P.pomodoro?.travado('jogo')) return;
      J.rodando = true; J.inicio = performance.now(); pausadoEm = 0;
      timer = setInterval(tick, 200);
      $('dg-linha').classList.add('iniciado');
    }
    const esperado = J.alvo[J.pos], span = J.spans[J.pos];
    J.teclas++;
    if (c === esperado) {
      J.acertos++;
      span.classList.remove('erro'); span.classList.add(J.erroAqui ? 'corrigida' : 'ok');
      J.erroAqui = false; J.pos++;
      marcar();
      if (J.pos >= J.alvo.length) return terminar();
    } else {
      J.erroAqui = true;
      const ch = esperado === ' ' ? 'espaço' : esperado.toLowerCase();
      J.errosTecla[ch] = (J.errosTecla[ch] || 0) + 1;
      span.classList.remove('erro'); void span.offsetWidth; span.classList.add('erro');
      const p = passos(c).pop(); const k = p && document.querySelector(`.dg-k[data-k="${CSS.escape(p.k)}"]`);
      if (k) { k.classList.remove('errou'); void k.offsetWidth; k.classList.add('errou'); }
      try { navigator.vibrate?.(25); } catch (e) {}
    }
    painel();
  }
  function tick() {
    if (!J || !J.rodando) return;
    if ($('digitar').hidden || $('digitar').inert || document.hidden) { if (!pausadoEm) pausadoEm = performance.now(); return; }
    if (pausadoEm) { J.inicio += performance.now() - pausadoEm; pausadoEm = 0; }
    painel();
    if (J.limite && (performance.now() - J.inicio) / 1000 >= J.limite) terminar();
  }
  function pararTempo() { clearInterval(timer); timer = null; }

  function terminar() {
    if (J.acabou) return;
    pararTempo(); J.acabou = true; J.rodando = false; J.fim = performance.now();
    if (J.limite) J.fim = Math.min(J.fim, J.inicio + J.limite * 1000);
    painel();
    const seg = Math.max(1, (J.fim - J.inicio) / 1000);
    const ppm = Math.round(J.pos / 5 / (seg / 60));
    const prec = J.teclas ? Math.floor(J.acertos / J.teclas * 100) : 100;
    const erros = J.teclas - J.acertos;
    let estrelas = 0, recorde = false;
    if (J.modo === 'licao') {
      estrelas = prec >= 96 && ppm >= 25 ? 3 : prec >= 92 && ppm >= 15 ? 2 : 1;
      const r = S.licoes[J.n];
      if (!r || estrelas > r.estrelas || (estrelas === r.estrelas && ppm > r.ppm)) { S.licoes[J.n] = { estrelas, ppm, prec }; recorde = !!r; }
    } else {
      const k = J.modo === 'teste' ? 'teste' : 'textos', r = S.rec[k];
      if (J.pos >= 10 && (!r || ppm > r.ppm)) { S.rec[k] = { ppm, prec }; recorde = true; }
    }
    Object.entries(J.errosTecla).forEach(([ch, n]) => { S.erros[ch] = (S.erros[ch] || 0) + n; });
    S.partidas++;
    S.hist.unshift({ d: new Date().toLocaleDateString('sv'), modo: J.titulo, ppm, prec }); S.hist = S.hist.slice(0, 10);
    salvar();
    const piores = Object.entries(J.errosTecla).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const nivel = ppm < 20 ? 'Aquecendo os dedos' : ppm < 35 ? 'Bom ritmo' : ppm < 50 ? 'Dedos rápidos' : ppm < 70 ? 'Muito rápida' : 'Nível profissional';
    const prox = J.modo === 'licao' && J.n < LICOES.length ? J.n + 1 : null;
    $('digitar').classList.remove('jogando');
    $('dg-entrada').blur();
    T().innerHTML = `
      <div class="dg-res">
        <div class="dg-res-card">
          ${J.modo === 'licao' ? `<div class="dg-res-estrelas" aria-label="${estrelas} de 3 estrelas">${[1, 2, 3].map(i => `<i class="${estrelas >= i ? 'on' : ''}" style="animation-delay:${i * .15}s">★</i>`).join('')}</div>` : ''}
          <h2>${esc(J.titulo)}</h2>
          <p class="dg-res-nivel">${nivel}${recorde ? ' · <b>novo recorde!</b>' : ''}</p>
          <div class="dg-res-nums">
            <div><b>${ppm}</b><span>palavras por minuto</span></div>
            <div><b>${prec}%</b><span>precisão</span></div>
            <div><b>${Math.round(seg)} s</b><span>tempo</span></div>
            <div><b>${erros}</b><span>erro${erros === 1 ? '' : 's'}</span></div>
          </div>
          ${J.modo === 'licao' ? `<p class="dg-res-meta">${estrelas < 3 ? `Para ${estrelas + 1} estrelas: ${estrelas === 1 ? '92% de precisão e 15 PPM' : '96% de precisão e 25 PPM'}.` : 'Três estrelas! Lição dominada.'}</p>` : ''}
          ${piores.length ? `<div class="dg-piores"><span>Teclas para treinar:</span>${piores.map(([ch, n]) => `<kbd>${esc(ch)}<small>${n}×</small></kbd>`).join('')}</div>` : '<p class="dg-perfeito">Nenhum erro. Perfeito!</p>'}
          <div class="dg-acoes">
            ${prox ? `<button class="pri" data-dg="licao" data-n="${prox}">Próxima lição</button>` : ''}
            <button class="${prox ? 'sec' : 'pri'}" data-dg="repetir">${J.modo === 'licao' ? 'Repetir lição' : J.modo === 'teste' ? 'Fazer de novo' : 'Outro texto'}</button>
            <button class="link" data-dg="menu">Voltar ao curso</button>
          </div>
          <p class="dg-explica">PPM = palavras por minuto: cada 5 caracteres digitados conta como uma palavra. A precisão considera todas as teclas, inclusive as erradas.</p>
        </div>
      </div>`;
    T().querySelector('.dg-acoes .pri')?.focus();
  }

  // ---------- entrada (teclado físico, do celular e acentos) ----------
  const ent = $('dg-entrada');
  // processa só os caracteres novos; uma tecla morta pendente (´ ~ ^) espera a letra final.
  // no celular o teclado "compõe" a palavra inteira, então não dá para esperar o fim da composição.
  function consumir(compondo) {
    const v = ent.value;
    if (v.length < consumidos) consumidos = v.length;
    let novo = v.slice(consumidos);
    if (compondo && /[´`~^¨]$/.test(novo)) novo = novo.slice(0, -1);
    for (const c of novo) digitarChar(c);
    consumidos += novo.length;
    if (!compondo) { ent.value = ''; consumidos = 0; }
  }
  ent.addEventListener('input', e => consumir(e.isComposing));
  ent.addEventListener('compositionend', () => setTimeout(() => consumir(false)));
  ent.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); if (J) iniciar(J.modo, J.n); }
    else if (e.key === 'Enter' || e.key === 'Tab') e.preventDefault();
  });
  ent.addEventListener('paste', e => e.preventDefault());
  ent.addEventListener('focus', () => $('digitar').classList.add('foco'));
  ent.addEventListener('blur', () => $('digitar').classList.remove('foco'));

  $('digitar').addEventListener('click', e => {
    const b = e.target.closest('[data-dg]');
    if (!b) { if (J && !J.acabou && e.target.closest('.dg-jogo')) focar(); return; }
    const a = b.dataset.dg;
    if (a === 'licao') iniciar('licao', +b.dataset.n);
    else if (a === 'teste') iniciar('teste');
    else if (a === 'texto') iniciar('texto');
    else if (a === 'repetir' && J) iniciar(J.modo, J.n);
    else if (a === 'menu') menu();
  });
  // teclas digitadas com o foco fora da caixa (ex.: depois de clicar num botão) levam o foco para ela
  addEventListener('keydown', e => {
    if (!J || J.acabou || $('digitar').hidden || document.activeElement === ent || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1 || e.key === 'Dead') { if (e.key === ' ') e.preventDefault(); focar(); if (e.key.length === 1 && e.key !== ' ') { e.preventDefault(); digitarChar(e.key); } else if (e.key === ' ') digitarChar(' '); }
  }, true);
  addEventListener('resize', () => { if (J && !J.acabou) marcar(); });
  addEventListener('caderno:remoto', e => { if (e.detail.chave !== CHAVE) return; S = Object.assign(novo(), U.carregar(CHAVE, {})); if (!J) menu(); });

  P.digitar = {
    entrar() { if (!J || J.acabou) menu(); else if (matchMedia('(pointer: fine)').matches) focar(); },
    sair() { if (J && J.rodando && !pausadoEm) pausadoEm = performance.now(); },
    resumo() { const v = [S.rec.teste, S.rec.textos].filter(Boolean).map(r => r.ppm); return { partidas: S.partidas, melhor: Math.max(0, ...v), licoes: Object.keys(S.licoes).length, total: LICOES.length }; },
    _passos: passos, _licoes: LICOES, _textoLicao: textoLicao
  };
  menu();
}
