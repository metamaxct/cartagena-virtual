# Bordados de los dos tercios de El Encuentro, dibujados desde cero según la descripción de la Cofradía Marraja y sus fotografías (solo mirar).
#   python scripts/escultura/enseres-marrajos.py      → assets/dioramas/encuentro-enseres.webp
# Lámina de 2048×2048, en casillas (x, y, ancho, alto): las mismas de ENSERES en src/diorama/encuentro-datos.js
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
from scipy.ndimage import distance_transform_edt, gaussian_filter
N, SS = 2048, 2
CASILLAS = {'estandarte': (0, 0, 800, 1280), 'sudario': (800, 0, 800, 1200), 'escudo': (1600, 0, 448, 640), 'avemaria': (1600, 640, 448, 640), 'g0': (0, 1280, 680, 380), 'g1': (680, 1280, 680, 380), 'g2': (1360, 1280, 680, 380), 'g3': (0, 1660, 680, 380), 'g4': (680, 1660, 680, 380)}
ORO, PLATA, MORADO, AZUL, ROJO = (0.93, 0.70, 0.30), (0.86, 0.87, 0.90), (0.105, 0.035, 0.17), (0.035, 0.07, 0.26), (0.62, 0.05, 0.08)
LETRA = lambda t, f='georgiab': ImageFont.truetype(f'C:/Windows/Fonts/{f}.ttf', int(t * SS))
class Pano:
    """Una pieza: fondo de terciopelo o hueco y capas de hilo con relieve."""
    def __init__(s, w, h, fondo=None):
        s.w, s.h = w, h; s.im = np.zeros((h * SS, w * SS, 3)); s.a = np.zeros((h * SS, w * SS))
        if fondo: r = np.random.default_rng(3); v = gaussian_filter(r.normal(size=s.a.shape), 5 * SS); v = v / v.std(); s.im[:] = np.array(fondo) * (1 + 0.10 * v[..., None]); s.a[:] = 1
    def capa(s): m = Image.new('L', (s.w * SS, s.h * SS), 0); return m, ImageDraw.Draw(m)
    def hilo(s, m, color, grueso=5, dibujo=0.22):
        """Rellena la máscara con hilo tendido: abombado, con puntadas y una sombra alrededor."""
        k = np.asarray(m, dtype=float) / 255
        if k.max() == 0: return
        d = np.minimum(distance_transform_edt(k > 0.5) / (grueso * SS), 1); alto = np.sqrt(np.maximum(0, 1 - (1 - d) ** 2)); alto = gaussian_filter(alto, 0.8 * SS); gy, gx = np.gradient(alto); luz = np.clip(0.80 - (gx * 0.55 + gy * 0.85) * grueso * SS * 0.55, 0.30, 1.5)
        Y, X = np.mgrid[0:k.shape[0], 0:k.shape[1]]; punt = 1 - dibujo * (0.5 + 0.5 * np.sin((X + 0.8 * Y) * 2 * np.pi / (4.6 * SS))) ** 2
        sombra = gaussian_filter(np.roll(k, 2 * SS, 0), 2.2 * SS)[..., None]; s.im = s.im * (1 - 0.55 * sombra * (1 - k[..., None])); s.im = s.im * (1 - k[..., None]) + np.array(color) * (luz * punt)[..., None] * k[..., None]; s.a = np.maximum(s.a, k)
    def sale(s): r = np.dstack([np.clip(s.im, 0, 1), s.a]); return Image.fromarray((r * 255).astype(np.uint8), 'RGBA').resize((s.w, s.h), Image.LANCZOS)
def traza(d, pts, g0, g1=None):
    g1 = g0 if g1 is None else g1; n = len(pts)
    for i, (x, y) in enumerate(pts):
        r = (g0 + (g1 - g0) * i / max(1, n - 1)) * SS / 2; d.ellipse([x * SS - r, y * SS - r, x * SS + r, y * SS + r], fill=255)
