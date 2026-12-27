"""Prepara los recortes y las manos del teatro de sombras. Uso: python scripts/sombras/recortes.py [barco isla zapato mano garra]
Entrada en raw/sombras/ (generado con Gemini a partir de texto); salida en assets/sombras/*.webp, un solo canal: blanco = cartón.
Las manos se guardan como distancia al borde (128 = contorno), un cuadro de cada dos: la página interpola y difumina sin perder la forma."""
import subprocess as sp, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
RAIZ = Path(__file__).resolve().parents[2]; ORI = RAIZ / 'raw/sombras'; SALE = RAIZ / 'assets/sombras'; SALE.mkdir(parents=True, exist_ok=True)
def guarda(a, nombre, q=88):
    Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(SALE / f'{nombre}.webp', quality=q, method=6, lossless=nombre in ('mano', 'garra', 'toca', 'palmas'))  # las manos sin pérdida: comprimidas, el borde sale dentado
    print(nombre, a.shape[::-1], (SALE / f'{nombre}.webp').stat().st_size // 1024, 'KB', flush=True)
SIRIO = ('barco', 'isla', 'viejo', 'ruina', 'navega', 'laud', 'rescate')
AIRE = ('cubo', 'halcon')  # cuelgan o vuelan: dejan un margen debajo, porque la última fila de un recorte se alarga hasta el suelo
def sinsuelo(a):
    """Quita la raya de suelo del dibujo: las filas de abajo que sobresalen por los lados. El suelo lo pone la página"""
    m = a > .5; F = [np.nonzero(f)[0] for f in m]; ancho = np.array([f[-1] - f[0] if len(f) else 0 for f in F]); n = len(a) // 10; tope = ancho[-n // 2:].max(); r = len(a) - 1
    while r > 0 and (ancho[r] > tope * .95 or len(a) - r < 8): r -= 1
    if len(a) - r < len(a) * .17: a = a[:r - 1]
    ys, xs = np.nonzero(a > .5); return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def recorte(nombre):
    tinta = lambda n: np.clip((255 - np.asarray(Image.open(ORI / f'{n}.jpg').convert('L')).astype('f4') - 60) / 135, 0, 1)
    a = tinta(nombre); ys, xs = np.nonzero(tinta({'ruina': 'viejo'}.get(nombre, nombre)) > .5); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]  # las ruinas usan la caja del faro viejo: es la misma roca
    if nombre not in SIRIO + AIRE: a = sinsuelo(a)
    L, n = nd.label(a > .3); t = nd.sum(a > .3, L, range(1, n + 1)); a = a * ~np.isin(L, [i + 1 for i in range(n) if t[i] < 30])  # motas
    W, H = 2048, 1152; aire = 26 if nombre in AIRE else 0; k = min((W - 24) / a.shape[1], (H - 12 - aire) / a.shape[0]); im = Image.fromarray((a * 255).astype('u1')).resize((round(a.shape[1] * k), round(a.shape[0] * k)), Image.LANCZOS); o = Image.new('L', (W, H)); o.paste(im, ((W - im.width) // 2, H - im.height - aire)); guarda(np.asarray(o), nombre)
def deriva(de, nombre, fn):
    """Una variante hecha a partir de otro recorte ya listo"""
    guarda(fn(np.asarray(Image.open(SALE / f'{de}.webp').convert('L')).astype('f4')), nombre)
def hundida(a):
    """La cama después de que alguien haya dormido: la colcha y la almohada bajan en el centro"""
    H, W = a.shape; y = np.arange(H)[:, None] * np.ones((1, W)); x = np.arange(W)[None] * np.ones((H, 1)); u = x / W; hoyo = 74 * np.exp(-((u - .50) / .17) ** 2) + 52 * np.exp(-((u - .80) / .045) ** 2); alto = np.clip((H * .80 - y) / (H * .30), 0, 1) * np.clip((u - .19) / .05, 0, 1) * np.clip((.90 - u) / .03, 0, 1)
    return nd.map_coordinates(a, [y - hoyo * alto, x], order=1, mode='nearest')
def marco(a):
    """La puerta, abierta: se vacía la hoja y queda el marco de piedra"""
    b = Image.fromarray(a.astype('u1')); W, H = b.size; ImageDraw.Draw(b).polygon([(round(W * x), round(H * y)) for x, y in HUECO], fill=0); return np.asarray(b).astype('f4')
def abierta(a):
    """La caja, con la tapa levantada: se separa la tapa y se pone de pie detrás, vista por dentro"""
    ys, xs = np.nonzero(a > 128); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); corte = y0 + round((y1 - y0) * .275); b = Image.fromarray(a.astype('u1')); tapa = b.crop((x0, y0 + 8, x1 + 1, corte - 6)); tapa = tapa.transpose(Image.FLIP_TOP_BOTTOM).resize((tapa.width, round(tapa.height * 1.5))); b.paste(0, (0, 0, b.width, corte)); b.paste(tapa, (x0, corte - tapa.height - 7))
    return np.asarray(b).astype('f4')
def falta(a):
    """La fila de mineros, con el hueco del segundo niño"""
    a = a.copy(); a[:, 1250:1630] = 0; return a
def octavo(a):
    """El último de la fila, solo y sin farol"""
    a = a.copy(); a[702:840, 1955:] = 0; a[:, :1745] = 0; m = nd.binary_dilation(a > 90, iterations=9); L, n = nd.label(m); t = nd.sum(m, L, range(1, n + 1)); a = a * (L == 1 + int(np.argmax(t))); ys, xs = np.nonzero(a > 90); im = Image.fromarray(a.astype('u1')).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); k = 1140 / im.height; im = im.resize((round(im.width * k), 1140), Image.LANCZOS); o = Image.new('L', (2048, 1152)); o.paste(im, ((2048 - im.width) // 2, 12)); return np.asarray(o).astype('f4')
def cupula():
    """La tumba de la cúpula: un dado de piedra y media naranja con el ojo abierto arriba"""
    W, H = 2048 * 2, 1152 * 2; im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); cx = W // 2; d.rectangle((cx - 1010, 1420, cx + 1010, H), fill=255); d.rectangle((cx - 1070, 1360, cx + 1070, 1440), fill=255); d.ellipse((cx - 930, 380, cx + 930, 2240), fill=255); d.rectangle((cx - 1010, 1440, cx + 1010, H), fill=255); d.rectangle((cx - 300, 0, cx + 300, 560), fill=0); d.rectangle((cx - 360, 470, cx - 300, 640), fill=255); d.rectangle((cx + 300, 470, cx + 360, 640), fill=255)
    d.pieslice((cx - 230, 1640, cx + 230, 2100), 180, 360, fill=0); d.rectangle((cx - 230, 1868, cx + 230, H), fill=0)
    for r in (300, 330): d.arc((cx - r, 1870 - r, cx + r, 1870 + r), 180, 360, fill=0, width=7)
    for k in range(1, 6):
        y = 640 + k * 118; r = max(0, 930 ** 2 - (1310 - y) ** 2) ** .5; d.arc((cx - r, y - 70, cx + r, y + 70), 12, 168, fill=0, width=6)
    for y in range(1530, H, 110):
        for z in (-1, 1): d.line((cx + z * 370, y, cx + z * 1010, y), fill=0, width=6)
        for x in range(430 + (y // 110 % 2) * 90, 1010, 190):
            for z in (-1, 1): d.line((cx + z * x, y, cx + z * x, y + 110), fill=0, width=6)
    a = np.asarray(im.resize((W // 2, H // 2), Image.LANCZOS)).astype('f4'); guarda(a, 'cupula')
def pozo():
    """Las paredes de un pozo de mina: roca a los dos lados y codales de madera. Casa consigo mismo por arriba y por abajo"""
    W, H = 2048, 1152; rng = np.random.default_rng(7); im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); n = 48
    for lado in (0, 1):
        r = rng.normal(0, 26, n) + 34 * np.sin(np.arange(n) / n * 2 * np.pi * 3 + lado); m = 610 + r; P = [(m[i % n], i * H / n + (rng.uniform(-7, 7) if 0 < i < n else 0)) for i in range(n + 1)]; Q = [(-5, 0)] + P + [(-5, H)]; d.polygon([(W - x if lado else x, y) for x, y in Q], fill=255)
    for y in (150, 726):
        for x in (560, W - 560 - 150): d.rectangle((x, y, x + 150, y + 34), fill=255)
        for x in (690, W - 690 - 26): d.rectangle((x, y - 90, x + 26, y + 120), fill=255)
    a = np.asarray(im).astype('f4'); veta = Image.new('L', (W, H), 0); v = ImageDraw.Draw(veta)
    for _ in range(90):
        x, y = rng.uniform(0, 560), rng.uniform(20, H - 90); x = x if rng.random() < .5 else W - x; q = [(x, y)]
        for _ in range(4): q.append((q[-1][0] + rng.uniform(-34, 34), q[-1][1] + rng.uniform(4, 22)))
        v.line(q, fill=255, width=3)
    guarda(nd.gaussian_filter(np.where(np.asarray(veta) > 0, 0, a), .8, mode='wrap'), 'pozo')
HUECO = [(.374, .235), (.41, .2), (.455, .18), (.5, .174), (.545, .18), (.59, .2), (.626, .235), (.626, 1), (.374, 1)]
def nada():
    """Separa a los nadadores y los coloca a distinto tamaño y hondura, para que no parezcan un desfile"""
    a = np.clip((255 - np.asarray(Image.open(ORI / 'nada.jpg').convert('L')).astype('f4') - 60) / 135, 0, 1); L, n = nd.label(nd.binary_dilation(a > .3, iterations=3)); C = sorted([c for i, c in enumerate(nd.find_objects(L)) if (L == i + 1).sum() > 4000], key=lambda c: c[1].start); o = Image.new('L', (2048, 1152))
    for q, x, k, h in [(1, 30, 1.25, .06), (0, 760, 1.05, .14), (2, 1440, 1.35, .04)]:
        c = C[q]; m = Image.fromarray((a[c] * (L[c] == np.bincount(L[c][L[c] > 0]).argmax()) * 255).astype('u1')); k *= 400 / m.width; m = m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS); o.paste(m, (x, 1152 - round(m.height * (1 - h))), m)
    guarda(np.asarray(o), 'nada')
def zapato():
    """Botín de niño de 1900: caña alta, puntera redonda, tacón bajo y un cordón suelto"""
    def curva(p, n=24): p = np.array(p, 'f4'); q = []; [q.append(tuple(.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (3 * b - a - 3 * c + d) * s ** 3))) for a, b, c, d in zip(np.roll(p, 1, 0), p, np.roll(p, -1, 0), np.roll(p, -2, 0)) for s in np.linspace(0, 1, n, endpoint=False)]; return q
    im = Image.new('L', (1200, 840)); d = ImageDraw.Draw(im); d.polygon(curva([(210, 120), (330, 150), (470, 110), (500, 260), (540, 390), (680, 470), (860, 490), (1000, 560), (1050, 660), (1030, 745), (700, 750), (400, 750), (215, 750), (180, 620), (225, 430), (215, 260)]), fill=255)
    d.rounded_rectangle((185, 745, 1060, 785), 18, fill=255); d.polygon([(185, 760), (400, 760), (385, 838), (200, 838)], fill=255); d.line([(230, 715), (1020, 715)], fill=0, width=9); d.line(curva([(770, 480), (740, 560), (745, 640), (790, 705), (790, 705), (745, 640), (740, 560), (770, 480)])[24:72], fill=0, width=9)
    for i in range(5): x, y = 470 + i * i * 7, 190 + i * 58; d.ellipse((x - 48, y - 10, x - 28, y + 10), fill=0); d.line((x - 30, y, x + 60, y - 8), fill=255, width=11)
    d.line(curva([(500, 170), (600, 90), (700, 130), (640, 210), (540, 180), (640, 250), (720, 330), (760, 300), (720, 330), (640, 250), (540, 180), (640, 210)])[:170], fill=255, width=12); guarda(np.asarray(im.resize((400, 280), Image.LANCZOS)), 'zapato')
def sinraya(a):
    """Quita una raya fina de suelo que cruza los pies: lo que en la franja de abajo no llega a 12 px de grueso"""
    b = a.copy(); n = round(a.shape[0] * .06); f = a[-n:]; m = f > 90; q = nd.binary_dilation(nd.binary_opening(np.pad(m, ((14, 14), (0, 0))), np.ones((12, 1)))[14:-14], iterations=2); b[-n:] = f * q; return b
def sinvisitas(a):
    """Las gradas, sin los visitantes: fuera lo que sobresale de los escalones y es más estrecho que un sillar"""
    m = nd.binary_closing(a > 128, np.ones((11, 11))); q = nd.binary_dilation(nd.binary_opening(m, np.ones((1, 90))), iterations=4); q[:, :620] = True; return a * q
def tapado(a):
    """El pozo con la tapa puesta: sin cubo ni soga"""
    b = a.copy(); b[715:958, 893:1158] = 0; im = Image.fromarray(b.astype('u1')); d = ImageDraw.Draw(im); d.rectangle((838, 921, 1214, 951), fill=255); d.rectangle((900, 951, 1150, 966), fill=255); d.rounded_rectangle((985, 896, 1067, 930), 9, outline=255, width=10)
    for x in range(885, 1200, 47): d.line((x, 921, x, 951), fill=0, width=3)
    return np.asarray(im).astype('f4')
def hondo():
    """Las paredes de un pozo de casa, de sillares. Casa consigo mismo por arriba y por abajo"""
    W, H = 2048, 1152; rng = np.random.default_rng(3); im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); n = 14; al = H / n
    for lado in (0, 1):
        for j in range(n):
            y0, y1 = j * al, (j + 1) * al; x = -rng.uniform(20, 150)
            while x < 640: w = rng.uniform(120, 230); fin = x + w if x + w < 600 else 760 + rng.uniform(-16, 16); c = [(x + 2, y0 + 2), (fin - 2, y0 + 2 + rng.uniform(0, 3)), (fin - 2, y1 - 2 - rng.uniform(0, 3)), (x + 2, y1 - 2)]; d.polygon([(W - a if lado else a, b) for a, b in c], fill=255); x = fin
    guarda(nd.gaussian_filter(np.asarray(im).astype('f4'), .8, mode='wrap'), 'hondo')
def huellas(a):
    """El dique con huellas de manos mojadas en las paredes, del fondo al borde. Son las manos de publico.jpg, cortadas por la muñeca"""
    t = np.clip((255 - np.asarray(Image.open(ORI / 'publico.jpg').convert('L')).astype('f4') - 60) / 135, 0, 1); L, n = nd.label(t > .4); M = []
    for i, c in enumerate(nd.find_objects(L)):
        q = t[c] * (L[c] == i + 1)
        if q.shape[1] > 100 and q.shape[0] > 300: M.append(q[:round(q.shape[1] * 1.22)])
    im = Image.fromarray(a.astype('u1')); rng = np.random.default_rng(5); print(len(M), 'manos')
    for k, (x, y) in enumerate(SUBE):
        q = M[k % len(M)]; w = 76; g = Image.fromarray((q * 255).astype('u1')).resize((w, round(q.shape[0] * w / q.shape[1])), Image.LANCZOS).rotate(float(rng.uniform(-24, 24)), expand=True); im.paste(0, (round(x - g.width / 2), round(y - g.height / 2)), g)
    return np.asarray(im).astype('f4')
SUBE = [(z * x + (2048 if z < 0 else 0), y) for z, F in ((-1, [(560, 1060), (470, 1010), (545, 965), (430, 900), (400, 800), (300, 850), (330, 730), (210, 760), (270, 620), (150, 650), (225, 520), (120, 540)]), (1, [(545, 1070), (450, 1000), (500, 930), (390, 880), (350, 760), (250, 800), (270, 640), (150, 700), (200, 530), (90, 560)])) for x, y in F]
def parte(de, nombre, x0, x1, alto=1140, suelo=True, raya=False):
    """Una figura suelta de un dibujo que trae varias; x0 y x1, en fracción del ancho"""
    a = np.clip((255 - np.asarray(Image.open(ORI / f'{de}.jpg').convert('L')).astype('f4') - 60) / 135, 0, 1); W = a.shape[1]
    if suelo: ys, xs = np.nonzero(a > .5); a = sinsuelo(a[ys.min():ys.max() + 1])
    W = a.shape[1]; a = a[:, round(W * x0):round(W * x1)]; L, n = nd.label(a > .3); t = nd.sum(a > .3, L, range(1, n + 1)); a = a * ~np.isin(L, [i + 1 for i in range(n) if t[i] < 60]); ys, xs = np.nonzero(a > .5); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    k = min(alto / a.shape[0], 2024 / a.shape[1]); im = Image.fromarray((a * 255).astype('u1')).resize((round(a.shape[1] * k), round(a.shape[0] * k)), Image.LANCZOS); o = Image.new('L', (2048, 1152)); o.paste(im, ((2048 - im.width) // 2, 1152 - im.height)); guarda(sinraya(np.asarray(o).astype('f4')) if raya else np.asarray(o), nombre)
def tablado(a):
    """El escenario romano, subido a una tarima: así se ve entero por encima del público"""
    H, W = a.shape; k = .84; im = Image.fromarray(a.astype('u1')).resize((round(W * k), round(H * k)), Image.LANCZOS); o = Image.new('L', (W, H)); y = H - 150; o.paste(im, ((W - im.width) // 2, y - im.height)); d = ImageDraw.Draw(o); d.rectangle((40, y, W - 40, H - 26), fill=255); d.rectangle((14, y - 4, W - 14, y + 20), fill=255)
    for x in range(110, W - 100, 122): d.rounded_rectangle((x, y + 48, x + 62, H - 44), 6, outline=0, width=5)
    return np.asarray(o).astype('f4')
def gente():
    """El público, con las palmas abiertas: el dibujo tal cual, de lado a lado, con los brazos hasta abajo"""
    a = np.clip((255 - np.asarray(Image.open(ORI / 'publico.jpg').convert('L')).astype('f4') - 60) / 135, 0, 1); im = Image.fromarray((a * 255).astype('u1')).resize((2048, round(a.shape[0] * 2048 / a.shape[1])), Image.LANCZOS); o = Image.new('L', (2048, 1152)); o.paste(im, (0, 1152 - im.height)); guarda(np.asarray(o), 'publico')
def farol():
    """El farol del suelo, con su base"""
    parte('bombero', 'farol', .335, .42); im = Image.open(SALE / 'farol.webp').convert('L'); d = ImageDraw.Draw(im); d.rectangle((752, 1108, 1300, 1152), fill=255); guarda(np.asarray(im), 'farol')
def cuadros(f, corta, cuales=slice(0, 240, 2)):
    p = sp.run(['ffmpeg', '-v', 'error', '-i', str(ORI / f), '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout; v = np.frombuffer(p, 'u1').reshape(-1, 720, 1280); return v[cuales][:, :, corta]
def distancia(v, tile, alcance, piezas=1):
    """Contorno limpio: umbral, solo la pieza mayor, sin agujeros, y distancia con signo repartida en ±alcance (fracción del alto)"""
    tw, th = tile; o = []; k = v.shape[1] / th
    for c in v:
        c = nd.gaussian_filter(c.astype('f4'), .8); m = c < 118; L, n = nd.label(m); m = np.isin(L, 1 + np.argsort(nd.sum(m, L, range(1, n + 1)))[-piezas:]); hueco = nd.binary_fill_holes(m) & ~m; L, n = nd.label(hueco); m |= np.isin(L, [i + 1 for i in range(n) if (L == i + 1).sum() < 40])
        q = np.pad(m, 80, mode='edge'); s = (nd.distance_transform_edt(q) - nd.distance_transform_edt(~q))[80:-80, 80:-80]; s = np.clip(s / (alcance * v.shape[1]), -1, 1); o.append(np.asarray(Image.fromarray(s.astype('f4')).resize(tile, Image.BOX)))
    return np.stack(o) * 127 + 128
def atlas(o, col): n, h, w = o.shape; f = -(-n // col); a = np.zeros((f * h, col * w), 'f4'); [a.__setitem__((slice(i // col * h, i // col * h + h), slice(i % col * w, i % col * w + w)), o[i]) for i in range(n)]; return a
def mano(): guarda(atlas(distancia(cuadros('mano-abre.mp4', slice(270, 990)), (256, 256), .16), 16), 'mano', 90)
def toca(): guarda(atlas(distancia(cuadros('mano-toca.mp4', slice(270, 990), slice(24, 144)), (256, 256), .16), 16), 'toca', 90)  # solo los golpes, sin saltar cuadros
def palmas(): guarda(atlas(distancia(cuadros('mano-palmas.mp4', slice(280, 1000), slice(48, 168)), (256, 256), .16, 2), 16), 'palmas', 90)  # cinco palmadas: una cada 24 cuadros
def garra(): guarda(atlas(distancia(cuadros('mano-garra.mp4', slice(None)), (320, 180), .16), 8), 'garra', 90)
if __name__ == '__main__':
    for q in sys.argv[1:] or ['barco', 'isla', 'viejo', 'ruina', 'navega', 'laud', 'rescate', 'nada', 'zapato', 'mano', 'garra', 'toca']: {'zapato': zapato, 'nada': nada, 'mano': mano, 'garra': garra, 'toca': toca, 'palmas': palmas, 'vecino': lambda: parte('vecinos', 'vecino', 0, .5, raya=True), 'reverencia': lambda: parte('vecinos', 'reverencia', .5, 1, raya=True), 'bombeo': lambda: parte('bombero', 'bombeo', 0, .335), 'dormidos': lambda: parte('bombero', 'dormidos', .55, 1), 'farol': farol, 'navio': lambda: parte('navio', 'navio', 0, 1, raya=True), 'gradas': lambda: deriva('gradashoy', 'gradas', sinvisitas), 'tapado': lambda: deriva('patiopozo', 'tapado', tapado), 'hondo': hondo, 'publico': gente, 'tablado': lambda: deriva('escenario', 'tablado', tablado), 'huellas': lambda: deriva('dique', 'huellas', huellas), 'camausada': lambda: deriva('cama', 'camausada', hundida), 'cajaabierta': lambda: deriva('caja', 'cajaabierta', abierta), 'pozo': pozo, 'cupula': cupula, 'octavo': lambda: deriva('enfermeros', 'octavo', octavo), 'falta': lambda: deriva('mineros', 'falta', falta), 'marco': lambda: deriva('puerta', 'marco', marco)}.get(q, lambda: recorte(q))()
