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
    Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(SALE / f'{nombre}.webp', quality=q, method=6, lossless=nombre in ('mano', 'garra', 'toca'))  # las manos sin pérdida: comprimidas, el borde sale dentado
    print(nombre, a.shape[::-1], (SALE / f'{nombre}.webp').stat().st_size // 1024, 'KB', flush=True)
def recorte(nombre):
    tinta = lambda n: np.clip((255 - np.asarray(Image.open(ORI / f'{n}.jpg').convert('L')).astype('f4') - 60) / 135, 0, 1)
    a = tinta(nombre); ys, xs = np.nonzero(tinta({'ruina': 'viejo'}.get(nombre, nombre)) > .5); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]  # las ruinas usan la caja del faro viejo: es la misma roca
    L, n = nd.label(a > .3); t = nd.sum(a > .3, L, range(1, n + 1)); a = a * ~np.isin(L, [i + 1 for i in range(n) if t[i] < 30])  # motas
    W, H = 2048, 1152; k = min((W - 24) / a.shape[1], (H - 12) / a.shape[0]); im = Image.fromarray((a * 255).astype('u1')).resize((round(a.shape[1] * k), round(a.shape[0] * k)), Image.LANCZOS); o = Image.new('L', (W, H)); o.paste(im, ((W - im.width) // 2, H - im.height)); guarda(np.asarray(o), nombre)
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
def cuadros(f, corta, cuales=slice(0, 240, 2)):
    p = sp.run(['ffmpeg', '-v', 'error', '-i', str(ORI / f), '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout; v = np.frombuffer(p, 'u1').reshape(-1, 720, 1280); return v[cuales][:, :, corta]
def distancia(v, tile, alcance):
    """Contorno limpio: umbral, solo la pieza mayor, sin agujeros, y distancia con signo repartida en ±alcance (fracción del alto)"""
    tw, th = tile; o = []; k = v.shape[1] / th
    for c in v:
        c = nd.gaussian_filter(c.astype('f4'), .8); m = c < 118; L, n = nd.label(m); m = L == 1 + int(np.argmax(nd.sum(m, L, range(1, n + 1)))); hueco = nd.binary_fill_holes(m) & ~m; L, n = nd.label(hueco); m |= np.isin(L, [i + 1 for i in range(n) if (L == i + 1).sum() < 40])
        q = np.pad(m, 80, mode='edge'); s = (nd.distance_transform_edt(q) - nd.distance_transform_edt(~q))[80:-80, 80:-80]; s = np.clip(s / (alcance * v.shape[1]), -1, 1); o.append(np.asarray(Image.fromarray(s.astype('f4')).resize(tile, Image.BOX)))
    return np.stack(o) * 127 + 128
def atlas(o, col): n, h, w = o.shape; f = -(-n // col); a = np.zeros((f * h, col * w), 'f4'); [a.__setitem__((slice(i // col * h, i // col * h + h), slice(i % col * w, i % col * w + w)), o[i]) for i in range(n)]; return a
def mano(): guarda(atlas(distancia(cuadros('mano-abre.mp4', slice(270, 990)), (256, 256), .16), 16), 'mano', 90)
def toca(): guarda(atlas(distancia(cuadros('mano-toca.mp4', slice(270, 990), slice(24, 144)), (256, 256), .16), 16), 'toca', 90)  # solo los golpes, sin saltar cuadros
def garra(): guarda(atlas(distancia(cuadros('mano-garra.mp4', slice(None)), (320, 180), .16), 8), 'garra', 90)
if __name__ == '__main__':
    for q in sys.argv[1:] or ['barco', 'isla', 'viejo', 'ruina', 'navega', 'laud', 'rescate', 'nada', 'zapato', 'mano', 'garra', 'toca']: {'zapato': zapato, 'nada': nada, 'mano': mano, 'garra': garra, 'toca': toca}.get(q, lambda: recorte(q))()