def arco(cx, cy, r0, r1, a0, a1, n=150): return [(cx + (r0 + (r1 - r0) * t) * math.cos(a0 + (a1 - a0) * t), cy + (r0 + (r1 - r0) * t) * math.sin(a0 + (a1 - a0) * t)) for t in np.linspace(0, 1, n)]
def hoja(d, x, y, a, l, g):
    c, s = math.cos(a), math.sin(a); P = [(t * l, g * math.sin(math.pi * t ** 0.75) * (0.82 + 0.18 * abs(math.cos(t * 9)))) for t in np.linspace(0, 1, 26)]; q = P + [(u, -v) for u, v in P[::-1]]; d.polygon([((x + u * c - v * s) * SS, (y + u * s + v * c) * SS) for u, v in q], fill=255)
def flor(d, x, y, r, n=6):
    for i in range(n): hoja(d, x, y, 2 * math.pi * i / n + 0.3, r, r * 0.27)
def roleo(d, x, y, a, e, s=1):
    """Tallo en voluta con hojas de acanto: el motivo que se repite en las orlas."""
    c, q = math.cos(a), math.sin(a); L = lambda u, v: (x + (u * c - s * v * q) * e, y + (u * q + s * v * c) * e); G = lambda t: a + (t if s > 0 else -t)
    tallo = [L(-1.0 + 1.0 * t, 0.62 * math.cos(math.pi * t)) for t in np.linspace(0, 1, 60)] + [L(0.52 * k * math.sin(w), -0.10 - 0.52 * k * math.cos(w)) for w, k in zip(np.linspace(0, 1.75 * 2 * math.pi, 150), np.linspace(1, 0.12, 150))]; traza(d, tallo, 0.17 * e, 0.09 * e)
    for u, v, t, l in ((-0.62, 0.25, 0.9, 0.55), (-0.42, -0.05, -1.7, 0.5), (0.45, -0.35, -0.35, 0.62), (0.38, 0.22, 0.7, 0.55), (-0.05, 0.42, 1.7, 0.42), (-0.45, -0.45, -2.5, 0.42), (0.05, -0.68, -1.4, 0.45)): hoja(d, *L(u, v), G(t), l * e, 0.13 * e)
    flor(d, *L(0, -0.12), 0.2 * e, 5)
def acanto(d, x, y, a, l, g):
    """Hoja de acanto: nervio con lóbulos a los dos lados."""
    c, s = math.cos(a), math.sin(a)
    for t in np.linspace(0.12, 0.86, 5):
        q = math.sin(math.pi * (0.18 + 0.72 * t))
        for v in (-1, 1): hoja(d, x + c * l * t, y + s * l * t, a + v * 0.80, g * 1.25 * q, g * 0.20)
    hoja(d, x, y, a, l, g * 0.24)
def follaje(d, x0, y0, x1, y1, e, s=1):
    """Orla ancha y continua: tallo ondulante, roleo en cada vuelta y acantos que llenan los huecos."""
    l = math.hypot(x1 - x0, y1 - y0); n = max(1, round(l / (1.5 * e))); a = math.atan2(y1 - y0, x1 - x0); c, q = math.cos(a), math.sin(a); L = lambda u, v: (x0 + c * u - q * v, y0 + q * u + c * v); p = l / n
    traza(d, [L(u, s * 0.52 * e * math.cos(math.pi * u / p)) for u in np.linspace(0, l, int(l))], 0.20 * e)
    for i in range(n):
        u, k = (i + 0.5) * p, s if i % 2 else -s
        o = L(u, k * 0.30 * e); traza(d, arco(*o, 0.46 * e, 0.10 * e, a - k * 0.4, a - k * 0.4 + k * 9.6), 0.13 * e, 0.08 * e); flor(d, *o, 0.17 * e, 5)
        for w, v, t, g in ((0.36, 0.42, 0.75, 0.62), (-0.40, 0.42, 2.45, 0.60), (0.62, -0.30, -1.1, 0.62), (-0.55, -0.34, -2.2, 0.62), (0.05, -0.38, -1.57, 0.52)): acanto(d, *L(u + w * e, k * v * e), a + k * t, g * e * 1.15, 0.27 * e)
