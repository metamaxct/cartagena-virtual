# Retoca la textura de San Pedro sobre la propia figura: a cada punto de la imagen le busca su sitio en la talla y corrige ahí lo que el generador pintó mal.
#   python scripts/escultura/tripo-sanpedro.py .talla/tripo-sanpedro/sale      (después de tripo-blender.py)
import sys, os
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt, gaussian_filter
D = sys.argv[1]; N = 2048; raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'dioramas')
lee = lambda n, t, k: np.fromfile(os.path.join(D, n + '0.bin'), t).reshape(-1, k)
P, Q, U, I = lee('pos', '<f4', 3), lee('nor', '<f4', 3), lee('uv', '<f4', 2), lee('idx', '<u4', 3)
# Mapa de posiciones
mapa = os.path.join(D, 'sitio.npy')
if not os.path.exists(mapa):
    pm = np.full((N, N, 6), np.nan, np.float32); uv = U * N - 0.5; A = np.hstack([P, Q])
    for t in I:
        a, b, c = uv[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(d) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(max(0, x0), min(N, x1 + 1)), np.arange(max(0, y0), min(N, y1 + 1))); v = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / d; w = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / d; m = (v >= -0.25) & (w >= -0.25) & (v + w <= 1.25)
        if m.any(): pm[Y[m], X[m]] = (1 - v[m] - w[m])[:, None] * A[t[0]] + v[m][:, None] * A[t[1]] + w[m][:, None] * A[t[2]]
    np.save(mapa, pm)
pm = np.load(mapa); hay = ~np.isnan(pm[..., 0]); x, y, z, nx, ny, nz = np.nan_to_num(pm, nan=-9).transpose(2, 0, 1)
C = np.asarray(Image.open(os.path.join(D, 'color.png')).convert('RGB').resize((N, N), Image.LANCZOS)).astype(np.float32) / 255
def rasgos(C): M, m = C.max(-1), C.min(-1); return M, (M - m) / np.maximum(M, 0.01), (C[..., 1] - C[..., 2]) / np.maximum(M - m, 0.02)
def caja(a, b): return hay & (x > a[0]) & (x < b[0]) & (y > a[1]) & (y < b[1]) & (z > a[2]) & (z < b[2])
def funde(mask, color, s=1.5):
    global C
    k = np.clip(gaussian_filter(mask.astype(np.float32), s) * 1.6, 0, 1)[..., None]; k = np.maximum(k, mask[..., None]); C = C * (1 - k) + np.broadcast_to(color, C.shape) * k
def vecino(malo, bueno, f=1.0):
    p = np.stack([x, y, z], -1); _, j = cKDTree(p[bueno][::3]).query(p[malo], k=9); C[malo] = np.median(C[bueno][::3][j], 1) * f
M, sat, tono = rasgos(C); piel = (M > 0.55) & (sat > 0.18) & (sat < 0.5) & (tono < 0.62) & (tono > 0.1); PIEL = np.array([0.79, 0.62, 0.53], np.float32); ruido = gaussian_filter(np.random.default_rng(3).normal(size=(N, N)), 5)[..., None] * 0.25
# Coronilla: calva, no el casquete pardo
cor = hay & (y > 1.752) & (~piel) & (((x + 0.036) / 0.080) ** 2 + ((z - 0.115) / 0.098) ** 2 < 1); funde(cor, PIEL * (1 + ruido), 2.5); fr = hay & (y > 1.752) & (z > 0.12) & (sat < 0.55) & (np.abs(x + 0.036) < 0.062) & (M < 0.78); funde(fr, PIEL * (1 + ruido) * 0.98, 3); print('coronilla', cor.sum())
# Nuca de la capucha y espalda: lo pardo es manto negro
esp = hay & (y < 1.56) & (z < 0.06) & (sat > 0.25) & (M < 0.62) & ~(gaussian_filter(((tono > 0.5) & (M > 0.42) & (sat > 0.3)).astype(np.float32), 6) > 0.16) & ~((tono < 0.25) & (sat > 0.7)); funde(esp, np.array([0.085, 0.08, 0.09]), 1.2); print('espalda', esp.sum())
# Manos: sin los contornos negros; y fuera la mano fantasma pintada en la túnica
M, sat, tono = rasgos(C)
for a, b in (((-0.16, 1.18, 0.12), (0.15, 1.44, 0.5)), ((0.04, 0.88, 0.2), (0.28, 1.14, 0.5))):
    q = caja(a, b); mano = q & (M > 0.5) & (sat > 0.15) & (sat < 0.56) & (tono < 0.62) & (tono > 0.08); negro = q & (M < 0.40) & ~((sat > 0.7) & (tono < 0.3)); p = np.stack([x, y, z], -1); d, _ = cKDTree(p[mano][::3]).query(p[negro]); cerca = np.zeros_like(negro); cerca[negro] = d < 0.014; vecino(cerca, mano, 0.9); print('contorno', cerca.sum())
    sucio = q & (M < 0.72) & (M >= 0.24) & (sat > 0.1) & (sat < 0.52) & (tono > 0.05) & (tono < 0.6); L = gaussian_filter(mano.astype(np.float32), 9) > 0.35; sucio &= L; C[sucio] = C[sucio] * 0.35 + PIEL * 0.93 * 0.65
