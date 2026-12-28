"""Tráiler promocional de Cartagena Virtual, en horizontal (4K) y en vertical, con la misma toma de Cora (raw/cora/promo/).
  1. git archive HEAD | tar -x -C COPIA                                   (una copia, para no rodar código a medias)
  2. python scripts/promo/juego.py ancho|alto --copia COPIA --taller T    (los planos del juego)
     python scripts/promo/otros.py ancho|alto maquetas|crimenes|sombras --copia COPIA --taller T
  3. python scripts/promo/trailer.py ancho|alto|textos --taller T [--lamina]
Sale en maquetas/promo/. HUECOS son silencios añadidos antes de una palabra; CORTES, el plano que entra con cada palabra."""
import argparse, json, re, subprocess as sp, sys, wave
from pathlib import Path
import numpy as np
AQUI = Path(__file__).resolve().parent; RAIZ = AQUI.parents[1]; p = argparse.ArgumentParser(); p.add_argument('que', choices=['ancho', 'alto', 'textos', 'tiempos']); p.add_argument('--taller', type=Path, default=RAIZ / 'raw/taller-promo'); p.add_argument('--lamina', action='store_true'); a = p.parse_args(); T = a.taller; SALE = RAIZ / 'maquetas/promo'; VOZ = RAIZ / 'raw/cora/promo'; SR, FPS = 48000, 30
WEB = 'metamaxct.github.io/cartagena-virtual'; ENTRA = 1.3; TARJETA = 1.4  # segundos con la dirección, al final
# La misma frase, sacada de la narración que lleva la maqueta en cada idioma
IDIOMAS = [('es', 'Español', 'Bienvenidos a Cabo de Palos.', 'maq-cabo1'), ('en', 'English', 'Welcome to Cabo de Palos.', 'maq-cabo6'), ('fr', 'Français', 'Bienvenue à Cabo de Palos.', 'maq-cabo8')]
TROZO = {l: json.loads((RAIZ / f'assets/dioramas/voz/cabo-{l}.json').read_text('utf8'))['frases'][0] for l, *_ in IDIOMAS}; PAUSA = .28; DICHO = sum(y - x + PAUSA for x, y in TROZO.values())
guion = [re.sub(r'\[[^\]]*\]\s*', '', l) for l in (AQUI / 'guion.txt').read_text('utf8').splitlines() if l.strip() and l[0] != '#']; PAL = [w for l in guion for w in l.split()]
FRASE = [k for k, l in enumerate(guion) for _ in l.split()]
def lee(f): return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], stdout=sp.PIPE, check=True).stdout, '<f4').astype('f8')
def oidas(n):
    j = VOZ / f'{n}.json'
    if not j.exists():
        sys.path.insert(0, str(RAIZ / 'scripts/shorts')); v = sys.argv; sys.argv = ['x']; import shorts; sys.argv = v; j.write_text(json.dumps([[w, float(x), float(y)] for w, x, y in shorts.oye(shorts.lee(VOZ / f'{n}.mp3', 16000))], ensure_ascii=False), 'utf8')
    return json.loads(j.read_text('utf8'))
O = oidas('guion'); assert len(O) == len(PAL), (len(O), len(PAL))
def busca(w, n=0): return [i for i, x in enumerate(PAL) if re.sub(r'\W', '', x.lower()) == w][n]
HUECOS = [('cartagena', 1, .55), ('calles', 0, .1), ('conduce', 0, .45), ('derrapa', 0, .5), ('salta', 0, .85), ('y', 2, 1.05), ('sal', 0, 1.2), ('aunque', 0, .25), ('cambia', 0, .7), ('y', 4, .45), ('quieres', 0, .5), ('más', 1, 0), ('un', 0, .6), ('y', 6, .45), ('donde', 0, .15), ('es', 0, .7 + DICHO)]
H = {busca(w, n): h for w, n, h in HUECOS}; W = []; mas = ENTRA
for i, (_, x, y) in enumerate(O): mas += H.get(i, 0); W.append([x + mas, y + mas])
FINVOZ = W[-1][1]; DIRE = round((FINVOZ + .3) * FPS) / FPS; DUR = DIRE + TARJETA; HABLA = []; x = W[busca('tú')][1] + .45
for l, *_ in IDIOMAS: HABLA.append((x, x + TROZO[l][1] - TROZO[l][0])); x = HABLA[-1][1] + PAUSA
t = lambda w, n=0, d=-.1: W[busca(w, n)][0] + d
CORTES = [('amanece', 0, 0), ('titulo', t('cartagena', 1, -.3), 0), ('calles', t('calles'), .2), ('plaza', t('plazas'), .4), ('muralla', t('murallas'), .5), ('romano', t('con'), .3),
  ('calle', t('conduce', 0, -.2), 1.0), ('derrape', t('derrapa', 0, -.25), 1.95), ('salto', t('salta', 0, -.2), .35), ('despega', t('y', 2, -.1), .45), ('vuelo', t('volar', 0, .35), 1.3),
  ('bahia', t('sal'), .7), ('lancha', t('aunque'), .07), ('reloj', t('cambia'), 0), ('sol', t('sol'), 0), ('lluvia', t('lluvia'), 0), ('temporal', t('rayos'), 0), ('noche', t('noche', 0, -.25), 0),
  ('trafico', t('y', 4), .3), ('terraza', t('viva', 0, -.15), .3), ('docu', t('quieres'), 0),
  ('maq-teatro', t('más', 1), .1), ('maq-galeras', t('cincuenta', 0, -.05), .5), ('maq-encuentro', t('miniaturas', 0, .1), .8), ('maq-aviones', t('los'), .5), ('maq-s80', t('hoy', 0, -.15), .5),
  ('crimenes', t('un', 0, -.35), 4.4), ('crimenes', t('reales', 0, -.05), None), ('sombras', t('y', 6, -.2), None), ('sombras', t('donde', 0, -.1), None), *((q[3], x - .14, .1) for q, (x, _) in zip(IDIOMAS, HABLA)), ('cierre', t('es', 0, -.25), 0)]
