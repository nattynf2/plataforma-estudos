// Arte do jogo da cobrinha: a cobrinha rosa (laço, cílios, bochechas, bolinhas, colar de pérolas)
// e as frutinhas. Tudo desenhado em canvas, em coordenadas de "célula" (1 = um quadradinho).
{
  const ROSA = '#ff6fae', CLARO = '#ffc2dc', CONTORNO = '#d63b84', CHOQUE = '#ff2e8a', ESCURO = '#4a0d2c';
  const TAU = Math.PI * 2;
  const circ = (ctx, x, y, r, cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const elip = (ctx, x, y, rx, ry, rot, cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); };
  const folha = (ctx, x, y, rot, t = 1) => elip(ctx, x, y, .14 * t, .065 * t, rot, '#3dbb5c');
  const brilho = (ctx, x, y, rx, ry) => elip(ctx, x, y, rx, ry, -.6, 'rgba(255,255,255,.6)');
  const grad = (ctx, a, b) => { const g = ctx.createRadialGradient(-.12, -.14, .04, 0, 0, .45); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  function coracao(ctx, x, y, s, cor) {
    ctx.fillStyle = cor; ctx.beginPath();
    ctx.moveTo(x, y + s * .35);
    ctx.bezierCurveTo(x - s * .9, y - s * .25, x - s * .35, y - s * .9, x, y - s * .35);
    ctx.bezierCurveTo(x + s * .35, y - s * .9, x + s * .9, y - s * .25, x, y + s * .35);
    ctx.fill();
  }

  // ---------- frutinhas (centradas em 0,0; cabem em ±0,45) ----------
  const FRUTAS = {
    morango(ctx) {
      ctx.fillStyle = grad(ctx, '#ff6b81', '#d3123c'); ctx.beginPath();
      ctx.moveTo(0, .42); ctx.bezierCurveTo(-.46, .12, -.42, -.3, 0, -.24); ctx.bezierCurveTo(.42, -.3, .46, .12, 0, .42); ctx.fill();
      for (const [x, y] of [[-.16, -.08], [.02, -.1], [.18, -.06], [-.1, .08], [.1, .08], [0, .22], [-.2, .05], [.2, .04]]) elip(ctx, x, y, .022, .035, 0, '#ffe07a');
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .55; folha(ctx, Math.cos(a) * .11, -.27 + Math.sin(a) * .05, a, .8); }
      circ(ctx, 0, -.3, .045, '#2e9d4c');
    },
    cereja(ctx) {
      ctx.strokeStyle = '#3f8f3a'; ctx.lineWidth = .05; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(-.18, .1); ctx.quadraticCurveTo(-.12, -.22, .06, -.38); ctx.moveTo(.18, .14); ctx.quadraticCurveTo(.12, -.15, .06, -.38); ctx.stroke();
      folha(ctx, .2, -.36, -.4, 1);
      for (const [x, y] of [[-.18, .18], [.19, .22]]) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = grad(ctx, '#ff4d6d', '#b0062c'); ctx.beginPath(); ctx.arc(0, 0, .19, 0, TAU); ctx.fill(); brilho(ctx, -.06, -.06, .05, .03); ctx.restore(); }
    },
    maca(ctx) {
      ctx.fillStyle = grad(ctx, '#ff7a7a', '#d81e2c'); ctx.beginPath();
      ctx.moveTo(0, -.2); ctx.bezierCurveTo(.3, -.38, .5, -.05, .32, .24); ctx.bezierCurveTo(.2, .44, .05, .38, 0, .34);
      ctx.bezierCurveTo(-.05, .38, -.2, .44, -.32, .24); ctx.bezierCurveTo(-.5, -.05, -.3, -.38, 0, -.2); ctx.fill();
      ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = .05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -.2); ctx.quadraticCurveTo(.02, -.32, .07, -.4); ctx.stroke();
      folha(ctx, .17, -.34, -.5); brilho(ctx, -.17, -.06, .07, .04);
    },
    laranja(ctx) {
      ctx.fillStyle = grad(ctx, '#ffc04d', '#f27a00'); ctx.beginPath(); ctx.arc(0, .04, .36, 0, TAU); ctx.fill();
      for (const [x, y] of [[-.15, .12], [.1, .18], [.18, -.05], [-.05, -.1], [0, .26], [-.22, -.02]]) circ(ctx, x, y, .016, 'rgba(180,80,0,.35)');
      circ(ctx, 0, -.31, .04, '#6b8e23'); folha(ctx, .12, -.36, -.3); brilho(ctx, -.14, -.08, .07, .04);
    },
    uva(ctx) {
      ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = .045; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -.24); ctx.lineTo(.04, -.4); ctx.stroke();
      folha(ctx, .16, -.34, -.3);
      for (const [x, y] of [[-.2, -.14], [0, -.16], [.2, -.14], [-.1, .04], [.1, .04], [-.2, .06], [.2, .06], [0, .22], [-.1, .2], [.1, .2], [0, .36]]) {
        circ(ctx, x, y, .11, '#7b2fa3'); circ(ctx, x - .03, y - .03, .035, 'rgba(255,255,255,.45)');
      }
    },
    melancia(ctx) {
      ctx.save(); ctx.translate(0, -.1);
      const meia = (r, cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.arc(0, 0, r, 0, Math.PI); ctx.closePath(); ctx.fill(); };
      meia(.46, '#2e9e4f'); meia(.4, '#d9f5c4'); meia(.35, '#ff4f6d');
      for (const [x, y] of [[-.18, .1], [0, .16], [.18, .1], [-.08, .26], [.09, .26]]) elip(ctx, x, y, .025, .045, 0, ESCURO);
      ctx.restore();
    },
    banana(ctx) {
      ctx.fillStyle = '#ffd93b'; ctx.strokeStyle = '#d9a400'; ctx.lineWidth = .035; ctx.beginPath();
      ctx.moveTo(-.38, -.26); ctx.quadraticCurveTo(-.22, .44, .42, .1); ctx.quadraticCurveTo(-.02, .2, -.28, -.3); ctx.closePath(); ctx.fill(); ctx.stroke();
      circ(ctx, -.34, -.3, .045, '#6b4a1f'); circ(ctx, .42, .1, .03, '#6b4a1f');
    },
    pessego(ctx) {
      ctx.fillStyle = grad(ctx, '#ffd0a6', '#ff7d7d'); ctx.beginPath(); ctx.arc(0, .04, .36, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(214,60,90,.45)'; ctx.lineWidth = .03; ctx.beginPath(); ctx.moveTo(0, -.3); ctx.quadraticCurveTo(-.12, .05, 0, .38); ctx.stroke();
      folha(ctx, .1, -.36, -.4); folha(ctx, -.08, -.36, .5, .8); brilho(ctx, .15, -.1, .06, .035);
    }
  };
  const TIPOS = Object.keys(FRUTAS);

  function fruta(ctx, tipo, cx, cy, cel, valor, txt) {
    ctx.save();
    ctx.translate(cx, cy);
    const comNumero = valor !== undefined;
    ctx.scale(cel * (comNumero ? .92 : 1), cel * (comNumero ? .92 : 1));
    if (comNumero) ctx.translate(0, -.12);
    elip(ctx, 0, .42, .3, .06, 0, 'rgba(120,20,70,.12)');
    FRUTAS[tipo](ctx);
    ctx.restore();
    if (comNumero) {
      const fs = Math.max(10, Math.min(cel * .36, 18));
      ctx.font = `800 ${fs}px Fredoka, sans-serif`;
      const w = ctx.measureText(txt).width + fs * .8, h = fs * 1.35, y = cy + cel * .3;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = CONTORNO; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(cx - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ESCURO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, cx, y + 1);
    }
  }

  // ---------- cobrinha ----------
  const ANG = { dir: 0, baixo: Math.PI / 2, esq: Math.PI, cima: -Math.PI / 2 };

  function laco(ctx, x, y, s) {
    const lobo = sinal => {
      ctx.fillStyle = CHOQUE; ctx.beginPath();
      ctx.moveTo(x, y); ctx.bezierCurveTo(x + sinal * s * 1.1, y - s * .9, x + sinal * s * 1.3, y + s * .7, x, y); ctx.fill();
      ctx.strokeStyle = CONTORNO; ctx.lineWidth = s * .08; ctx.stroke();
      circ(ctx, x + sinal * s * .62, y - s * .12, s * .1, '#fff'); circ(ctx, x + sinal * s * .45, y + s * .22, s * .07, '#fff');
    };
    // fitinhas soltas
    ctx.fillStyle = CHOQUE;
    for (const sinal of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sinal * s * .45, y + s * .95); ctx.lineTo(x + sinal * s * .15, y + s * .8); ctx.closePath(); ctx.fill(); }
    lobo(-1); lobo(1);
    circ(ctx, x, y, s * .2, CONTORNO); circ(ctx, x - s * .05, y - s * .05, s * .07, CLARO);
  }

  function cobra(ctx, corpo, dir, cel, morta) {
    const n = corpo.length;
    if (!n) return;
    const P = i => [(corpo[i].x + .5) * cel, (corpo[i].y + .5) * cel];
    const larg = i => { const k = n - 1 - i; return cel * (k >= 3 ? .74 : .4 + k * .11); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // contorno e corpo rosa, afinando até a pontinha do rabo
    for (const [extra, cor] of [[cel * .09, CONTORNO], [0, ROSA]]) {
      ctx.strokeStyle = cor;
      for (let i = n - 1; i > 0; i--) {
        const [ax, ay] = P(i), [bx, by] = P(i - 1), wa = larg(i), wb = larg(i - 1);
        // em pedacinhos, para a largura mudar suave entre um gomo e outro
        for (let k = 0; k < 4; k++) {
          const t0 = k / 4, t1 = (k + 1) / 4;
          ctx.lineWidth = wa + (wb - wa) * t1 + extra;
          ctx.beginPath(); ctx.moveTo(ax + (bx - ax) * t0, ay + (by - ay) * t0); ctx.lineTo(ax + (bx - ax) * t1, ay + (by - ay) * t1); ctx.stroke();
        }
      }
    }
    // faixa clarinha na barriga + bolinhas e coraçõezinhos
    for (let i = n - 1; i > 0; i--) {
      const [x, y] = P(i), r = larg(i) / 2;
      circ(ctx, x, y, r * .55, CLARO);
      if (i % 3 === 0) coracao(ctx, x, y, r * .7, CHOQUE);
      else if (i % 3 === 1) circ(ctx, x, y, r * .28, '#fff');
    }
    // lacinho na pontinha do rabo
    if (n > 2) {
      const [tx, ty] = P(n - 1), [ux, uy] = P(n - 2);
      laco(ctx, tx + (ux - tx) * .3, ty + (uy - ty) * .3, cel * .36);
    }
    // colar de pérolas logo atrás da cabeça
    if (n > 1) {
      const [hx, hy] = P(0), [sx, sy] = P(1);
      const mx = (hx + sx) / 2, my = (hy + sy) / 2, dx = (hx - sx) / cel, dy = (hy - sy) / cel;
      for (let k = -2; k <= 2; k++) {
        const px = mx - dy * k * cel * .17 - dx * (Math.abs(k) * cel * .06 + cel * .08), py = my + dx * k * cel * .17 - dy * (Math.abs(k) * cel * .06 + cel * .08);
        circ(ctx, px, py, cel * .09, '#fff8fb'); circ(ctx, px - cel * .02, py - cel * .02, cel * .025, '#fff');
        ctx.strokeStyle = 'rgba(214,59,132,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, cel * .09, 0, TAU); ctx.stroke();
      }
    }
    // cabeça, desenhada olhando para a direita e girada para a direção do movimento
    const [hx, hy] = P(0);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ANG[dir]); if (dir === 'esq') ctx.scale(1, -1); ctx.scale(cel, cel);
    circ(ctx, 0, 0, .58, CONTORNO); circ(ctx, 0, 0, .52, ROSA);
    elip(ctx, -.08, -.05, .3, .32, 0, 'rgba(255,255,255,.2)');
    // bochechas coradas
    elip(ctx, .02, -.4, .12, .07, 0, 'rgba(255,30,100,.55)'); elip(ctx, .02, .4, .12, .07, 0, 'rgba(255,30,100,.55)');
    // olhos com cílios
    for (const s of [-1, 1]) {
      const ex = .14, ey = s * .21;
      if (morta) {
        ctx.strokeStyle = ESCURO; ctx.lineWidth = .05; ctx.beginPath();
        ctx.moveTo(ex - .08, ey - .08); ctx.lineTo(ex + .08, ey + .08); ctx.moveTo(ex + .08, ey - .08); ctx.lineTo(ex - .08, ey + .08); ctx.stroke();
        continue;
      }
      circ(ctx, ex, ey, .17, '#fff'); circ(ctx, ex + .05, ey, .11, ESCURO);
      circ(ctx, ex + .08, ey - .04, .04, '#fff'); circ(ctx, ex + .02, ey + .04, .02, '#fff');
      ctx.strokeStyle = ESCURO; ctx.lineWidth = .045; ctx.lineCap = 'round';
      for (const a of [-.5, 0, .5]) {
        const ang = s * Math.PI / 2 + a * s; // para fora do olho
        ctx.beginPath(); ctx.moveTo(ex + Math.cos(ang) * .17, ey + Math.sin(ang) * .17); ctx.lineTo(ex + Math.cos(ang) * .29, ey + Math.sin(ang) * .29); ctx.stroke();
      }
    }
    // boquinha de batom
    coracao(ctx, .42, 0, .16, morta ? CONTORNO : CHOQUE);
    // laço na cabeça
    laco(ctx, -.22, -.5, .4);
    ctx.restore();
  }

  // ---------- brilhinhos quando ela come ----------
  function estrela(ctx, x, y, r, cor) {
    ctx.fillStyle = cor; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .35 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }
  const CORES_BRILHO = [CHOQUE, '#ffd166', '#fff', ROSA, '#c77dff'];
  function brilhos(lista, x, y, cel) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * TAU, v = cel * (1.5 + Math.random() * 2.5);
      lista.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, r: cel * (.12 + Math.random() * .12), cor: CORES_BRILHO[i % CORES_BRILHO.length] });
    }
  }
  function desenharBrilhos(ctx, lista, dt) {
    for (let i = lista.length - 1; i >= 0; i--) {
      const p = lista[i];
      p.vida -= dt / 600; if (p.vida <= 0) { lista.splice(i, 1); continue; }
      p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000;
      ctx.globalAlpha = p.vida; estrela(ctx, p.x, p.y, p.r * (0.6 + p.vida * .4), p.cor);
    }
    ctx.globalAlpha = 1;
  }

  window.Plataforma.arteCobrinha = { fruta, cobra, TIPOS, brilhos, desenharBrilhos, ROSA };
}