def orla(d, x0, y0, x1, y1, e, s=1):
    l = math.hypot(x1 - x0, y1 - y0); n = max(1, round(l / (1.75 * e))); a = math.atan2(y1 - y0, x1 - x0)
    for i in range(n): t = (i + 0.5) / n; roleo(d, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, a, e, s if i % 2 else -s)
def corona(p, x, y, r, perlas=True):
    """Corona real cerrada: aro, florones, cinco diademas de perlas, orbe y cruz, sobre bonete rojo."""
    m, d = p.capa(); d.pieslice([(x - r * 0.94) * SS, (y - r * 0.98) * SS, (x + r * 0.94) * SS, (y + r * 0.9) * SS], 180, 360, fill=255); d.rectangle([(x - r * 0.74) * SS, (y - r * 0.12) * SS, (x + r * 0.74) * SS, (y + r * 0.42) * SS], fill=255); p.hilo(m, ROJO, 7)
    m, d = p.capa(); aro = [(x + r * 0.80 * math.cos(t), y + r * 0.42 - r * 0.15 * -math.sin(t)) for t in np.linspace(0, math.pi, 80)]; traza(d, aro, r * 0.24)
    for i in range(5): t = math.pi * (i + 0.5) / 5; cx, cy = x + r * 0.84 * math.cos(t), y + r * 0.40 + r * 0.13 * math.sin(t); [hoja(d, cx, cy, -math.pi / 2 + k, r * 0.40, r * 0.09) for k in (-0.55, 0, 0.55)]
    for k in (-1, -0.52, 0, 0.52, 1): traza(d, [(x + k * r * (0.80 + 0.26 * math.sin(math.pi * t)) * (1 - t ** 2.6), y + r * 0.25 - r * 1.18 * math.sin(math.pi / 2 * t)) for t in np.linspace(0, 1, 90)], r * 0.10)
    d.ellipse([(x - r * 0.12) * SS, (y - r * 1.16) * SS, (x + r * 0.12) * SS, (y - r * 0.92) * SS], fill=255); traza(d, [(x, y - r * (1.12 + 0.34 * t)) for t in np.linspace(0, 1, 20)], r * 0.07); traza(d, [(x + r * 0.13 * t, y - r * 1.34) for t in np.linspace(-1, 1, 20)], r * 0.07); p.hilo(m, ORO, max(2, r * 0.045))
    if perlas:
        m, d = p.capa()
        for k in (-1, -0.52, 0, 0.52, 1):
            for t in np.linspace(0.12, 0.92, 8): q = r * 0.032; cx, cy = x + k * r * (0.80 + 0.26 * math.sin(math.pi * t)) * (1 - t ** 2.6), y + r * 0.25 - r * 1.18 * math.sin(math.pi / 2 * t); d.ellipse([(cx - q) * SS, (cy - q) * SS, (cx + q) * SS, (cy + q) * SS], fill=255)
        p.hilo(m, (0.95, 0.94, 0.9), 2, 0)
