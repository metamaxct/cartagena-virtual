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
CX, CZ, RX = -0.036, 0.047, 0.102; RZ = lambda z: np.where(z > 0, 0.112, 0.086); ANG = np.linspace(0, 2 * np.pi, 181); textura = lambda c: np.asarray(Image.open(c).convert('RGB')).astype(np.float32) / 255
def altura(P):
    # Hasta dónde llega la ropa en cada dirección alrededor del cuello, sin escalones
    x, z = (P[:, 0] - CX) / RX, (P[:, 2] - CZ) / RZ(P[:, 2] - CZ); r, b = np.hypot(x, z), np.arctan2(x, z); k = (r > 0.97) & (r < 1.09) & (P[:, 1] > 1.44); h = []
    for a in ANG[:-1]: q = k & (np.abs((b - a + np.pi) % (2 * np.pi) - np.pi) < 0.07); h.append(np.percentile(P[q, 1], 85) if q.sum() > 3 else np.nan)
    h = np.array(h); v = np.isfinite(h); h = np.interp(ANG[:-1], ANG[:-1][v], h[v], period=2 * np.pi); h = gaussian_filter(h, 7, mode='wrap'); print('borde', h.min().round(3), h.max().round(3)); return np.append(h, h[0])
def junta(c, i, G, uv, arriba):
    # Añade a la pieza guardada una malla en cuadrícula de un solo color
    a, b = G.shape[:2]; N = np.cross(np.gradient(G, axis=1), np.gradient(G, axis=0)); N /= np.maximum(np.linalg.norm(N, axis=2), 1e-12)[..., None]; j = np.arange(a * b).reshape(a, b); I = np.concatenate([np.stack([j[:-1, :-1], j[:-1, 1:], j[1:, :-1]], -1), np.stack([j[:-1, 1:], j[1:, 1:], j[1:, :-1]], -1)]).reshape(-1, 3)
    afuera = N[..., 1].mean() > 0 if arriba else ((G - G.mean(0)) * N).sum() > 0
    if not afuera: N, I = -N, I
    p = G.reshape(-1, 3); cara = np.cross(p[I[:, 1]] - p[I[:, 0]], p[I[:, 2]] - p[I[:, 0]]); mal = (cara * N.reshape(-1, 3)[I].mean(1)).sum(1) < 0; I[mal] = I[mal][:, ::-1]
    P0 = lee(c, 'pos', i, '<f4', 3); suma = lambda n, t, k, x: np.concatenate([lee(c, n, i, t, k), x]).astype(t).tofile(os.path.join(c, f'{n}{i}.bin')); suma('nor', '<f4', 3, N.reshape(-1, 3)); suma('uv', '<f4', 2, np.tile(uv, (a * b, 1))); suma('idx', '<u4', 3, I + len(P0)); suma('pos', '<f4', 3, p)
# Un punto de oro en la textura del cuerpo y otro de piel en la de la cabeza
T = gaussian_filter(textura(os.path.join(raiz, 'tripo-sanpedro.webp')), (3, 3, 0)); d = np.abs(T - np.array([0.80, 0.60, 0.26])).sum(-1); y, x = np.unravel_index(d.argmin(), d.shape); print('oro', T[y, x]); ORO_UV = np.array([(x + 0.5) / T.shape[1], (y + 0.5) / T.shape[0]])
p, u = lee(D, 'pos', 0, '<f4', 3), lee(D, 'uv', 0, '<f4', 2); PIEL_UV = u[np.argmin(np.abs(p - [0.1, 0.05, -0.03]).sum(1))]
for i in range(4):
    P, Q, U, I = lee(D, 'pos', i, '<f4', 3), lee(D, 'nor', i, '<f4', 3), lee(D, 'uv', i, '<f4', 2), lee(D, 'idx', i, '<u4', 3)
    # Del busto sólo queda el cuello: los hombros se estrechan hasta hacerse un cilindro que entra en la ropa
    r = np.hypot(P[:, 0] / 0.070, (P[:, 2] + 0.036) / 0.066); k = np.clip((0.118 - P[:, 1]) / 0.045, 0, 1) * (P[:, 2] < 0.05); k = k * k * (3 - 2 * k); f = 1 + k * (np.minimum(1, 1 / np.maximum(r, 1e-6)) - 1)
    P = np.column_stack([P[:, 0] * f, P[:, 1], (P[:, 2] + 0.036) * f - 0.036]); q = Q * (1 - k[:, None]) + k[:, None] * np.column_stack([P[:, 0], 0 * k, P[:, 2] + 0.036]) / 0.068; Q = np.where((r > 1)[:, None], q, Q); Q /= np.linalg.norm(Q, axis=1)[:, None]; eje = np.array([0, 0.1, -0.03])
    guarda(D + '/puesta', i, (P - eje) @ R.T + eje + SITIO, Q @ R.T, U, I)
    P, Q, U, I = lee(V, 'pos', i, '<f4', 3), lee(V, 'nor', i, '<f4', 3), lee(V, 'uv', i, '<f4', 2), lee(V, 'idx', i, '<u4', 3)
    m = P[I].mean(1); g = lambda q: np.hypot((q[:, 0] - CX) / RX, (q[:, 2] - CZ) / RZ(q[:, 2] - CZ)); vieja = (m[:, 1] > 1.553) | ((m[:, 1] > 1.500) & (m[:, 2] > 0.105) & (np.abs(m[:, 0] + 0.036) < 0.1)) | ((m[:, 1] > 1.44) & (g(m) < 0.97)); I = I[~vieja]; P = P.copy(); P[:, 1] = np.minimum(P[:, 1], 1.553)
    # El hueco del corte se cierra con una base de cuello que se abre hasta la ropa y un cordón de oro por todo el borde
    if i == 0: borde = altura(P[np.unique(I)])
    n = [160, 96, 48, 24][i]; an = np.linspace(0, 2 * np.pi, n + 1); h = np.interp(an, ANG, borde)
    linea = lambda b, y: np.column_stack([CX + RX * np.sin(b), y, CZ + RZ(np.cos(b)) * np.cos(b)])
    t = np.linspace(0, 1, [14, 10, 6, 4][i])[:, None]; dentro = np.column_stack([-0.036 + 0.064 * np.sin(an), 0 * an, 0.059 + 0.060 * np.cos(an)]); fuera = linea(an, 0 * an)
    G = dentro[None] * (1 - t[..., None]) + fuera[None] * t[..., None]; G[..., 1] = h - 0.002 + (1.562 - h) * (1 - t) ** 2.1
    junta(D + '/puesta', i, G, PIEL_UV, True)
    lados, vueltas = [10, 8, 5, 3][i], 46; fino = [900, 400, 96, 24][i]; an = np.linspace(0, 2 * np.pi, fino + 1); eje = linea(an, np.interp(an, ANG, borde) + 0.002); tan = np.gradient(eje, axis=0); tan[0] = tan[-1] = tan[0] + tan[-1]; tan /= np.linalg.norm(tan, axis=1)[:, None]
    lat = np.cross(tan, [0, 1, 0]); lat /= np.linalg.norm(lat, axis=1)[:, None]; arr = np.cross(lat, tan); fi = np.linspace(0, 2 * np.pi, lados + 1)[:, None]; r = 0.0062 * (1 + (0.2 * np.abs(np.sin(fi + vueltas * an)) if i < 2 else 0.1))
    cordon = eje[None] + (r * np.cos(fi))[..., None] * lat[None] + (r * np.sin(fi))[..., None] * arr[None]
    guarda(S, i, P, Q, U, I); junta(S, i, cordon, ORO_UV, False)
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
