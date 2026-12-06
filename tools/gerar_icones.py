"""Gera os ícones PNG do app (sem dependências). Uso: python3 tools/gerar_icones.py"""
import struct, zlib, os, math

AZUL = (36, 71, 214); BRANCO = (255, 255, 255); LARANJA = (255, 106, 43)
SS = 3  # supersampling

def dentro_ret_arred(x, y, s, r):
    if r <= 0: return True
    cx = min(max(x, r), s - r); cy = min(max(y, r), s - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r

def dist_seg(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)

def cor(x, y, s, raio, escala):
    # x,y em pixels; símbolo % centrado ocupando `escala` do lado
    if not dentro_ret_arred(x, y, s, raio): return None
    u = (x / s - 0.5) / escala + 0.5; v = (y / s - 0.5) / escala + 0.5
    if math.hypot(u - 0.27, v - 0.27) <= 0.13: return LARANJA
    if math.hypot(u - 0.73, v - 0.73) <= 0.13: return LARANJA
    if dist_seg(u, v, 0.25, 0.80, 0.75, 0.20) <= 0.065: return BRANCO
    return AZUL

def png(caminho, s, raio_frac, escala):
    raio = s * raio_frac; linhas = []
    for y in range(s):
        linha = bytearray([0])
        for x in range(s):
            r = g = b = a = 0
            for j in range(SS):
                for i in range(SS):
                    c = cor(x + (i + .5) / SS, y + (j + .5) / SS, s, raio, escala)
                    if c: r += c[0]; g += c[1]; b += c[2]; a += 1
            n = SS * SS
            linha += bytes([r // a, g // a, b // a, 255 * a // n]) if a else bytes(4)
        linhas.append(bytes(linha))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    dados = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', s, s, 8, 6, 0, 0, 0)) \
        + chunk(b'IDAT', zlib.compress(b''.join(linhas), 9)) + chunk(b'IEND', b'')
    open(caminho, 'wb').write(dados)

base = os.path.join(os.path.dirname(__file__), '..', 'icons')
png(os.path.join(base, 'icon-192.png'), 192, 0.22, 0.62)
png(os.path.join(base, 'icon-512.png'), 512, 0.22, 0.62)
png(os.path.join(base, 'maskable-512.png'), 512, 0, 0.5)   # área segura para Android
png(os.path.join(base, 'apple-touch-icon.png'), 180, 0, 0.6)  # iOS arredonda sozinho
png(os.path.join(base, 'favicon-32.png'), 32, 0.2, 0.7)
print('ok')
