"""Recorta las láminas generadas con Gemini (raw/crimenes-gemini) y las deja listas para el libro de crímenes.
Uso: python scripts/crimenes/laminas.py [nombre…]  ->  assets/crimenes/laminas/*.webp y assets/crimenes/materiales/*.webp
Las láminas vienen sobre verde croma: se quita el verde, se separan las figuras y se ciñe el recorte. Los materiales se llevan a media 128 para teñirlos con «hard-light»."""
import sys
import numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
RAIZ = Path(__file__).resolve().parents[2]; ORI = RAIZ / 'raw/crimenes-gemini'; LAM = RAIZ / 'assets/crimenes/laminas'; MAT = RAIZ / 'assets/crimenes/materiales'
# lámina: (figuras de izquierda a derecha, '' para saltarse una, alto en píxeles)
FIGURAS = {
    'cuerda': (['cuerda'], 1000), 'navaja': (['navaja'], 1000), 'hacha': (['hacha'], 1000), 'pistola': (['pistola'], 1000), 'espectro': (['espectro'], 820), 'reptil': (['reptil'], 480), 'ojo': (['ojo'], 720), 'gancho': (['gancho'], 1000),
    'gente1889': (['florentina', 'pedro', 'petra', 'obrero', 'guardia'], 620), 'espaldas': (['ella-espalda', 'bombin-espalda', 'gorra-espalda', 'juez1', 'juez2'], 620),
    'reos': (['reo1', 'reo2', 'reo3', 'rea1', 'rea2', 'reo4'], 620), 'gente1926': (['nariz', 'criada', 'gorra26', 'luto26', '', ''], 620), 'gente1936': (['viuda', '', '', 'mozo1', 'mozo2', ''], 620),
    'gente1771': (['bandido1', 'bandido2', 'escribano', 'soldado18', 'preso18'], 620), 'trabuco': (['trabuco'], 1000), 'cadalso': (['horca', 'jaula', 'latigo', 'garrote'], 620), 'gente1808': (['general08', 'corre08', 'fraile', 'oficial08'], 620), 'objetos1808': (['aldaba', 'bicornio', 'arca', 'sierra'], 460),
    'gente1886': (['rebelde', 'soldado86', 'general86', 'viuda86'], 620), 'fusilero': (['fusilero'], 1000), 'canon': (['canon'], 820), 'verdugo': (['verdugo'], 1000), 'gente1916': (['minero', 'minera', 'zagal', 'soldado16'], 620), 'tiradores': (['tiradores'], 620), 'objetos1916': (['carburo', 'mascara'], 460),
    'entierro': (['entierro'], 620), 'gestos': (['quita', 'senala', 'piedra'], 620), 'lecho': (['lecho'], 620), 'bustos': (['busto-el', 'busto-ella', '', 'humo', 'colcha'], 460), 'cielo': (['nube1', '', 'luna', 'sol', 'arbol', '', ''], 420), 'molino': (['molino', 'farola', 'mecido'], 620), 'objetos': (['chaqueta', '', 'silla', 'quinque', '', 'lacre'], 460), 'vehiculos': (['tranvia', 'coche'], 420),
    'gente1935': (['panadero', 'inspector', 'boticario', 'vecina35', 'carretero', 'se-va'], 620), 'objetos1935': (['saco', 'hogaza', 'laboratorio', 'carro', '', 'mazo', 'tintero'], 460), 'gente1956': (['el56', 'ella56', 'otra56', 'taxista', 'pescador', 'buzo'], 620),
    'copas': (['copas'], 620), 'objetos1956': (['taxi', 'gafas', 'reloj'], 460), 'gente1986': (['redes', 'aldeana', 'minero60', 'voluntario', 'voluntaria'], 620), 'tuberia': (['tuberia'], 1000), 'columna': (['columna'], 1000), 'mano-saco': (['mano-saco'], 1000),
    'barcas': (['velero', 'varada', 'zodiac'], 620), 'objetos1986': (['noray', 'excavadora', 'bidon', 'lodo'], 460),
}
# lámina partida en cuatro viñetas, sin croma: cielos y paisajes que hacen de fondo
CUADROS = {'cielos': ['cielo-luna', 'cielo-rojo', 'cielo-lluvia', 'cielo-alba'], 'bahias': ['bahia-azul', 'bahia-gris', 'cala-noche', 'cala-alba']}
TIRAS = {'turba': 620, 'gentio': 460, 'gentio18': 460, 'turba08': 620, 'mineros': 620}  # llenan el encuadre de lado a lado: solo se quita el verde
MATERIALES = {'cal': ('cal', None), 'piel': ('piel', None), 'tablones': ('suelos', (0, 0)), 'adoquin': ('suelos', (1, 0)), 'sillar': ('suelos', (0, 1)), 'teja': ('suelos', (1, 1)), 'lana': ('telas', (0, 0)), 'tapiz': ('telas', (1, 0)), 'guardas': ('telas', (0, 1)), 'cantos': ('telas', (1, 1))}