ORIGEN = {('crimenes', 1): 44.0, ('sombras', 0): 5.0, ('sombras', 1): 36.95}  # segundo del tráiler del que sale cada plano; se ve en las láminas
NIVELES = []
CORTA = {'maq-s80': .36, 'maq-galeras': .22}  # en vertical salen del plano ancho, recortado desde esa fracción
def planos():
    v = {}; L = []
    for i, (n, x, off) in enumerate(CORTES):
        if off is None or n in ('crimenes', 'sombras'): k = v.get(n, 0); v[n] = k + 1; off = ORIGEN.get((n, k), off)
        L.append([n, round(x * FPS), off])
    for q, z in zip(L, L[1:] + [[0, round(DUR * FPS)]]): q.append(z[1])
    return L
ETIQ = {'derrape': 'Freno de mano', 'salto': 'Salto con propulsores', 'vuelo': 'Vuelo libre sobre la ciudad', 'bahia': 'Navegación por la bahía', 'lancha': 'Oleaje y temporal', 'reloj': 'Del amanecer a la noche', 'trafico': 'Tráfico, autobuses y peatones', 'docu': 'Documentales narrados', 'maq-teatro': 'Cartagena en miniatura', 'crimenes': 'Crímenes de Cartagena', 'sombras': 'Teatro de sombras'}