M, sat, tono = rasgos(C); piel = (M > 0.45) & (sat > 0.15) & (sat < 0.56) & (tono < 0.62) & (tono > 0.08); pecho = caja((-0.14, 1.2, 0.05), (0.16, 1.45, 0.5)); rojo = pecho & (sat > 0.72) & (tono < 0.25)
celdas = {}; ix, iy = np.floor(x / 0.02).astype(int), np.floor(y / 0.02).astype(int)
for a, b, c in zip(ix[rojo], iy[rojo], z[rojo]): celdas.setdefault((a, b), []).append(c)
base = {k: np.median(v) for k, v in celdas.items() if len(v) > 12}; T = cKDTree(np.array(list(base))); B = np.array(list(base.values())); p = pecho & piel; _, j = T.query(np.stack([ix[p], iy[p]], -1), k=4); lejos = z[p] - np.median(B[j], 1); fant = np.zeros_like(p); fant[p] = (lejos < 0.012) & (y[p] > 1.30); vecino(fant, rojo, 0.95); print('fantasma', fant.sum())
# Bocamanga izquierda: manchas claras dentro de la manga negra
M, sat, tono = rasgos(C); man = caja((0.2, 0.94, -0.2), (0.45, 1.2, 0.2)); mal = man & (M > 0.3) & (sat < 0.5) & ~((tono > 0.6)); vecino(mal, man & (sat > 0.7), 0.6); print('manga', mal.sum())
# Ceja derecha: la izquierda, en espejo
q = caja((-0.092, 1.7325, 0.1), (-0.030, 1.7565, 0.4)); funde(q & (C.max(-1) < 0.74), PIEL * 0.97, 1.5); u = (-0.038 - x) / 0.045; ceja = q & (u > 0) & (u < 1) & (np.abs(y - (1.7480 - 0.0045 * np.clip(u, 0, 1) ** 1.4)) < 0.0024 * (1 - 0.5 * u)); funde(ceja, np.array([0.40, 0.32, 0.28]), 0.8); print('ceja', ceja.sum())
# Cuello: la franja gris que dejó la barba
M, sat, tono = rasgos(C); gris = caja((-0.14, 1.5, -0.06), (0.08, 1.60, 0.2)) & (sat < 0.24) & (M > 0.35); funde(gris, PIEL * 0.92, 2); print('cuello', gris.sum())
# Rellena los huecos entre retales para que no asomen costuras
j = distance_transform_edt(~hay, return_distances=False, return_indices=True); C = C[j[0], j[1]]
im = Image.fromarray((np.clip(C, 0, 1) * 255).astype(np.uint8)); im.save(os.path.join(D, 'retocada.png')); im.save(os.path.join(raiz, 'tripo-sanpedro.webp'), quality=86, method=6); im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(raiz, 'tripo-sanpedro-ligera.webp'), quality=82, method=6)