def sin_verde(im):
    a = np.asarray(im.convert('RGB')).astype('f4') / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.maximum(r, b); d = g - m
    alfa = np.clip(1 - (d - .08) / .34, 0, 1); fondo = nd.binary_dilation(alfa < .5, iterations=2); g2 = np.where(d > 0, np.minimum(g, m + .02 * (alfa > .98)), g)  # el verde que rebota en los bordes se quita
    c = np.stack([r, g2, b], -1); s = alfa[..., None]; c = np.where((alfa > .02)[..., None], np.clip(c, 0, 1), 0); borde = fondo & (alfa > .02); gris = c.mean(-1, keepdims=True); c = np.where(borde[..., None], c * .4 + gris * .6 * np.array([1.05, 1, .92]), c)
    return np.dstack([c, alfa]).astype('f4'), s
def ilumina(c):  # a la luz de la vela la tinta se empasta: se abren las sombras sin tocar los blancos
    rgb = c[..., :3]; c[..., :3] = np.clip(rgb ** .6 * 1.08, 0, 1); return c
def sangra(c):  # extiende el color bajo lo transparente para que al reducir no asome un halo
    vacio = c[..., 3] < .5; i = nd.distance_transform_edt(vacio, return_distances=False, return_indices=True); c[..., :3] = c[..., :3][tuple(i)]; return c
def guarda(c, alto, nombre):
    if nombre == 'canon': h, w = c.shape[:2]; y = np.arange(h) / h; b = .9 + .05 * np.sin(y * 41) + .035 * np.sin(y * 97 + 1); c[..., 3] *= np.arange(w)[None] / w < b[:, None]  # la llamarada llegaba al borde de la hoja: se recorta en lenguas
    im = Image.fromarray((np.clip(c, 0, 1) * 255 + .5).astype('u1'), 'RGBA'); k = min(1, alto / im.height); im = im.resize((max(1, round(im.width * k)), round(im.height * k)), Image.LANCZOS); im.save(LAM / f'{nombre}.webp', quality=86, alpha_quality=92, method=6); return im.size
def figuras(lam, nombres, alto):
    c, _ = sin_verde(Image.open(ORI / f'{lam}.jpg')); c = sangra(ilumina(c)); m = nd.binary_closing(c[..., 3] > .4, iterations=3); L, n = nd.label(m); t = nd.sum(m, L, range(1, n + 1)); H = m.shape[0]
    cajas = nd.find_objects(L); grandes = sorted([i for i in range(n) if t[i] > .12 * max(t)], key=lambda i: cajas[i][1].start) if len(nombres) > 1 else [None]
    if len(nombres) > 1 and len(grandes) < len(nombres):  # hombros que se tocan: se corta por la columna más vacía entre dos figuras
        s = nd.gaussian_filter1d(m.sum(0).astype('f4'), 3); W = m.shape[1]; xs = np.nonzero(s > 2)[0]; paso = (xs[-1] - xs[0]) / len(nombres); L[:] = 0; ini = 0
        for k in range(len(nombres)):
            c0 = xs[0] + paso * (k + 1); a, b = int(c0 - paso * .3), int(c0 + paso * .3); fin = W if k == len(nombres) - 1 else a + int(np.argmin(s[a:b])); L[:, ini:fin] = np.where(m[:, ini:fin], k + 1, 0); ini = fin
        n = len(nombres); t = nd.sum(m, L, range(1, n + 1)); grandes = list(range(n))
    assert len(grandes) == len(nombres), f'{lam}: hay {len(grandes)} figuras y {len(nombres)} nombres'
    for i, nombre in zip(grandes, nombres):
        if nombre == '': continue  # dibujo que no se usa
        if i is None: q = np.where(L > 0, 1, 0) * np.isin(L, [j + 1 for j in range(n) if t[j] > 60])
        else: q = L == i + 1
        ys, xs = np.nonzero(q); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; r = c[y0:y1, x0:x1].copy(); r[..., 3] *= nd.binary_dilation(q[y0:y1, x0:x1], iterations=2); print(nombre, guarda(r, alto, nombre))