# ---------- rótulos (ASS) ----------
def rotulos(alta, f):
    w, h = (1080, 1920) if alta else (1920, 1080); hh = lambda s: f'{int(s // 3600)}:{int(s // 60 % 60):02d}:{s % 60:05.2f}'; E = []; X = w // 2
    L = ['[Script Info]', 'ScriptType: v4.00+', f'PlayResX: {w}', f'PlayResY: {h}', 'WrapStyle: 2', 'ScaledBorderAndShadow: yes', '', '[V4+ Styles]', 'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding']
    est = lambda n, fu, tam, col, bold=0, it=0, sp_=0, borde=0, somb=0: L.append(f'Style: {n},{fu},{tam},{col},&H00FFFFFF,&H00120A06,&H90000000,{bold},{it},0,0,100,100,{sp_},0,1,{borde},{somb},5,40,40,40,1')
    est('Voz', 'Segoe UI Black', 70 if alta else 56, '&H00FFFFFF', 0, 0, 0, 6, 1); est('Titulo', 'Georgia', 118 if alta else 150, '&H00F0FAFF', -1, 0, 0, 3, 5); est('Sub', 'Georgia', 42 if alta else 46, '&H00C8E6FA', 0, -1, 0, 0, 3); L.append(f"Style: Chapa,Segoe UI Semibold,{46 if alta else 38},&H00F0FAFF,&H00FFFFFF,&H50120A06,&H50120A06,0,0,0,0,100,100,1,0,3,14,0,5,40,40,40,1"); est('Url', 'Segoe UI', 84 if alta else 92, '&H004DCFFF', -1, 0, 0, 0, 3); est('Lengua', 'Segoe UI Semibold', 50 if alta else 40, '&H00F0FAFF'); L[-1] = L[-1].replace(',0,1,0,0,5,', ',0,3,14,0,5,'); est('Pie', 'Segoe UI', 24 if alta else 24, '&H00D0DCE6', 0, 0, 0, 0, 2); est('Caja', 'Arial', 20, '&H00000000')
    L += ['', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']; di = lambda x, y, s, tx, capa=5: E.append(f'Dialogue: {capa},{hh(x)},{hh(y)},{s},,0,0,0,,{tx}')
    # título
    x0, x1 = W[busca('cartagena', 1)][0] - .1, t('calles') ; yt = 420 if alta else 215
    if alta: di(x0, x1, 'Titulo', rf'{{\pos({X},{yt})\fad(180,120)\fscx92\fscy92\t(0,1600,\fscx100\fscy100)}}Cartagena\NVirtual')
    else: di(x0, x1, 'Titulo', rf'{{\pos({X},{yt})\fad(180,120)\fscx92\fscy92\t(0,1600,\fscx100\fscy100)}}Cartagena Virtual')
    # subtítulos palabra a palabra
    i0, i1 = busca('cartagena', 1), busca('calles'); gr = []
    for i, s in enumerate(PAL):
        if i0 <= i < i1: continue
        g = gr[-1] if gr else None
        if not g or FRASE[g[-1]] != FRASE[i] or i - g[-1] > 1 or re.search(r'[.?!]$', PAL[g[-1]]) or len(' '.join(PAL[k] for k in g)) + len(s) > 34: gr.append([i])
        else: g.append(i)
    for j, g in enumerate(gr):  # una palabra de enlace no cierra grupo
        while j + 1 < len(gr) and len(g) > 1 and FRASE[g[0]] == FRASE[gr[j + 1][0]] and re.sub(r'\W', '', PAL[g[-1]].lower()) in {'de', 'la', 'el', 'los', 'y', 'a', 'en', 'tu', 'un', 'que', 'con', 'más', 'no', 'se'}: gr[j + 1].insert(0, g.pop())
    ys = 1400 if alta else 965
    for j, g in enumerate(gr):
        fin = min(W[g[-1]][1] + .4, W[gr[j + 1][0]][0] - .04 if j + 1 < len(gr) else DIRE)
        if g[-1] == busca('tú'): fin = min(fin, HABLA[0][0] - .16)
        for k, i in enumerate(g):
            x = W[i][0] - (.04 if k == 0 else 0); y = W[g[k + 1]][0] if k + 1 < len(g) else fin
            tl = sum(len(PAL[q]) + 1 for q in g); co = min(range(1, len(g)), key=lambda z: abs(sum(len(PAL[q]) + 1 for q in g[:z]) - tl / 2)) if alta and tl > 21 else 0; tx = ''.join((r'\N' if co and n == co else ' ' if n else '') + (r'{\c&H4DCFFF&}' if q == i else r'{\c&HFFFFFF&}') + PAL[q] for n, q in enumerate(g)); di(x, y, 'Voz', rf'{{\pos({X},{ys})}}' + tx)
    # los idiomas: el que suena, encendido
    for n, ((x, y), (*_, frase, _)) in enumerate(zip(HABLA, IDIOMAS)):
        z = HABLA[n + 1][0] - .14 if n + 1 < len(HABLA) else t('es', 0, -.25); x -= .14; di(x, z, 'Voz', rf'{{\pos({X},{ys})}}{frase}'); xs = [X - 270, X, X + 270] if alta else [X - 235, X, X + 235]
        for k, (_, nombre, *_) in enumerate(IDIOMAS): di(x, z, 'Lengua', rf'{{\pos({xs[k]},{ys - (150 if alta else 110)})' + (r'\3c&H4DCFFF&\c&H120A06&' if k == n else r'\3a&H70&\alpha&H30&\3a&H70&') + '}' + nombre)
    # chapas de sección
    vistos = set()
    for n, u, _, v in planos():
        if n in ETIQ and n not in vistos: vistos.add(n); z = {'derrape': v, 'reloj': next(q[3] for q in planos() if q[0] == 'noche'), 'trafico': next(q[3] for q in planos() if q[0] == 'terraza'), 'maq-teatro': next(q[3] for q in planos() if q[0] == 'maq-s80')}.get(n, max(q[3] for q in planos() if q[0] == n)); di(u / FPS + .08, z / FPS, 'Chapa', (rf'{{\pos({X},300)' if alta else r'{\an7\pos(84,74)') + r'\fad(160,80)}' + ETIQ[n])
    # la dirección: sola, grande y de golpe, en los últimos fotogramas
    fin = DUR + .1; di(DIRE, fin, 'Caja', rf'{{\an7\pos(0,0)\alpha&H48&\p1}}m 0 0 l {w} 0 l {w} {h} l 0 {h}{{\p0}}', 1); yu = 900 if alta else 520
    di(DIRE, fin, 'Url', rf'{{\pos({X},{yu})}}' + (WEB.replace('/', r'\N/') if alta else WEB)); di(DIRE, fin, 'Pie', rf'{{\pos({X},{1130 if alta else 660})}}Voz sintética: Cora (ElevenLabs) · Mapa: © colaboradores de OpenStreetMap · IGN')
    f.write_text('\n'.join(L + E) + '\n', 'utf8')

# ---------- los documentales: tres ilustraciones propias como láminas sobre la mesa ----------
def laminas(alta, f, n):
    from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
    w, h = (1080, 1920) if alta else (3840, 2160); ims = [Image.open(RAIZ / f'assets/cronicas/rutas/{k}.webp').convert('RGB') for k in ('numancia', 'bandera', 'escuadra')]; lado = 760 if alta else 1300
    fondo = ImageEnhance.Brightness(ims[0].resize((w // 8, w // 8)).crop((0, 0, w // 8, h // 8)) if not alta else ims[0].resize((h // 8, h // 8)).crop((60, 0, 60 + w // 8, h // 8))).enhance(.34).filter(ImageFilter.GaussianBlur(14)).resize((w, h), Image.BICUBIC); cartas = []
    for im, g in zip(ims, (-5, 4, -2)):
        m = lado // 22; c = Image.new('RGBA', (lado + 2 * m, lado + 2 * m), (246, 238, 220, 255)); c.paste(im.resize((lado, lado), Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 60, 2)), (m, m)); d = Image.new('RGBA', (c.width + 160, c.height + 160)); s = Image.new('RGBA', d.size); s.paste((0, 0, 0, 170), (80, 100, 80 + c.width, 100 + c.height)); s = s.filter(ImageFilter.GaussianBlur(24)); s.alpha_composite(c, (80, 80)); cartas.append(s.rotate(g, Image.BICUBIC, expand=True))
    pos = [(w * .5, h * .36), (w * .5, h * .56), (w * .5, h * .46)] if alta else [(w * .23, h * .5), (w * .77, h * .5), (w * .5, h * .5)]
    pr = sp.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', str(f)], stdin=sp.PIPE)
    for i in range(n):
        b = fondo.copy().convert('RGBA')
        for k, (c, (cx, cy)) in enumerate(zip(cartas, pos)):
            u = min(1, max(0, (i / FPS + .2 - k * n / FPS / 3.4) / .32))
            if u <= 0: continue
            e = 1 - (1 - u) ** 3; z = b_ = 1.0 + .03 * i / n; q = c.resize((int(c.width * z), int(c.height * z)), Image.BILINEAR); dx, dy = ((0, h * .9) if alta else ((-1, 1, 0)[k] * w * .6, h * .9 * (k == 2))); x, y = int(cx + dx * (1 - e) - q.width / 2), int(cy + dy * (1 - e) - q.height / 2); capa = Image.new('RGBA', b.size); capa.paste(q, (x, y)); b.alpha_composite(capa)
        pr.stdin.write(b.convert('RGB').tobytes())
    pr.stdin.close(); assert pr.wait() == 0

# ---------- sonido ----------
def sonido(f):
    N = int(DUR * SR); M = np.zeros((N + SR * 6, 2)); F = np.zeros_like(M); rnd = np.random.default_rng(11); B = 60 / 122; tt = lambda s: np.arange(int(s * SR)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def pon(D, x0, x, g=1., pan=0.):
        i = int(x0 * SR)
        if i < 0: x = x[-i:]; i = 0
        x = x[:len(D) - i]; D[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.41; D[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.41
    def banda(x, lo, hi): X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); X *= (1 / (1 + (lo / np.maximum(q, 1)) ** 4)) * (1 / (1 + (q / hi) ** 4)); return np.fft.irfft(X, len(x))
    ruido = lambda s, lo, hi: (lambda x: x / (np.abs(x).max() + 1e-9))(banda(rnd.normal(size=int(s * SR)), lo, hi))
    def bombo(): z = tt(.4); return np.sin(2 * np.pi * (46 * z + 10 * (1 - np.exp(-z * 30)))) * np.exp(-z * 9)
    def caja(): z = tt(.22); return (rnd.normal(size=len(z)) * np.exp(-z * 26) * .6 + np.sin(2 * np.pi * 190 * z) * np.exp(-z * 30)) * .6
    def plato(k=70): z = tt(.07); return np.diff(rnd.normal(size=len(z)), prepend=0) * np.exp(-z * k)
    def cuerda(m, s=.8):
        q = int(SR / hz(m)); b = np.convolve(rnd.uniform(-1, 1, q), np.ones(3) / 3, 'same'); n = int(s * SR); y = np.empty(n)
        for i in range(0, n, q): k = min(q, n - i); y[i:i + k] = b[:k]; b = (b * .5 + np.roll(b, 1) * .5) * .992
        return y * np.minimum(1, (n - np.arange(n)) / 2000)
    def sierra(m, s):  # colchón: varias sierras suaves
        z = tt(s); x = sum(np.sin(2 * np.pi * hz(m) * k * z * (1 + d)) / k ** 1.5 for k in range(1, 7) for d in (-.003, 0, .0034)); return x * np.minimum(1, z * 5) * np.minimum(1, (s - z) * 5) / 4
    def bajo(m, s): z = tt(s); return np.tanh(2 * (np.sin(2 * np.pi * hz(m) * z) + .4 * np.sin(4 * np.pi * hz(m) * z))) * np.minimum(1, z * 200) * np.exp(-z * 2.5) * np.minimum(1, (s - z) * 80)
    def campana(m, s=1.6): z = tt(s); return (np.sin(2 * np.pi * hz(m) * z) + .4 * np.sin(2 * np.pi * hz(m) * 2.76 * z) * np.exp(-z * 6)) * np.exp(-z * 3)
    C = {n: x for n, x, _ in reversed(CORTES)}; accion, clima, vida, histo, crimen, sombra, lengua, fin = C['calle'], C['reloj'], C['trafico'], C['docu'], C['crimenes'], C['sombras'], C[IDIOMAS[0][3]], C['cierre']
    AC = [(38, (62, 65, 69)), (34, (62, 65, 70)), (41, (60, 65, 69)), (36, (60, 64, 67))]; base = accion - 8 * 4 * B  # el compás cae justo con «Conduce»
    for c in range(60):
        x0 = base + c * 4 * B
        if x0 > DUR: break
        b, ac = AC[c % 4]
        for k in range(16):
            x = x0 + k * B / 4
            if x < 0.02 or x > DIRE - .02: continue
            if crimen - .05 <= x < lengua - .05: continue
            lleno = accion - .02 <= x < clima or x >= fin; medio = vida <= x < crimen or lengua - .05 <= x < fin
            if lleno and k % 4 == 0 or medio and k in (0, 7, 10): pon(M, x, bombo(), .85 if lleno else .6)
            if (lleno or medio) and k in (4, 12): pon(M, x, caja(), .42 if lleno else .28)
            if lleno or medio: pon(M, x, plato(45 if k % 4 == 2 else 100), .16 if k % 4 == 2 else .07, .3)
            if lleno and k % 2 == 0 or medio and k in (0, 6, 10): pon(M, x, bajo(b, B * .45), .3)
            if (k % 2 == 0 if not lleno else k % 4 != 1): pon(M, x, cuerda(ac[(k // 2 + c) % 3] + 12 * (k in (6, 10, 14)), .7), .26 if x > accion else .2 + .1 * (x / accion), (-.4, .4)[k // 2 % 2])
        if x0 + 4 * B > 0 and not crimen - 1 <= x0 < lengua - .6 and x0 < FINVOZ:
            for m in ac: pon(M, x0, sierra(m, 4 * B + .15), .055)
    for s0, s1 in ((max(0, accion - 1.6), accion), (lengua - .7, lengua), (fin - .9, fin)): z = tt(s1 - s0); pon(M, s0, ruido(s1 - s0, 900, 9000) * (z / z[-1]) ** 2.5, .3)  # subidas
    for x in (accion, fin): pon(M, x, bombo(), 1.2); pon(M, x, ruido(1.4, 2500, 12000) * np.exp(-tt(1.4) * 3), .22)
    L = sombra - crimen; z = tt(L + .4); pon(M, crimen, (np.sin(2 * np.pi * 55 * z) + .6 * np.sin(2 * np.pi * 58.3 * z)) * np.minimum(1, z * 4) * np.minimum(1, (z[-1] - z) * 3), .22)
    for x in np.arange(crimen + .15, sombra - .2, .86): pon(M, x, bombo(), .55); pon(M, x + .23, bombo(), .35)
    L = lengua - sombra; z = tt(L); pon(M, sombra, (np.sin(2 * np.pi * 73.4 * z) + .5 * np.sin(2 * np.pi * 77.8 * z)) * np.minimum(1, z * 3) * np.minimum(1, (z[-1] - z) * 3), .12)
    for i, m in enumerate((86, 81, 77, 80, 74, 81, 73)): pon(M, sombra + .1 + i * .55, campana(m), .07, (-.4, .4)[i % 2])
    pon(M, DIRE, bombo(), 1.); [pon(M, DIRE, cuerda(m, 2.4), .4, q) for m, q in ((50, 0), (62, .3), (69, -.3), (74, .1))]
    for d, g in ((.031, .2), (.053, .15), (.089, .1), (.137, .07)): k = int(d * SR); M[k:] += M[:-k] * g
    # efectos, también por código
    u = C['derrape']; n = 1.5; z = tt(n); pon(F, u + .1, ruido(n, 700, 2600) * (.6 + .4 * np.sin(2 * np.pi * (31 * z + 3 * np.sin(9 * z)))) * np.minimum(1, z * 12) * np.minimum(1, (n - z) * 3), .22)
    u = C['calle']; z = tt(1.4); pon(F, u, np.tanh(3 * sum(np.sin(2 * np.pi * k * (62 * z + 14 * z * z)) / k for k in (1, 2, 3, 5))) * np.minimum(1, z * 6) * np.minimum(1, (1.4 - z) * 4), .07)
    u = C['salto']; z = tt(2.2); pon(F, u + .2, ruido(2.2, 1800, 9000) * np.minimum(1, z * 30) * np.exp(-z * 1.7), .3); u = C['despega']; z = tt(3.4); pon(F, u, ruido(3.4, 250, 1400) * np.minimum(1, z * 2) * np.minimum(1, (3.4 - z)), .16)
    u = C['bahia']; n = C['reloj'] - u; z = tt(n); pon(F, u, ruido(n, 200, 2400) * (.6 + .4 * np.sin(2 * np.pi * .8 * z)) * np.minimum(1, z * 5) * np.minimum(1, (n - z) * 5), .16); pon(F, C['lancha'] + .7, ruido(1.1, 400, 6000) * np.exp(-tt(1.1) * 4), .4)
    lluvia = lambda x, n, g: pon(F, x, ruido(n, 1500, 9000) * np.minimum(1, tt(n) * 12) * np.minimum(1, (n - tt(n)) * 12), g); lluvia(C['lancha'], C['reloj'] - C['lancha'], .06); lluvia(C['lluvia'], C['noche'] - C['lluvia'], .13)
    z = tt(2.6); trueno = ruido(2.6, 30, 260) * (np.exp(-z * 1.8) + .5 * np.exp(-((z - .5) / .15) ** 2)) * np.minimum(1, z * 60); pon(F, C['temporal'] + .02, trueno, .75)
    z = tt(1.5); pon(F, C['noche'] + .1, np.sin(2 * np.pi * 4300 * z) * (np.sin(2 * np.pi * 17 * z) > .2) * (np.sin(2 * np.pi * 2.2 * z) > -.2) * np.minimum(1, (1.5 - z) * 3), .02, .4)
    for n in ('calles', 'plaza', 'muralla', 'romano', 'docu', 'maq-teatro', 'maq-galeras', 'maq-encuentro', 'maq-aviones', 'maq-s80', *(q[3] for q in IDIOMAS)): z = tt(.3); pon(F, C[n] - .12, ruido(.3, 700, 5000) * np.sin(np.pi * z / .3) ** 2, .13)
    # la voz: a trozos, con sus huecos, y todo lo demás se aparta
    def iguala(q):  # Cora susurra alguna frase: cada trozo se acerca al mismo nivel
        e = np.sqrt(np.convolve(q * q, np.ones(960) / 960, 'same')); hab = e > e.max() * .15; k = 10 ** (np.clip(20 * np.log10(.115 / np.sqrt(np.mean(q[hab] ** 2))), -3, 14) / 20); NIVELES.append((round(len(q) / SR, 2), round(20 * float(np.log10(k)), 1), round(20 * float(np.log10(np.sqrt(np.mean((q[hab] * k) ** 2)))), 1))); return q * k
    V = np.zeros(N + SR * 6); nv = lambda x: x * (.115 / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2))); g = nv(lee(VOZ / 'guion.mp3')); ini, mas = 0, ENTRA
    for i in sorted(H) + [None]:
        c = len(g) if i is None else int(((O[i - 1][2] + O[i][1]) / 2 if O[i][1] - O[i - 1][2] > .06 else O[i][1] - .02) * SR); q = iguala(g[ini:c].copy()); r = min(240, len(q) // 2); q[:r] *= np.linspace(0, 1, r); q[-r:] *= np.linspace(1, 0, r); d = int(mas * SR) + ini; V[d:d + len(q)] += q; ini = c
        if i is not None: mas += H[i]
    for (l, *_), (x, _) in zip(IDIOMAS, HABLA):
        u, v = TROZO[l]; d = nv(lee(RAIZ / f'assets/dioramas/voz/cabo-{l}.mp3')[int((u - .08) * SR):int((v + .12) * SR)]); d[:960] *= np.linspace(0, 1, 960); d[-2400:] *= np.linspace(1, 0, 2400); i = int((x - .08) * SR); V[i:i + len(d)] += d
    m = np.abs(V); print('picos de voz', round(float(m.max()), 2)); V = np.sign(V) * np.where(m > .4, .4 + .22 * np.tanh((m - .4) / .22), m)  # doma los golpes de las frases susurradas
    e = np.abs(V)[:len(V) // 480 * 480].reshape(-1, 480).max(1) > .012; e = np.convolve(e.astype(float), np.ones(31), 'same') > 0; e = np.convolve(e.astype(float), np.hanning(25) / np.hanning(25).sum(), 'same'); duck = np.interp(np.arange(N), np.arange(len(e)) * 480, 1 - e * .62)
    x = np.tanh(M[:N] * .9) * .34 * duck[:, None] + F[:N] * .8 * (duck[:, None] * .5 + .5); x *= np.interp(np.arange(N) / SR, [0, .25, DUR - .7, DUR], [0, 1, 1, 0])[:, None]; y = x + V[:N, None]
    with wave.open(str(f), 'wb') as q: q.setnchannels(2); q.setsampwidth(2); q.setframerate(SR); q.writeframes((y * min(.7, .97 / np.abs(y).max()) * 32767).astype('<i2').tobytes())
def nivel(f): s = sp.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128=peak=true', '-f', 'null', '-'], stderr=sp.PIPE).stderr.decode('utf8', 'replace').rsplit('Summary', 1)[1]; return float(re.search(r'I:\s+(-?[\d.]+)', s)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', s)[1])

def haz(alta):
    fo = 'alto' if alta else 'ancho'; L = planos(); w, h = (1080, 1920) if alta else (3840, 2160)
    if a.lamina: w, h = (540, 960) if alta else (1280, 720)
    n = next(q for q in L if q[0] == 'docu')
    if not (T / f'docu-{fo}.mp4').exists(): laminas(alta, T / f'docu-{fo}.mp4', n[3] - n[1] + 2)
    rotulos(alta, T / f'rotulos-{fo}.ass'); ent, fil = [], []
    for i, (m, u, off, v) in enumerate(L):
        cu = alta and m in CORTA; fi = f'{m}-ancho.mp4' if cu else f'{m}-{fo}.mp4'; pre = f'crop=1215:2160:{int(3840 * CORTA[m])}:0,' if cu else ''; ent += ['-ss', f'{off:.3f}', '-i', fi]; fil.append(f'[{i}:v]{pre}trim=end_frame={v - u},setpts=PTS-STARTPTS,scale={w}:{h}:flags=lanczos,fps=30,setsar=1,format=yuv420p[v{i}]')
        d = float(sp.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(T / fi)], stdout=sp.PIPE).stdout); assert off + (v - u) / FPS <= d + .001, f'{m}: dura {d} y hace falta hasta {off + (v - u) / FPS:.2f}'
    fil.append(''.join(f'[v{i}]' for i in range(len(L))) + f'concat=n={len(L)}:v=1:a=0,fade=t=in:d=0.4,fade=t=out:st={DUR - .2:.2f}:d=0.2,ass=rotulos-{fo}.ass[v]')
    if a.lamina:
        q = [round(u + (v - u) * k) for _, u, _, v in L for k in (.15, .85)]; col = 12 if alta else 6; wv, hv = (160, 284) if alta else (320, 180); fil[-1] = fil[-1][:-3] + f",select='{'+'.join(f'eq(n,{k})' for k in q)}',scale={wv}:{hv},tile={col}x{-(-len(q) // col)}[v]"
        sp.run(['ffmpeg', '-v', 'error', '-y', *ent, '-filter_complex', ';'.join(fil), '-map', '[v]', '-frames:v', '1', '-q:v', '3', f'lamina-{fo}.jpg'], check=True, cwd=T); print(T / f'lamina-{fo}.jpg'); return
    wav = T / 'sonido.wav'; sonido(wav); I, _ = nivel(wav); SALE.mkdir(parents=True, exist_ok=True); f = SALE / ('trailer-vertical.mp4' if alta else 'trailer.mp4')
    sp.run(['ffmpeg', '-v', 'error', '-y', *ent, '-i', str(wav), '-filter_complex', ';'.join(fil), '-map', '[v]', '-map', f'{len(L)}:a', '-c:v', 'h264_nvenc', '-preset', 'p6', '-rc', 'vbr', '-b:v', '16M' if alta else '40M', '-maxrate', '24M' if alta else '60M', '-bufsize', '48M' if alta else '120M', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-af', f'volume={-14 - I + .4:.2f}dB,aresample=192000,alimiter=limit=0.8:attack=2:release=60:level=false,aresample=48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', '-metadata', 'title=Cartagena Virtual · Tráiler', '-metadata:s:a:0', 'language=spa', str(f)], check=True, cwd=T)
    print(f, f'{f.stat().st_size / 1e6:.0f} MB', 'volumen', nivel(f), flush=True)
def textos():
    SALE.mkdir(parents=True, exist_ok=True); X = 'Cartagena entera, en tu navegador. Conduce, derrapa, salta y vuela con el coche eléctrico sobre los tejados; sal a navegar con la mar en calma o con temporal; cambia la hora y el cielo. Y si quieres historias: documentales narrados, más de cincuenta maquetas en 3D de los neandertales a hoy, un libro desplegable de crímenes reales y un teatro de sombras donde la luz la llevas tú. Los documentales y las maquetas se escuchan en español, inglés y francés.'
    N = 'Proyecto independiente. Recreación digital interpretativa: no es una réplica exacta de la ciudad. Todas las imágenes salen del propio proyecto. Las ilustraciones de los documentales, los recortes del libro y las sombras están hechos con IA. Narración con voz sintética (Cora, ElevenLabs). Música y sonidos creados por código.\n\nDatos del mapa: © colaboradores de OpenStreetMap (ODbL) e Instituto Geográfico Nacional.'
    TG = '#Cartagena #CartagenaVirtual #RegiónDeMurcia #HistoriaDeEspaña #VideojuegoGratis #ThreeJS'
    w = {'youtube.txt': f"""TÍTULO
Cartagena Virtual: conduce, vuela y navega por toda la ciudad | Tráiler

DESCRIPCIÓN
{X}

Gratis y sin instalar nada:
https://{WEB}/

{N}

{TG}

ETIQUETAS
cartagena, cartagena virtual, cartagena españa, videojuego de cartagena, juego gratis navegador, simulador de conducción, historia de cartagena, maquetas 3d, región de murcia, tráiler

AL SUBIRLO
Vídeo: trailer.mp4 · Miniatura: miniatura.jpg · Subtítulos: trailer.es.srt · Contenido alterado o sintético: sí (voz e ilustraciones)
""", 'vertical-youtube.txt': f"""TÍTULO
Cartagena entera, gratis y en tu navegador #Shorts

DESCRIPCIÓN
{X}

https://{WEB}/

{N}

{TG} #Shorts

AL SUBIRLO
Vídeo: trailer-vertical.mp4 · Contenido alterado o sintético: sí (voz e ilustraciones)
""", 'vertical-instagram.txt': f"""TEXTO
¿Y si pudieras tener Cartagena entera en tu navegador? 🚗🚤🌩️

{X}

Es gratis y no hay que instalar nada: enlace en la bio.

{N}

{TG} #Reels

AL SUBIRLO
Vídeo: trailer-vertical.mp4 · Portada: portada.jpg · Enlace para la bio: https://{WEB}/ · Texto alternativo: Tráiler de Cartagena Virtual. Un coche eléctrico despega sobre el puerto de Cartagena al atardecer.
"""}
    for f, s in w.items(): (SALE / f).write_text(s, 'utf8', newline='\n')
    # subtítulos, con la dirección escrita
    L = []; g = []
    for i, s in enumerate(PAL):
        g.append(i)
        if i + 1 == len(PAL) or FRASE[i + 1] != FRASE[i] or re.search(r'[.?!…]$', s) and len(' '.join(PAL[q] for q in g)) > 13: L.append([W[g[0]][0] - .05, W[i][1] + .4, ' '.join(PAL[q] for q in g)]); g = []
    L += [[x, y + .2, q[2]] for (x, y), q in zip(HABLA, IDIOMAS)] + [[DIRE, DUR, WEB]]; L.sort()
    for q, z in zip(L, L[1:]): q[1] = min(q[1], z[0] - .04)
    h = lambda s: '%02d:%02d:%02d,%03d' % (s // 3600, s // 60 % 60, s % 60, round(s * 1000) % 1000); (SALE / 'trailer.es.srt').write_text('\n'.join(f'{i + 1}\n{h(x)} --> {h(y)}\n{s}\n' for i, (x, y, s) in enumerate(L)), 'utf8', newline='\n')
    # miniatura y portada: el eléctrico sobre los tejados
    from PIL import Image, ImageDraw, ImageFilter, ImageFont
    import io
    for n, fo, off, tam, lin, y0, pt in (('miniatura', 'ancho', 1.3, (1280, 720), ['Cartagena', 'entera'], 400, 140), ('portada', 'alto', 1.3, (1080, 1920), ['Cartagena', 'entera, en tu', 'navegador'], 1080, 138)):
        b = sp.run(['ffmpeg', '-v', 'error', '-ss', str(off), '-i', str(T / f'despega-{fo}.mp4'), '-frames:v', '1', '-c:v', 'png', '-f', 'image2pipe', '-'], stdout=sp.PIPE, check=True).stdout; im = Image.open(io.BytesIO(b)).convert('RGB').resize(tam, Image.LANCZOS); F = ImageFont.truetype('C:/Windows/Fonts/seguibl.ttf', pt); s = Image.new('RGBA', tam); d = ImageDraw.Draw(s)
        for k, l in enumerate(lin): d.text((48, y0 + k * pt * 1.02), l, font=F, fill=(12, 8, 20, 230), stroke_width=12, stroke_fill=(12, 8, 20, 230))
        im.paste(s, (0, 0), s.filter(ImageFilter.GaussianBlur(7))); d = ImageDraw.Draw(im)
        for k, l in enumerate(lin): d.text((48, y0 + k * pt * 1.02), l, font=F, fill=(255, 207, 77) if k == len(lin) - 1 else (255, 255, 255), stroke_width=5, stroke_fill=(18, 10, 24))
        im.save(SALE / f'{n}.jpg', quality=93)
if __name__ == '__main__':
    print('duración', round(DUR, 2), 'dirección en', round(DIRE, 2)); [print(f'{u / FPS:6.2f} {(v - u) / FPS:5.2f} {n} desde {off}') for n, u, off, v in planos()] if a.que == 'tiempos' else None
    if a.que in ('ancho', 'alto'): haz(a.que == 'alto')
    if a.que == 'textos': textos()