def escudo(p, x, y, R, fondo=None, rayo=PLATA, cruz=PLATA):
    """Emblema de la cofradía: cruz latina trebolada entre J y N, corona de espinas, rayos y corona real."""
    m, d = p.capa(); n = 32
    for i in range(n):
        a = 2 * math.pi * i / n + math.pi / n
        if abs(math.atan2(math.sin(a + math.pi / 2), math.cos(a + math.pi / 2))) < 0.30: continue
        l = R * (1.0 if i % 2 else 0.86)
        for k in (-0.055, 0, 0.055): u = a + k; r1 = l * (1 - 0.05 * (k != 0)); traza(d, [(x + r * math.cos(u), y + r * math.sin(u)) for r in np.linspace(R * 0.60, r1, 60)], R * 0.028, R * 0.050)
    p.hilo(m, rayo, max(1.5, R * 0.02))
    m, d = p.capa(); d.ellipse([(x - R * 0.60) * SS, (y - R * 0.60) * SS, (x + R * 0.60) * SS, (y + R * 0.60) * SS], fill=255)
    k = np.asarray(m) / 255.; p.im = p.im * (1 - k[..., None]) + np.array(fondo or MORADO) * k[..., None]; p.a = np.maximum(p.a, k)
    m, d = p.capa()
    for f in (0, 1, 2): traza(d, [(x + R * (0.55 + 0.042 * math.sin(9 * t + f * 2.094)) * math.cos(t), y + R * (0.55 + 0.042 * math.sin(9 * t + f * 2.094)) * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 700)], R * 0.034)
    for i in range(26): t = i * 2 * math.pi / 26; q = t + (0.7 if i % 2 else -0.7); r = R * (0.60 if i % 2 else 0.50); traza(d, [(x + r * math.cos(t) + s * R * 0.09 * math.cos(q + (0 if i % 2 else math.pi)), y + r * math.sin(t) + s * R * 0.09 * math.sin(q + (0 if i % 2 else math.pi))) for s in np.linspace(0, 1, 14)], R * 0.026, R * 0.008)
    p.hilo(m, ORO, max(1.5, R * 0.018))
    m, d = p.capa(); g = R * 0.085; traza(d, [(x, y + R * t) for t in np.linspace(-0.33, 0.36, 90)], g); traza(d, [(x + R * t, y - R * 0.13) for t in np.linspace(-0.20, 0.20, 60)], g)
    for cx, cy, a in ((0, -0.36, -1.571), (0, 0.39, 1.571), (-0.23, -0.13, 3.1416), (0.23, -0.13, 0)):
        for b in (-1.571, 0, 1.571): u, v = x + R * (cx + 0.045 * math.cos(a + b)), y + R * (cy + 0.045 * math.sin(a + b)); q = R * 0.046; d.ellipse([(u - q) * SS, (v - q) * SS, (u + q) * SS, (v + q) * SS], fill=255)
    F = LETRA(R * 0.37); d.text(((x - R * 0.255) * SS, (y + R * 0.13) * SS), 'J', font=F, fill=255, anchor='mm'); d.text(((x + R * 0.265) * SS, (y + R * 0.13) * SS), 'N', font=F, fill=255, anchor='mm'); p.hilo(m, cruz, max(1.5, R * 0.03), 0.12)
    corona(p, x, y - R * 0.98, R * 0.36, R > 90)
def avemaria(p, x, y, e, metal=PLATA, adorno=ORO):
    """Anagrama del Ave María: la A y la M enlazadas, bajo corona real."""
    m, d = p.capa()
    for s in (-1, 1): traza(d, [(x + s * e * 0.18 * t, y - e * 0.02 * t) for t in np.linspace(0, 1, 2)], 1); traza(d, [(x + s * e * (0.02 + 0.40 * t ** 1.25), y + e * (-0.56 + 1.08 * t)) for t in np.linspace(0, 1, 120)], e * 0.075); traza(d, [(x + s * e * (0.60 - 0.60 * t), y + e * (-0.40 + 1.0 * t ** 0.9)) for t in np.linspace(0, 1, 120)], e * 0.075); traza(d, [(x + s * e * (0.60 - 0.09 * math.sin(math.pi * t)), y + e * (-0.40 + 0.72 * t)) for t in np.linspace(0, 1, 120)], e * 0.075); traza(d, arco(x + s * e * 0.60, y + e * 0.42, e * 0.13, e * 0.045, -1.571, -1.571 + s * 5.2), e * 0.055)
    traza(d, [(x + e * t, y + e * 0.10) for t in np.linspace(-0.25, 0.25, 60)], e * 0.05); p.hilo(m, metal, max(2, e * 0.035))
    m, d = p.capa()
    for s in (-1, 1): roleo(d, x + s * e * 0.24, y - e * 0.44, -1.571, e * 0.11, s); roleo(d, x + s * e * 0.62, y - e * 0.06, -1.571, e * 0.12, -s); roleo(d, x + s * e * 0.24, y + e * 0.52, 1.571, e * 0.10, -s)
    flor(d, x, y + e * 0.70, e * 0.09); flor(d, x, y - e * 0.62, e * 0.07); p.hilo(m, adorno, max(1.5, e * 0.012)); corona(p, x, y - e * 0.98, e * 0.36)