def tira(lam, alto): c, _ = sin_verde(Image.open(ORI / f'{lam}.jpg')); ys = np.nonzero((c[..., 3] > .5).sum(1) > 4)[0]; print(lam, guarda(sangra(ilumina(c))[ys.min():], alto, lam))
def cuadros(lam, nombres):
    im = Image.open(ORI / f'{lam}.jpg').convert('RGB'); a = np.asarray(im.convert('L')).astype('f4'); H, W = a.shape
    def banda(eje, d, e):  # el marco de cada viñeta es una línea negra: se busca la última raya oscura y se entra un poco más
        q = (a < 70).mean(eje); i = np.nonzero(q[d:e] > .6)[0]; return (d + i[0], d + i[-1]) if len(i) else (d, d)
    cx, cy = banda(0, W * 45 // 100, W * 55 // 100), banda(1, H * 45 // 100, H * 55 // 100); m = 26
    for n, (x0, x1, y0, y1) in zip(nombres, ((m, cx[0], m, cy[0]), (cx[1], W - m, m, cy[0]), (m, cx[0], cy[1], H - m), (cx[1], W - m, cy[1], H - m))):
        c = im.crop((x0 + 7, y0 + 7, x1 - 7, y1 - 7)); f = np.asarray(c).astype('f4') / 255; Image.fromarray((np.clip(f ** .72 * 1.05, 0, 1) * 255 + .5).astype('u1')).save(LAM / f'{n}.webp', quality=84, method=6); print(n, c.size)
def sin_costura(a, m=.18):  # funde los bordes con la textura corrida para que se repita sin corte
    h, w, _ = a.shape
    for eje, n in ((0, h), (1, w)):
        k = int(n * m); a = np.moveaxis(a, eje, 0); f = np.linspace(0, 1, k)[:, None, None]; cab = a[:k] * f + a[n - k:] * (1 - f); a = np.concatenate([cab, a[k:n - k]]); a = np.moveaxis(a, 0, eje)
    return a
def material(nombre, lam, cuadro):
    a = np.asarray(Image.open(ORI / f'{lam}.jpg').convert('RGB')).astype('f4') / 255; h = a.shape[0] // 2
    if cuadro: i, j = cuadro; g = 10; a = a[j * h + g:(j + 1) * h - g, i * h + g:(i + 1) * h - g]
    elif nombre == 'piel': a = a[40:-40, 40:-40]
    if nombre not in ('piel', 'guardas', 'cantos'): b = np.stack([nd.gaussian_filter(a[..., k], a.shape[0] / 7, mode='reflect') for k in range(3)], -1); med = a.mean((0, 1)); a = a - b * .8 + med * .8; a = sin_costura(a); a = np.clip(.5 + (a - a.mean((0, 1))) * (.5 / max(.25, a.mean())) * .95, 0, 1)
    im = Image.fromarray((a * 255 + .5).astype('u1')); n = 768 if nombre == 'piel' else 512; im = im.resize((n, n), Image.LANCZOS); im.save(MAT / f'{nombre}.webp', quality=84, method=6); print(nombre, n, (MAT / f'{nombre}.webp').stat().st_size // 1024, 'KB')
def cartulina():
    a = np.asarray(Image.open(ORI / 'cartulina.jpg').convert('RGB')).astype('f4') / 255; b = np.stack([nd.gaussian_filter(a[..., k], 110, mode='reflect') for k in range(3)], -1); a = sin_costura(a - b + b.mean((0, 1))); med = a.mean((0, 1)); Image.fromarray((np.clip(.5 + (a - med) * 1.9, 0, 1) * 255 + .5).astype('u1')).resize((768, 768), Image.LANCZOS).save(MAT / 'cartulina.webp', quality=84, method=6)
    g = a.mean(-1); n = g.shape[0]; h = nd.gaussian_filter(g, 1.1, mode='wrap') - nd.gaussian_filter(g, 26, mode='wrap'); dx = (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * 13; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 13; z = 1 / np.sqrt(dx ** 2 + dy ** 2 + 1); q = np.stack([dx * z, dy * z, z], -1) * .5 + .5; Image.fromarray((q * 255 + .5).astype('u1')).resize((768, 768), Image.LANCZOS).save(MAT / 'cartulina-relieve.webp', quality=88, method=6); print('cartulina')
if __name__ == '__main__':
    LAM.mkdir(parents=True, exist_ok=True); MAT.mkdir(parents=True, exist_ok=True); pide = sys.argv[1:]; ok = lambda n: not pide or n in pide
    for k, (n, a) in FIGURAS.items():
        if ok(k): figuras(k, n, a)
    for k, n in CUADROS.items():
        if ok(k): cuadros(k, n)
    for k, a in TIRAS.items():
        if ok(k): tira(k, a)
    for k, (l, q) in MATERIALES.items():
        if ok(k): material(k, l, q)
    if ok('cartulina'): cartulina()
