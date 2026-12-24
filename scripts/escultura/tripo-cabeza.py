# Pone la cabeza de San Pedro, generada aparte con más detalle, sobre el cuerpo: la coloca, quita la antigua e iguala el tono de la piel.
#   python scripts/escultura/tripo-cabeza.py carpeta-cabeza carpeta-cuerpo carpeta-cuerpo-sin-cabeza     (después de tripo-blender.py con las dos)
import sys, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
D, V, S = sys.argv[1:4]; raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'dioramas'); os.makedirs(S, exist_ok=True); os.makedirs(D + '/puesta', exist_ok=True)
SITIO, INCLINA = np.array([-0.036, 1.474, 0.095]), np.radians(4)
lee = lambda c, n, i, t, k: np.fromfile(os.path.join(c, f'{n}{i}.bin'), t).reshape(-1, k)
def guarda(c, i, P, Q, U, I):
    usados, inv = np.unique(I, return_inverse=True)
    for n, a, t in (('pos', P[usados], '<f4'), ('nor', Q[usados], '<f4'), ('uv', U[usados], '<f4'), ('idx', inv.reshape(-1), '<u4')): a.astype(t).tofile(os.path.join(c, f'{n}{i}.bin'))
    print(c, i, len(I), 'triángulos')
c, s = np.cos(INCLINA), np.sin(INCLINA); R = np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
for i in range(4):
    P, Q, U, I = lee(D, 'pos', i, '<f4', 3), lee(D, 'nor', i, '<f4', 3), lee(D, 'uv', i, '<f4', 2), lee(D, 'idx', i, '<u4', 3)
    # Del busto sólo queda el cuello: los hombros se estrechan hasta hacerse un cilindro que entra en la ropa
    r = np.hypot(P[:, 0] / 0.070, (P[:, 2] + 0.036) / 0.066); k = np.clip((0.118 - P[:, 1]) / 0.045, 0, 1) * (P[:, 2] < 0.05); k = k * k * (3 - 2 * k); f = 1 + k * (np.minimum(1, 1 / np.maximum(r, 1e-6)) - 1)
    P = np.column_stack([P[:, 0] * f, P[:, 1], (P[:, 2] + 0.036) * f - 0.036]); q = Q * (1 - k[:, None]) + k[:, None] * np.column_stack([P[:, 0], 0 * k, P[:, 2] + 0.036]) / 0.068; Q = np.where((r > 1)[:, None], q, Q); Q /= np.linalg.norm(Q, axis=1)[:, None]; eje = np.array([0, 0.1, -0.03])
    guarda(D + '/puesta', i, (P - eje) @ R.T + eje + SITIO, Q @ R.T, U, I)
    P, Q, U, I = lee(V, 'pos', i, '<f4', 3), lee(V, 'nor', i, '<f4', 3), lee(V, 'uv', i, '<f4', 2), lee(V, 'idx', i, '<u4', 3)
    m = P[I].mean(1); vieja = (m[:, 1] > 1.553) | ((m[:, 1] > 1.500) & (m[:, 2] > 0.105) & (np.abs(m[:, 0] + 0.036) < 0.1)) | ((m[:, 1] > 1.512) & (((m[:, 0] + 0.036) / 0.094) ** 2 + ((m[:, 2] - 0.06) / 0.088) ** 2 < 1))
    # El borde del corte, a ras: los picos bajan a la misma altura
    dentro = ((P[:, 0] + 0.036) / 0.094) ** 2 + ((P[:, 2] - 0.06) / 0.088) ** 2 < 1; P = P.copy(); P[dentro, 1] = np.minimum(P[dentro, 1], 1.512); delante = (P[:, 2] > 0.105) & (np.abs(P[:, 0] + 0.036) < 0.1); P[delante, 1] = np.minimum(P[delante, 1], 1.500); P[:, 1] = np.minimum(P[:, 1], 1.553); guarda(S, i, P, Q, U, I[~vieja])
# Color: la piel, al tono de las manos; el pelo, gris
C = np.asarray(Image.open(os.path.join(D, 'color.png')).convert('RGB').resize((2048, 2048), Image.LANCZOS)).astype(np.float32) / 255
M, m = C.max(-1), C.min(-1); sat = (M - m) / np.maximum(M, 0.01); tono = (C[..., 0] - C[..., 1]) / np.maximum(M - m, 0.02); piel = (M > 0.55) & (sat > 0.35)
media = np.median(C[piel], 0); print('piel', media, piel.mean()); meta = np.array([0.80, 0.625, 0.53])
k = gaussian_filter(np.clip((sat - 0.24) / 0.14, 0, 1) * np.clip((M - 0.42) / 0.14, 0, 1), 1.2)[..., None]
P2 = meta * (C / media) ** np.array([0.95, 0.90, 0.80]); L = (C @ np.array([0.35, 0.5, 0.15]))[..., None]; pelo = np.clip((L - 0.34) * 1.45 + 0.40, 0.05, 1) * np.array([1.0, 0.965, 0.92])
C = np.clip(P2 * k + pelo * (1 - k), 0, 1)
# La calva y los hombros, sin las manchas de pelo ni de gris que dejó el generador
P, U, I = lee(D, 'pos', 0, '<f4', 3), lee(D, 'uv', 0, '<f4', 2), lee(D, 'idx', 0, '<u4', 3); m = P[I].mean(1); mancha = Image.new('L', (2048, 2048)); lapiz = ImageDraw.Draw(mancha)
for t in I[((m[:, 1] > 0.292) & ((m[:, 0] / 0.058) ** 2 + ((m[:, 2] - 0.0) / 0.115) ** 2 < 1)) | (m[:, 1] < 0.085)]: lapiz.polygon([tuple(q) for q in (U[t] * 2048 - 0.5).tolist()], fill=255, outline=255)
k = gaussian_filter(np.asarray(mancha).astype(np.float32) / 255, 4)[..., None]; ruido = gaussian_filter(np.random.default_rng(3).normal(size=(2048, 2048)), 7)[..., None] * 0.3; C = C * (1 - k) + np.clip(meta * (1 + ruido), 0, 1) * k
im = Image.fromarray((C * 255).astype(np.uint8)); im.save(os.path.join(D, 'retocada.png')); im.save(os.path.join(raiz, 'tripo-sanpedro-cara.webp'), quality=88, method=6); im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(raiz, 'tripo-sanpedro-cara-ligera.webp'), quality=84, method=6)