def recorta(p, dentro): k = np.asarray(dentro, dtype=float) / 255; p.a *= k
def borde(p, pts, g): m, d = p.capa(); [traza(d, [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, max(2, int(math.hypot(b[0] - a[0], b[1] - a[1]))))], g) for a, b in zip(pts, pts[1:])]; return m
def flecos(p, pts, l):
    m, d = p.capa()
    for a, b in zip(pts, pts[1:]):
        n = max(2, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 4))
        for i in range(n): t = i / n; x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; traza(d, [(x + 0.6 * math.sin(i * 7), y + l * u) for u in np.linspace(0, 1, 14)], 2.6)
    p.hilo(m, ORO, 1.5, 0.1)
hojas = {}
# ---------- estandarte: terciopelo morado, orla ancha de oro, dos puntas y el Titulus Crucis ----------
w, h = CASILLAS['estandarte'][2:]; p = Pano(w, h, MORADO); V = [(6, 6), (w - 6, 6), (w - 6, 1120), (w - 150, 1262), (w / 2, 760), (150, 1262), (6, 1120), (6, 6)]
forma, d = p.capa(); d.polygon([(x * SS, y * SS) for x, y in V], fill=255)
m, d = p.capa()
for x in (76, w - 76): follaje(d, x, 24, x, 1150, 66, 1 if x < w / 2 else -1)
follaje(d, 140, 76, w - 140, 76, 62)
for s in (-1, 1): follaje(d, w / 2 + s * 24, 706, w / 2 + s * 262, 1150, 58, s)
p.hilo(m, ORO, 4); p.hilo(ImageChops.multiply(borde(p, V, 13), forma), ORO, 5)
# Cartela con el letrero, a derechas y a izquierdas como la reliquia: hebreo apenas legible, griego y latín del revés
m, d = p.capa(); cx, cy = w / 2, 420
for s in (-1, 1):
    for z in (-1, 1): roleo(d, cx + s * 196, cy + z * 122, z * math.pi / 2 + (0 if s > 0 else 0), 56, s * z); roleo(d, cx + s * 92, cy + z * 158, 0 if s > 0 else math.pi, 50, -s * z); acanto(d, cx + s * 190, cy + z * 30, z * 0.9 if s > 0 else math.pi - z * 0.9, 74, 38)
    acanto(d, cx, cy + s * 112, s * math.pi / 2, 96, 44); acanto(d, cx + s * 188, cy, 0 if s > 0 else math.pi, 80, 40)
