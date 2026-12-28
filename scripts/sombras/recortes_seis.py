"""Recortes de las seis historias de diciembre de 2026: los que salen de un dibujo con varias figuras o se retocan. Uso: python scripts/sombras/recortes_seis.py [nombre…]
Los que van tal cual (castillo, calle, procesion, palacio, fragata, lancha, casona, cuarto, entrada, bateria, canon, canonfrente, carro, cruceros, manga) los hace recortes.py"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from recortes import ORI, SALE, atlas, cuadros, distancia, guarda, parte, recorte, sinsuelo
W, H = 2048, 1152
tinta = lambda n: np.clip((255 - np.asarray(Image.open(ORI / f'{n}.jpg').convert('L')).astype('f4') - 60) / 135, 0, 1) * 255
lee = lambda n: np.asarray(Image.open(SALE / f'{n}.webp').convert('L')).astype('f4')
imagen = lambda a: Image.fromarray(np.clip(a, 0, 255).astype('u1'))
def lleno(n):
    """Un dibujo que ocupa la tela entera, sin recortarlo ni quitarle el suelo"""
    return np.asarray(imagen(tinta(n)).resize((W, H), Image.LANCZOS)).astype('f4')
# ——— el muro de doña Sol: de cerca, para que por el hueco quepan una mano y un farol ———
def sillares():
    """El muro ampliado y sus piedras numeradas"""
    a = tinta('muro'); h, w = a.shape; k = .5; c = a[round(h * .26):round(h * .26) + round(h * k), round(w * .25):round(w * .25) + round(w * k)]; a = np.asarray(imagen(c).resize((W, H), Image.LANCZOS)).astype('f4'); L, n = nd.label(a > 128); return a, L, n
HUECO = [(668, 330), (1010, 318), (1372, 336), (1384, 560), (1366, 772), (1020, 784), (676, 768), (656, 540)]  # el hueco de la última piedra
def hechas(alto):
    """El muro a medias: solo las piedras cuyo centro queda por debajo de esa altura"""
    a, L, n = sillares(); C = nd.center_of_mass(L > 0, L, range(1, n + 1)); fuera = [i + 1 for i, (y, x) in enumerate(C) if y < alto + 40 * np.sin(x / 260)]; m = nd.binary_dilation(np.isin(L, fuera), iterations=4) & ~nd.binary_dilation((L > 0) & ~np.isin(L, fuera), iterations=2); a = a * ~m; L, n = nd.label(a > 90); t = nd.sum(a > 90, L, range(1, n + 1)); return a * ~np.isin(L, [i + 1 for i in range(n) if t[i] < 2500])
def enhueco(mete=0):
    im = Image.new('L', (W, H)); cx, cy = 1020, 552; ImageDraw.Draw(im).polygon([(x + (mete if x < cx else -mete), y + (mete if y < cy else -mete)) for x, y in HUECO], fill=255); return nd.gaussian_filter(np.asarray(im).astype('f4'), 7) > 127
def murohueco(): guarda(nd.gaussian_filter(sillares()[0] * ~enhueco(), .7), 'murohueco')
def piedra():
    """La última piedra: justo lo que falta en el hueco, en su sitio"""
    guarda(nd.gaussian_filter(enhueco(9) * 255., .8), 'piedra')
def capuchas():
    """Cuatro encapuchados en fila, hechos con el fraile a distintos tamaños"""
    parte('trio', 'fraile', .38, .66); b = lee('fraile'); ys, xs = np.nonzero(b > 90); f = imagen(b).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); o = Image.new('L', (W, H))
    for x, al, g in [(150, .93, 0), (610, 1, 0), (1090, .88, 1), (1540, .97, 0)]:
        h = round(1130 * al); q = f.resize((round(f.width * h / f.height * (1.06 if g else 1)), h), Image.LANCZOS); o.paste(q, (x, H - h), q)
    guarda(np.asarray(o), 'capuchas')
def ventanas(a):
    """La calle con los postigos echados, menos una ventana: la tuya"""
    m = a > 128; L, n = nd.label(~m); q = nd.find_objects(L); b = a.copy(); V = []
    for i, c in enumerate(q):
        y0, y1, x0, x1 = c[0].start, c[0].stop, c[1].start, c[1].stop
        if (L[c] == i + 1).sum() > 120 and x1 - x0 < 110 and y1 - y0 < 110 and .2 < (y0 + y1) / 2 / H < .62: V.append((x0, y0, x1, y1))
    return b, V
def calleciega():
    b, V = ventanas(lee('calle')); xs = sorted((x0 + x1) / 2 for x0, _, x1, _ in V); print(len(V), 'cristales', [round(x / W, 3) for x in xs])
    G = []; [G[-1].append(v) if G and v[0] - G[-1][-1][0] < 70 else G.append([v]) for v in sorted(V)]
    print(len(G), 'ventanas'); d = ImageDraw.Draw(im := imagen(b))
    for i, g in enumerate(G):
        x0, y0, x1, y1 = min(v[0] for v in g), min(v[1] for v in g), max(v[2] for v in g), max(v[3] for v in g); print(i, round((x0 + x1) / 2 / W, 3), round(1 - (y0 + y1) / 2 / H, 3))
        if i != 5: d.rectangle((x0 - 3, y0 - 3, x1 + 3, y1 + 3), fill=255)
    guarda(np.asarray(im), 'calleciega')
def entradaabierta():
    """La casa de 1804 con la puerta abierta: se vacía la hoja y queda el marco"""
    im = imagen(lee('entrada')); ImageDraw.Draw(im).rectangle(PUERTA, fill=0); guarda(np.asarray(im), 'entradaabierta')
PUERTA = (838, 432, 1195, 1152)
def palma():
    """Una mano de verdad (un cuadro del vídeo de la mano), tumbada: entra por la izquierda y apunta a la derecha"""
    c = distancia(cuadros('mano-abre.mp4', slice(270, 990)), (720, 720), .16)[71]; a = np.clip((c - 128) * 30 + 128, 0, 255); a = 255 - a if a[5, 5] > 128 else a; ys, xs = np.nonzero(a > 128); f = imagen(a).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)).transpose(Image.ROTATE_270); k = min(W / f.width, H * .98 / f.height); k *= .62; f = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS); o = Image.new('L', (W, H)); x = W - f.width - 8; o.paste(f, (x, (H - f.height) // 2)); b = np.asarray(o).astype('f4').copy(); b[:, :x + 14] = b[:, x + 14:x + 15]; guarda(nd.gaussian_filter(b, 1), 'palma')
def tumbada():
    """La mancha, acostada"""
    b = lee('mancha'); ys, xs = np.nonzero(b > 90); f = imagen(b).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)).transpose(Image.ROTATE_90); k = 2000 / f.width; f = f.resize((2000, round(f.height * k)), Image.LANCZOS); o = Image.new('L', (W, H)); o.paste(f, (24, H - f.height)); guarda(np.asarray(o), 'tumbada')
def boca():
    """La boca del cañón, tan cerca que el agujero ocupa media tela"""
    a = tinta('canonfrente'); L, n = nd.label(a < 128); h, w = a.shape; t = [(abs((c[1].start + c[1].stop) / 2 - w / 2) + abs((c[0].start + c[0].stop) / 2 - h * .27), c) for i, c in enumerate(nd.find_objects(L)) if 30 < c[1].stop - c[1].start < 160 and abs((c[1].stop - c[1].start) / (c[0].stop - c[0].start) - 1) < .15]; c = min(t, key=lambda q: q[0])[1]; cx, cy, d = (c[1].start + c[1].stop) / 2, (c[0].start + c[0].stop) / 2, c[1].stop - c[1].start; ancho = d * 2.75; alto = ancho * 9 / 16
    im = Image.new('L', (W, H)); g = ImageDraw.Draw(im); g.rectangle((0, round(H * .62), W, H), fill=255); R = W / 2.75 / 2; r = R * 1.62; g.ellipse((W / 2 - r, H * .5 - r, W / 2 + r, H * .5 + r), fill=255)
    for q in (1.5, 1.2): g.ellipse((W / 2 - R * q, H * .5 - R * q, W / 2 + R * q, H * .5 + R * q), outline=0, width=5)
    g.ellipse((W / 2 - R, H * .5 - R, W / 2 + R, H * .5 + R), fill=0); print('boca', d, R / W); guarda(nd.gaussian_filter(np.asarray(im).astype('f4'), .8), 'boca')
def bala():
    """El carro del proyectil, visto de frente por el túnel"""
    im = Image.new('L', (W, H)); g = ImageDraw.Draw(im); x, y, r = W / 2, 470, 440; g.ellipse((x - r, y - r, x + r, y + r), fill=255); g.rounded_rectangle((x - 520, 860, x + 520, 950), 20, fill=255); g.polygon([(x - 380, 700), (x - 470, 870), (x + 470, 870), (x + 380, 700)], fill=255)
    for z in (-1, 1): g.rounded_rectangle((x + z * 370 - 60, 930, x + z * 370 + 60, 1152), 26, fill=255); g.rectangle((x + z * 300 - 12, 1000, x + z * 300 + 12, 1060), fill=255)
    g.rectangle((x - 370, 1010, x + 370, 1050), fill=255)
    for q in (300, 90): g.ellipse((x - q, y - q, x + q, y + q), outline=0, width=6)
    guarda(np.asarray(im), 'bala')
def mecha():
    """Un cabo de mecha: una cuerda corta, un poco torcida, retorcida"""
    im = Image.new('L', (W, H)); g = ImageDraw.Draw(im); P = [(W / 2 + 46 * np.sin(t * 3.4) + 20 * np.sin(t * 9), H - t * 1130) for t in np.linspace(0, 1, 200)]
    for x, y in P: g.ellipse((x - 30, y - 30, x + 30, y + 30), fill=255)
    for x, y in P[6::11]: g.line((x - 30, y + 16, x + 30, y - 16), fill=0, width=6)
    guarda(np.asarray(im), 'mecha')
def remo():
    """Un remo tendido, con la pala a la derecha; va abajo para girar casi por su eje"""
    im = Image.new('L', (W, H)); g = ImageDraw.Draw(im); y = H - 120; g.rounded_rectangle((50, y - 19, 1560, y + 19), 18, fill=255); g.rounded_rectangle((50, y - 25, 230, y + 25), 22, fill=255)
    g.polygon([(1500, y - 19), (1620, y - 62), (1900, y - 78), (1975, y - 56), (1975, y + 56), (1900, y + 78), (1620, y + 62), (1500, y + 19)], fill=255); g.line((1600, y, 1920, y), fill=0, width=6)
    guarda(nd.gaussian_filter(np.asarray(im).astype('f4'), 1), 'remo')
def caballero():
    """El que baila con ella, sin ella: espera a la siguiente pareja"""
    b = imagen(lee('bailan')); m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(CORTE, fill=255); o = Image.new('L', (W, H)); o.paste(b, (0, 0), m); guarda(np.asarray(o), 'caballero')
CORTE = [(1030, 0), (2048, 0), (2048, 1152), (1150, 1152), (1130, 700), (1150, 480), (1060, 260)]
def mendo():
    """El fraile, con la capucha bajada: la cabeza es la del vecino"""
    a = imagen(lee('fraile')); v = imagen(lee('vecino')); b = np.asarray(v); fila = np.nonzero(b > 90); y0, x = fila[0].min(), int(np.median(fila[1][fila[0] < fila[0].min() + 120])); c = v.crop((x - 110, y0, x + 110, y0 + 190)); d = ImageDraw.Draw(a); print('cabezas', x, y0); d.rectangle((0, 0, W, CUELLO), fill=0); k = 1.05; c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
    if MIRA < 0: c = c.transpose(Image.FLIP_LEFT_RIGHT)
    a.paste(c, (CX - c.width // 2, CUELLO - c.height + 46), c); d.ellipse((CX - MIRA * 72 - 98, CUELLO - 30, CX - MIRA * 72 + 98, CUELLO + 84), fill=255); guarda(np.asarray(a), 'mendo')
CUELLO, CX, MIRA = 215, 985, -1
def lisa(nombre, de=None): guarda(lleno(de or nombre), nombre)
TODO = {'muro': lambda: guarda(sillares()[0], 'muro'), 'muro1': lambda: guarda(hechas(760), 'muro1'), 'muro2': lambda: guarda(hechas(330), 'muro2'), 'murohueco': murohueco, 'piedra': piedra, 'dama': lambda: parte('trio', 'dama', 0, .32), 'capuchas': capuchas, 'noble': lambda: parte('trio', 'noble', .7, 1), 'bulto': lambda: parte('ropa', 'bulto', 0, .5), 'bolos': lambda: parte('ropa', 'bolos', .6, 1), 'calleciega': calleciega, 'entradaabierta': entradaabierta, 'palma': palma, 'baila': lambda: parte('valses', 'baila', 0, .4), 'bailan': lambda: parte('valses', 'bailan', .5, 1), 'pescador': lambda: parte('barcas', 'pescador', 0, .5), 'barcasola': lambda: parte('barcas', 'barcasola', .5, 1), 'polvorin': lambda: recorte('polvorin'), 'marinero': lambda: parte('oficios', 'marinero', .55, 1), 'albanil': lambda: parte('oficios', 'albanil', 0, .4), 'tumbada': tumbada, 'boca': boca, 'bala': bala, 'mecha': mecha, 'remo': remo, 'mendo': mendo, 'caballero': caballero, 'tunel': lambda: lisa('tunel')}
TAL = 'castillo calle procesion palacio fragata lancha casona cuarto entrada bateria canon canonfrente carro cruceros manga mancha'.split()
if __name__ == '__main__':
    for q in sys.argv[1:] or TAL + list(TODO): TODO.get(q, lambda: recorte(q))()
