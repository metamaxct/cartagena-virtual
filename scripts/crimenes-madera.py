"""Hornea la mesa del libro de crímenes: tablas cortadas de un tronco con anillos, nudos, poros y uso.
Uso: python scripts/crimenes-madera.py  ->  assets/crimenes/mesa-{color,relieve,brillo}.webp"""
import numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
N, U = 2560, 9.0  # píxeles y unidades del libro que cubre
PPU = N / U; R = np.random.default_rng(1889)
def ruido(sy, sx, h=N, w=N):  # ruido suave de media 0 y desviación 1
    k = max(1, int(min(sx, sy) / 3)); a = gf(R.standard_normal((h // k + 1, w // k + 1)), (sy / k, sx / k), mode='wrap')
    if k > 1: a = np.asarray(Image.fromarray(a.astype('f4')).resize((w, h), Image.BICUBIC))
    a = a[:h, :w]; return (a - a.mean()) / a.std()
Y, X = np.mgrid[0:N, 0:N].astype('f4') / PPU
color = np.zeros((N, N, 3), 'f4'); alto = np.zeros((N, N), 'f4'); rug = np.zeros((N, N), 'f4')
cortes = np.array([0, .155, .33, .485, .665, .83, 1.0]) * U
for i in range(6):
    a, b = int(cortes[i] * PPU), int(cortes[i + 1] * PPU) if i < 5 else N; h = b - a
    x, y = X[a:b], Y[a:b] - cortes[i]; an = h / PPU
    cy = an * R.uniform(.2, .8); d0 = R.uniform(-.5, .5); pend = R.choice([-1, 1]) * R.uniform(.05, .1)
    vx, vy = ruido(90, 520, h), ruido(26, 330, h)
    d = d0 + pend * (x - U / 2) + .1 * vx  # distancia de la tabla al corazón del tronco: al cruzarlo salen las aguas
    yy = y - cy + .035 * vy; r = np.sqrt((yy * 1.0) ** 2 + (d * .62) ** 2 + .004)
    nudo = np.zeros_like(r); halo = np.zeros_like(r)
    for _ in range([1, 0, 2, 1, 0, 1][i]):
        kx, ky, kr = R.uniform(.6, U - .6), an * R.uniform(.22, .78), R.uniform(.03, .1)
        q = np.sqrt(((x - kx) / 1.35) ** 2 + (y - ky) ** 2) + .006 * vy; r += .22 * np.exp(-(q / (kr * 2.1)) ** 2) * np.sign(kr); f = 1 / (1 + np.exp(np.clip((q - kr) / .008, -50, 50))); nudo = np.maximum(nudo, f); halo = np.maximum(halo, np.exp(-(q / (kr * 2.2)) ** 2)); r = r * (1 - f) + (q * 1.6 + 9) * f
    fase = r * 21 + .25 * ruido(5, 200, h); t = fase % 1; an_ = np.floor(fase); fuerza = .55 + .45 * np.sin(an_ * 12.9898) * np.sin(an_ * 4.1)
    tardia = np.clip((t - .35) / .5, 0, 1) ** 1.8 * (1 - np.clip((t - .93) / .07, 0, 1)) * fuerza  # madera tardía, oscura, con corte seco
    fibra = .6 * ruido(1.0, 46, h) + .5 * ruido(2.2, 130, h); nube = ruido(60, 260, h)
    poro = R.random((h, N)) > .9935 - .006 * (tardia < .25); poro = gf(poro.astype('f4'), (.55, 9)) * 14; poro = np.clip(poro, 0, 1)
    tono = R.uniform(.82, 1.12); base = np.array([112, 86, 63]) * tono * np.array([1, R.uniform(.97, 1.03), R.uniform(.93, 1.05)])
    oscuro = np.array([52, 34, 22]); k = np.clip(.74 * tardia + .10 * (fibra + 1) * .5 + .07 * nube + .1, 0, .92)[..., None]
    c = base * (1 - k) + oscuro * k; c *= (1 + .045 * fibra)[..., None]; c = c * (1 - .55 * poro[..., None]) + np.array([24, 15, 10]) * .55 * poro[..., None]
    c *= (1 - .28 * halo - .38 * nudo)[..., None]
    e = np.minimum(y, an - y); junta = 1 / (1 + np.exp((e - .013 - .004 * ruido(3, 60, h)) / .0032)); canto = np.exp(-(e / .05) ** 2)
    c = c * (1 - .16 * canto[..., None]) * (1 - .93 * junta[..., None]) + np.array([7, 5, 4]) * .93 * junta[..., None]
    H = .35 * tardia + .13 * fibra - .75 * poro - 9 * junta - 1.7 * canto + .8 * ruido(70, 700, h) + 1.0 * nudo
    color[a:b], alto[a:b], rug[a:b] = c, H, np.clip(.56 - .09 * tardia + .22 * poro + .03 * nube + .3 * junta, .2, 1)
# uso: roces, golpes, un cerco de vaso y gotas de cera
for _ in range(210):
    L = int(R.uniform(.15, 1.5) * PPU); x0, y0 = R.uniform(0, N, 2); an = R.normal(0, .55); s = np.linspace(0, 1, L); cu = R.normal(0, 14)
    px, py = (x0 + np.cos(an) * s * L) % N, (y0 + np.sin(an) * s * L + cu * s * (1 - s) * 4) % N; f = R.uniform(.12, .55) * np.sin(np.pi * s) ** .4
    ix, iy = px.astype(int), py.astype(int); alto[iy, ix] -= 3.2 * f; color[iy, ix] = color[iy, ix] * (1 - .38 * f[:, None]) + np.array([150, 124, 98]) * .38 * f[:, None]
for _ in range(60):
    x0, y0 = R.integers(20, N - 20, 2); q = R.uniform(2, 7); yy, xx = np.mgrid[-20:20, -20:20]; m = np.exp(-(xx ** 2 + (yy * 1.4) ** 2) / q ** 2); alto[y0 - 20:y0 + 20, x0 - 20:x0 + 20] -= m * R.uniform(1, 3.5); color[y0 - 20:y0 + 20, x0 - 20:x0 + 20] *= (1 - .3 * m)[..., None]
for kx, ky, kr, f in [(7.35, 6.7, .33, .3), (7.62, 6.5, .33, .16)]:
    q = np.abs(np.hypot(X - kx, Y - ky) - kr) + .004 * ruido(20, 20); m = np.exp(-(q / .013) ** 2) * np.clip(.6 + .5 * ruido(60, 60), 0, 1); color *= (1 - f * m)[..., None]; rug += .1 * m
mugre = np.clip(ruido(130, 200) * .5 + .3, 0, 1); color *= (1 - .17 * mugre)[..., None]; rug = np.clip(rug + .08 * mugre - .07 * np.clip(ruido(200, 260), 0, 2), .25, 1)
gy, gx = np.gradient(gf(alto, .7)); F = .55; n = np.dstack([-gx * F, gy * F, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
out = Path(__file__).resolve().parents[1] / 'assets/crimenes'
Image.fromarray(np.clip(color, 0, 255).astype('u1')).save(out / 'mesa-color.webp', quality=84)
Image.fromarray(((n * .5 + .5) * 255).astype('u1')).save(out / 'mesa-relieve.webp', quality=88)
Image.fromarray((rug * 255).astype('u1')).resize((N // 2, N // 2)).convert('RGB').save(out / 'mesa-brillo.webp', quality=78)
print([(p.name, p.stat().st_size // 1024) for p in out.glob('mesa-*')])