p.hilo(m, ORO, 5); caja = [(cx - 186) * SS, (cy - 112) * SS, (cx + 186) * SS, (cy + 112) * SS]
m, d = p.capa(); d.rounded_rectangle(caja, 18 * SS, fill=255); k = np.asarray(m)[..., None] / 255.; p.im = p.im * (1 - k) + np.array([0.06, 0.02, 0.09]) * k; m, d = p.capa(); d.rounded_rectangle(caja, 18 * SS, outline=255, width=15 * SS); p.hilo(m, ORO, 6)
m, d = p.capa(); r = np.random.default_rng(5)
for i in range(7): x = cx - 132 + i * 44; traza(d, arco(x, cy - 66, 13, 6, r.uniform(2.6, 3.6), r.uniform(5, 7.4), 40), 6); traza(d, [(x + 11, cy - 72 + t * 26) for t in np.linspace(0, 1, 12)], 5)
esp = Image.new('L', (700 * SS, 150 * SS), 0); e = ImageDraw.Draw(esp); e.text((350 * SS, 36 * SS), 'IC NAZAPENVC B', font=LETRA(42), fill=255, anchor='mm'); e.text((350 * SS, 98 * SS), 'I NAZARENVS RE', font=LETRA(42), fill=255, anchor='mm'); bb = esp.getbbox(); esp = esp.crop(bb).resize((328 * SS, 104 * SS), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT); m.paste(esp, (int((cx - 164) * SS), int((cy - 28) * SS)), esp); p.hilo(m, ORO, 2.5, 0.1)
m, d = p.capa()
for s in (-1, 1):
    for x, y in ((236, 300), (236, 545), (120, 640)):
        for t in np.linspace(0, 2 * math.pi, 6)[:-1]: q = 7; u, v = w / 2 + s * x + 11 * math.cos(t), y + 11 * math.sin(t); d.ellipse([(u - q) * SS, (v - q) * SS, (u + q) * SS, (v + q) * SS], fill=255)
p.hilo(m, (0.66, 0.74, 0.50), 3); recorta(p, forma); hojas['estandarte'] = p.sale()
# ---------- sudario de la Virgen: bordado al aire, con el Ave María sobre terciopelo azul ----------
w, h = CASILLAS['sudario'][2:]; p = Pano(w, h); m, d = p.capa(); V = [(10, 10), (w - 10, 10), (w - 10, 930), (w - 130, 1184), (w / 2, 880), (130, 1184), (10, 930), (10, 10)]
for x, s in ((66, 1), (w - 66, -1)): follaje(d, x, 24, x, 960, 56, s)
follaje(d, 124, 66, w - 124, 66, 54)
for s in (-1, 1):
    follaje(d, w / 2 + s * 20, 830, w / 2 + s * 262, 1110, 52, s)
    for x, y, e, a in ((262, 160, 60, 1.57), (250, 300, 62, -1.57), (262, 450, 62, 1.57), (250, 600, 60, -1.57), (232, 740, 58, 1.2), (110, 680, 56, 0.3), (120, 790, 50, 2.8), (110, 150, 52, 0.0), (250, 880, 48, 1.0)): roleo(d, w / 2 + s * x, y, a if s > 0 else math.pi - a, e, s)
