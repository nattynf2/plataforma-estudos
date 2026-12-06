"""Gera os ícones do app a partir do desenho em SVG, usando o Google Chrome (headless).
Uso: python3 tools/gerar_icones.py
Cria icons/icone.svg e os PNGs: icon-192, icon-512, maskable-512, apple-touch-icon, favicon-32."""
import os, shutil, subprocess, tempfile, time

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ICONS = os.path.join(RAIZ, 'icons')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
TINTA = '#3d1f33'

# Livro aberto (estudos) + dado (diversão) + lápis escrevendo, estilo adesivo.
ARTE = f'''
<g stroke="{TINTA}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
  <!-- capa do livro -->
  <path d="M256 418 C200 388 140 386 78 398 L78 262 C140 250 200 252 256 284 C312 252 372 250 434 262 L434 398 C372 386 312 388 256 418 Z" fill="#d1488d"/>
  <!-- páginas -->
  <path d="M256 396 C206 368 150 364 98 374 L98 246 C150 236 206 240 256 270 Z" fill="#fff"/>
  <path d="M256 396 C306 368 362 364 414 374 L414 246 C362 236 306 240 256 270 Z" fill="#fff"/>
  <path d="M256 270 L256 396" fill="none"/>
</g>
<g stroke="#f7b9d4" stroke-width="8" stroke-linecap="round" fill="none">
  <path d="M124 290 C160 284 196 286 228 298"/><path d="M124 318 C160 312 196 314 228 326"/><path d="M124 346 C160 340 196 342 228 354"/>
  <path d="M286 298 C318 286 352 284 388 290"/><path d="M286 326 C318 314 352 312 370 314"/>
</g>
<!-- dado -->
<g transform="rotate(-14 190 188)">
  <rect x="122" y="120" width="136" height="136" rx="30" fill="#fff" stroke="{TINTA}" stroke-width="9"/>
  <g fill="#d1488d"><circle cx="157" cy="155" r="13"/><circle cx="223" cy="155" r="13"/><circle cx="190" cy="188" r="13"/><circle cx="157" cy="221" r="13"/><circle cx="223" cy="221" r="13"/></g>
</g>
<!-- lápis -->
<g transform="translate(352 196) rotate(32)" stroke="{TINTA}" stroke-width="9" stroke-linejoin="round">
  <rect x="-26" y="-150" width="52" height="44" rx="14" fill="#ff9cc6"/>
  <rect x="-26" y="-112" width="52" height="22" fill="#d9ccf5"/>
  <rect x="-26" y="-90" width="52" height="150" fill="#ffe08a"/>
  <path d="M-26 60 L26 60 L0 122 Z" fill="#f8d3ad"/>
  <path d="M-9 100 L9 100 L0 122 Z" fill="{TINTA}" stroke-width="6"/>
</g>
<!-- brilhinhos -->
<g fill="#fff"><path d="M446 176 l9 22 22 9 -22 9 -9 22 -9 -22 -22 -9 22 -9z"/><path d="M96 150 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6z"/></g>
'''

FUNDO = '<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdcec"/><stop offset="1" stop-color="#ffaad0"/></linearGradient></defs>'

def svg(arredondado=True, escala=1.0):
    rx = 112 if arredondado else 0
    t = (1 - escala) * 256
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{FUNDO}'
            f'<rect width="512" height="512" rx="{rx}" fill="url(#f)"/>'
            f'<g transform="translate({t} {t + 10 * escala}) scale({escala})"><g transform="translate(0 -14)">{ARTE}</g></g></svg>')

def png(svg_txt, nome, lado):
    """Desenha em 512 px com o Chrome e reduz para o tamanho final com o sips (macOS)."""
    d = tempfile.mkdtemp()
    try:
        html = os.path.join(d, 'i.html')
        open(html, 'w').write('<html><body style="margin:0;background:transparent">'
                              + svg_txt.replace('<svg ', '<svg width="512" height="512" style="display:block" ', 1) + '</body></html>')
        saida = os.path.join(ICONS, nome)
        if os.path.exists(saida): os.remove(saida)
        proc = subprocess.Popen([CHROME, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={d}/c', '--hide-scrollbars',
                                 '--default-background-color=00000000', '--virtual-time-budget=500', '--window-size=512,512',
                                 f'--screenshot={saida}', 'file://' + html], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        # o Chrome às vezes não fecha sozinho depois de salvar: espera a imagem e encerra
        for _ in range(240):
            if proc.poll() is not None: break
            if os.path.exists(saida) and os.path.getsize(saida) > 0: time.sleep(1); break
            time.sleep(.25)
        if proc.poll() is None: proc.kill()
        if not os.path.exists(saida): raise SystemExit('falhou: ' + nome)
        if lado != 512:
            subprocess.run(['sips', '-z', str(lado), str(lado), saida], stdout=subprocess.DEVNULL, check=True)
    finally:
        shutil.rmtree(d, ignore_errors=True)

open(os.path.join(ICONS, 'icone.svg'), 'w').write(svg())
png(svg(), 'icon-512.png', 512)
png(svg(), 'icon-192.png', 192)
png(svg(), 'favicon-32.png', 32)
png(svg(False, .8), 'maskable-512.png', 512)       # Android recorta em círculo: arte na área segura
png(svg(False, .92), 'apple-touch-icon.png', 180)  # iOS arredonda sozinho
print('ok')