for a, b in zip(V, V[1:]): traza(d, [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 700)], 13)
for y in (230, 375, 520, 665, 810): traza(d, [(12 + (w - 24) * t, y + 22 * math.sin(t * 25)) for t in np.linspace(0, 1, 900)], 7)  # la red que une los motivos
forma, e = p.capa(); e.polygon([(x * SS, y * SS) for x, y in V], fill=255); e.line([(x * SS, y * SS) for x, y in V], fill=255, width=14 * SS); p.hilo(ImageChops.multiply(m, forma), ORO, 5)
m, d = p.capa(); O = [(w / 2 + 176 * math.cos(t) * (1 + 0.05 * math.cos(8 * t)), 410 + 226 * math.sin(t) * (1 + 0.05 * math.cos(8 * t))) for t in np.linspace(0, 2 * math.pi, 500)]; d.polygon([(x * SS, y * SS) for x, y in O], fill=255); k = np.asarray(m) / 255.; p.im = p.im * (1 - k[..., None]) + np.array(AZUL) * k[..., None]; p.a = np.maximum(p.a, k); m, d = p.capa(); traza(d, O, 20); p.hilo(m, ORO, 7); avemaria(p, w / 2, 450, 158, ORO, ORO); hojas['sudario'] = p.sale()
# ---------- el escudo suelto, y el Ave María de las capas ----------
w, h = CASILLAS['escudo'][2:]; p = Pano(w, h); escudo(p, w / 2, h / 2 + 60, 205); hojas['escudo'] = p.sale()
p = Pano(w, h); avemaria(p, w / 2, h / 2 + 110, 250, PLATA, ORO); hojas['avemaria'] = p.sale()
# ---------- banderines: el primero con el escudo; los demás, con latines en plata ----------
TEXTOS = [None, ['ECCE', 'VIDIMUS', 'EUM'], ['PECCATA', 'NOSTRA', 'PORTAVIT'], ['NON', 'HABENTEM', 'SPECIEM'], ['NEQUE', 'DECOREM']]
for i, t in enumerate(TEXTOS):
    w, h = CASILLAS['g%d' % i][2:]; p = Pano(w, h, (0.055, 0.02, 0.085)); onda = [(x, 306 + 26 * math.sin(math.pi * (x / w)) + 7 * math.cos(6 * math.pi * x / w)) for x in range(4, w - 3, 4)]; V = [(4, 4), (w - 4, 4)] + onda[::-1] + [(4, 4)]
    forma, d = p.capa(); d.polygon([(x * SS, y * SS) for x, y in V], fill=255); q = lambda k: [(k, k)] + [(w - k, k)] + [(min(w - k, max(k, x)), y - k) for x, y in onda[::-1]] + [(k, k)]
    if t:
        m, d = p.capa(); [follaje(d, x, 34, x, 290, 21, z) for x, z in ((46, 1), (w - 46, -1))]; follaje(d, 74, 42, w - 74, 42, 18); follaje(d, 74, 288, w / 2, 304, 17); follaje(d, w / 2, 304, w - 74, 288, 17); p.hilo(m, ORO, 2); m, d = p.capa()
        for j, l in enumerate(t): d.text((w / 2 * SS, (100 + (j + (3 - len(t)) / 2) * 73) * SS), l, font=LETRA(62, 'pala' if os.path.exists('C:/Windows/Fonts/pala.ttf') else 'georgia'), fill=255, anchor='mm', stroke_width=SS)
        p.hilo(m, PLATA, 2.5, 0.12)
    else:
        m, d = p.capa(); [follaje(d, x, 34, x, 290, 24, z) for x, z in ((50, 1), (w - 50, -1))]; follaje(d, 80, 44, 262, 44, 20); follaje(d, w - 262, 44, w - 80, 44, 20); follaje(d, 80, 290, w / 2, 304, 18); follaje(d, w / 2, 304, w - 80, 290, 18); p.hilo(m, ORO, 2.5); escudo(p, w / 2, 176, 98, rayo=ORO, cruz=PLATA)
    recorta(p, forma); p.hilo(borde(p, q(16), 4), ORO, 2); p.hilo(ImageChops.multiply(borde(p, V, 11), forma), ORO, 4); flecos(p, onda, 40); hojas['g%d' % i] = p.sale()
lamina = Image.new('RGBA', (N, N), (0, 0, 0, 0))
for k, (x, y, w, h) in CASILLAS.items(): lamina.paste(hojas[k], (x, y))
# El color se extiende por los huecos para que al alejarse no salgan filos negros
A = np.asarray(lamina).astype(float); j = distance_transform_edt(A[..., 3] < 90, return_distances=False, return_indices=True); A[..., :3] = A[..., :3][j[0], j[1]]; lamina = Image.fromarray(A.astype(np.uint8), 'RGBA')
sale = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'dioramas', 'encuentro-enseres'); lamina.save(sale + '.webp', quality=90, method=6, exact=True); lamina.resize((1024, 1024), Image.LANCZOS).save(sale + '-ligera.webp', quality=86, method=6, exact=True); print('lámina', os.path.getsize(sale + '.webp') // 1024, 'KB')
