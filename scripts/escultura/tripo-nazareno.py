# Une la cabeza y el cuerpo del Nazareno, generados aparte, y les retoca la textura: manos, terciopelo, oro y espalda.
#   python scripts/escultura/tripo-nazareno.py .talla/tripo-nazareno      (después de tripo-blender.py con cuerpo y cabeza)
import sys, os
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt, gaussian_filter
D = sys.argv[1]; N = 2048; raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'dioramas')
lee = lambda c, n, i, t, k: np.fromfile(os.path.join(D, c, f'{n}{i}.bin'), t).reshape(-1, k)
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def sitio(c):
    # A cada punto de la textura, su lugar y su normal en la talla
    f = os.path.join(D, c, 'sitio.npy')
    if os.path.exists(f): return np.load(f)
    A = np.hstack([lee(c, 'pos', 0, '<f4', 3), lee(c, 'nor', 0, '<f4', 3)]); uv = lee(c, 'uv', 0, '<f4', 2) * N - 0.5; pm = np.full((N, N, 6), np.nan, np.float32)
    for t in lee(c, 'idx', 0, '<u4', 3):
        a, b, d = uv[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), d)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), d)).astype(int); q = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])
        if abs(q) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(max(0, x0), min(N, x1 + 1)), np.arange(max(0, y0), min(N, y1 + 1))); v = ((X - a[0]) * (d[1] - a[1]) - (Y - a[1]) * (d[0] - a[0])) / q; w = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / q; m = (v >= -0.25) & (w >= -0.25) & (v + w <= 1.25)
        if m.any(): pm[Y[m], X[m]] = (1 - v[m] - w[m])[:, None] * A[t[0]] + v[m][:, None] * A[t[1]] + w[m][:, None] * A[t[2]]
    np.save(f, pm); return pm
def abre(c): return np.asarray(Image.open(os.path.join(D, c, 'color.png')).convert('RGB').resize((N, N), Image.LANCZOS)).astype(np.float32) / 255
def rasgos(C): M, m = C.max(-1), C.min(-1); return M, (M - m) / np.maximum(M, 0.01), (C[..., 1] - C[..., 2]) / np.maximum(M - m, 0.02)
def guarda_lamina(C, hay, n):
    j = distance_transform_edt(~hay, return_distances=False, return_indices=True); C = C[j[0], j[1]]; im = Image.fromarray((np.clip(C, 0, 1) * 255).astype(np.uint8)); im.save(os.path.join(D, n + '.png')); im.save(os.path.join(raiz, n + '.webp'), quality=88, method=6); im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(raiz, n + '-ligera.webp'), quality=84, method=6)
LUZ0 = np.array([0.35, 0.5, 0.15])
# ---------- cabeza ----------
pm = sitio('cabeza'); hay = ~np.isnan(pm[..., 0]); x, y, z, *_ = np.nan_to_num(pm, nan=-9).transpose(2, 0, 1); C = abre('cabeza'); p = np.stack([x, y, z], -1)
M, sat, tono = rasgos(C); piel = hay & (M > 0.5) & (sat > 0.3); PIEL = np.median(C[piel & (y > 0.13) & (z > 0.05)], 0); print('piel de la cara', PIEL)
def tapa(malo, bueno, k=24):
    if malo.any(): _, j = cKDTree(p[bueno][::4]).query(p[malo], k=k); C[malo] = np.median(C[bueno][::4][j], 1)
raya = hay & (np.abs(x) > 0.004) & (np.abs(x) < 0.021) & (y > 0.196) & (y < 0.2235) & (z > 0.095) & (M < 0.5); tapa(raya, piel & (y > 0.18) & (y < 0.24) & (z > 0.09)); print('rayas de la nariz', raya.sum())
cuello = hay & (y < 0.115) & (z < 0.04) & (M < gaussian_filter(M, 12) * 0.86); tapa(cuello, piel & (y < 0.12) & (z < 0.04) & ~cuello, 24); print('cuello', cuello.sum())
# Pelo y barba, castaños: el brillo pintado los volvía canosos
caja = lambda *l: np.prod([suave(q0 - f, q0 + f, q) * (1 - suave(q1 - f, q1 + f, q)) for q, q0, q1, f in l], 0)
carne = suave(0.34, 0.50, gaussian_filter(M, 1.5)) * suave(0.24, 0.36, gaussian_filter(sat, 1.5)); cara = caja((np.abs(x), -1, 0.060, 0.006), (y, 0.176, 0.288, 0.008), (z, 0.058, 1, 0.006)); ojos = caja((np.abs(np.abs(x) - 0.035), -1, 0.018, 0.004), (y, 0.215, 0.238, 0.004), (z, 0.05, 1, 0.01)); boca = caja((np.abs(x), -1, 0.027, 0.004), (y, 0.140, 0.157, 0.003), (z, 0.08, 1, 0.005))
garganta = (1 - suave(0.104, 0.116, y)) * (1 - suave(0.034, 0.046, z)); garganta = np.maximum(garganta, 1 - suave(0.060, 0.072, y)); carne = np.maximum(carne, garganta); pelo = np.where(hay, (1 - carne) * (1 - np.maximum(np.maximum(ojos, boca), cara * suave(0.36, 0.46, M))), 0)[..., None]
L = (C @ np.array([0.35, 0.5, 0.15]))[..., None]; C = C * (1 - pelo) + np.clip(0.055 + 0.62 * L, 0, 0.36) * np.array([1.18, 0.86, 0.64]) * pelo
# La carne, más clara y menos anaranjada, con la misma meta para la cara y las manos
META = np.array([0.82, 0.645, 0.535]); k = (carne * (1 - 0.8 * ojos) * hay)[..., None]; C = C * (1 - k) + META * np.clip(C / PIEL, 0.05, 1.5) ** 0.62 * k; C = np.where((C > 0.86) & (k > 0.5), 0.86 + (C - 0.86) * 0.4, C)
blanco = (ojos * hay * suave(0.30, 0.55, M) * (1 - suave(0.30, 0.45, sat)))[..., None]; C = C * (1 - blanco) + np.clip(C * 1.45 + 0.05, 0, 0.88) * blanco; g = garganta[..., None] * hay[..., None]; C = C * (1 - g) + META * (0.90 + 0.10 * suave(0.03, 0.10, y))[..., None] * (0.9 + 0.1 * np.clip(C @ LUZ0 / 0.6, 0, 1.3))[..., None] * g; guarda_lamina(C, hay, 'tripo-nazareno-cara')
# ---------- cuerpo ----------
pm = sitio('cuerpo'); hay = ~np.isnan(pm[..., 0]); x, y, z, nx, ny, nz = np.nan_to_num(pm, nan=-9).transpose(2, 0, 1); C = abre('cuerpo'); p = np.stack([x, y, z], -1); LUZ = np.array([0.35, 0.5, 0.15])
def clases(): M, sat, tono = rasgos(C); return M, sat, hay & (C[..., 2] > C[..., 1] * 1.08) & (sat > 0.25) & (tono < 0.12), hay & (tono > 0.42) & (sat > 0.3) & (M > 0.36)
# Mano derecha: lo que sobresale del pecho es piel; lo que queda detrás, ropa. El generador pintó los dedos corridos
q = hay & (x > -0.2) & (x < 0.2) & (y > 1.08) & (y < 1.4) & (nz > 0.2); fondo = {}
for a, b, c in zip(np.floor(x[q] / 0.02).astype(int), np.floor(y[q] / 0.02).astype(int), z[q]): fondo.setdefault((a, b), []).append(c)
base = {k: np.percentile(v, 4) for k, v in fondo.items() if len(v) > 8}; T = cKDTree(np.array(list(base))); B = np.array(list(base.values()))
zona = hay & (x > -0.075) & (x < 0.16) & (y > 1.12) & (y < 1.40); _, j = T.query(np.stack([x[zona], y[zona]], -1) / 0.02 - 0.5, k=5); alto = np.full((N, N), -9.0); alto[zona] = z[zona] - np.minimum.reduce(B[j], 1)
M, sat, mor, oro = clases(); carne = hay & ~mor & ~oro & (M > 0.45) & (sat > 0.15) & (sat < 0.6); mano = zona & (z > 0.15) & (alto > 0.04); izq = hay & (x > 0.3) & (z > 0.2) & (y > 1.13); tapa(mano & ~carne, carne & mano & (z > 0.2), 9); dedos = izq & ~carne & (z > 0.255); tapa(dedos, carne & izq, 9); carne |= dedos
pecho = hay & (nz > 0.15) & (z < 0.17) & (y > 1.10) & (y < 1.43) & ~mano; bueno = pecho & (x < -0.018) & (x > -0.16) & (mor | oro); malo = pecho & (x > -0.018) & (x < 0.108) & (y < 1.352); d, j = cKDTree(np.stack([x[bueno], y[bueno]], -1)).query(np.stack([-0.036 - x[malo], y[malo]], -1)); c = C[bueno][j]; c[d > 0.007] = np.median(C[mor], 0); C[malo] = c; print('mano', (mano & ~carne).sum(), 'pecho', malo.sum(), (d > 0.007).mean())
manos = mano | (izq & carne); med = np.median(C[manos], 0); C[manos] = META * 0.95 * (C[manos] / med) ** 0.9
# Espalda: el generador la emborrona. Lisa por arriba, y abajo la cenefa del delantero, en espejo
M, sat, mor, oro = clases(); atras = hay & (nz < 0.12) & (y < 0.95) & ~manos; liso = np.median(C[mor], 0); G = np.radians(52); delante = hay & (nz > -0.2) & (y < 0.36) & (z > 0) & (np.abs(np.arctan2(x, z)) < G + 0.05)
arbol = cKDTree(np.stack([np.arctan2(x[delante], z[delante]) * 0.36, y[delante]], -1)); baja = atras & (y < 0.318); v = (np.arctan2(-x[baja], -z[baja]) + G) % (2 * G) - G; _, j = arbol.query(np.stack([v * 0.36, y[baja]], -1)); C[baja] = C[delante][j]; galon = atras & (y > 0.318) & (y < 0.33); C[galon] = np.median(C[oro], 0)
lomo = hay & ~manos & (nz < 0.1) & (z < 0.0) & (((y >= 0.33) & (y < 0.98)) | ((y > 1.1) & (y < 1.47) & (np.abs(x + 0.03) < 0.17))) & ~(((y > 1.44) & oro)); C[lomo] = liso * (0.8 + 0.5 * np.clip(C[lomo] @ LUZ, 0, 0.6))[:, None]; print('cenefa', baja.sum(), 'lomo', lomo.sum())
# Terciopelo más vivo y oro más claro, como se ven con las luces del trono
M, sat, mor, oro = clases(); L = C @ LUZ; k = gaussian_filter((hay & ~oro & ~manos & (mor | (M < 0.3))).astype(np.float32), 0.8)[..., None]; r = np.clip(L / np.median(L[mor]), 0.45, 1.9)[..., None] ** 0.8; C = C * (1 - k) + np.array([0.232, 0.05, 0.37]) * r * k
k = gaussian_filter((oro & ~manos).astype(np.float32), 0.7)[..., None]; r = np.clip(L / np.median(L[oro]), 0.4, 1.6)[..., None] ** 1.15; C = C * (1 - k) + np.array([0.86, 0.66, 0.30]) * r * k; guarda_lamina(C, hay, 'tripo-nazareno')
# ---------- encaje ----------
SITIO, GIRO, ALZA, LADEA = np.array([-0.031, 1.450, -0.012]), -0.74, -0.23, 0.06   # la cabeza mira a su derecha y arriba
def escribe(c, i, P, Q, U, I):
    os.makedirs(os.path.join(D, c), exist_ok=True); usados, inv = np.unique(I, return_inverse=True)
    for n, a, t in (('pos', P[usados], '<f4'), ('nor', Q[usados], '<f4'), ('uv', U[usados], '<f4'), ('idx', inv.reshape(-1), '<u4')): a.astype(t).tofile(os.path.join(D, c, f'{n}{i}.bin'))
    print(c, i, len(I), 'triángulos', P[usados].min(0).round(3), P[usados].max(0).round(3))
def gira(V, a, b, c):
    ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c), np.sin(c); X, Y, Z = V.T; X, Y = X * cc - Y * sc, X * sc + Y * cc; Y, Z = Y * cb - Z * sb, Y * sb + Z * cb; return np.column_stack([X * ca + Z * sa, Y, -X * sa + Z * ca])
for i in range(4):
    P, Q, U, I = lee('cabeza', 'pos', i, '<f4', 3).copy(), lee('cabeza', 'nor', i, '<f4', 3), lee('cabeza', 'uv', i, '<f4', 2), lee('cabeza', 'idx', i, '<u4', 3)
    h = (1 - suave(0.055, 0.115, P[:, 1])) * (1 - suave(0.032, 0.046, P[:, 2]) * (P[:, 1] > 0.062)); P[:, 0] *= 1 - 0.13 * h; P[:, 2] = -0.045 + (P[:, 2] + 0.045) * (1 - 0.13 * h); P[:, 1] -= 0.018 * h
    w = suave(0.045, 0.150, P[:, 1] + 2.2 * np.maximum(P[:, 2] - 0.042, 0) * (P[:, 1] > 0.062)); o = np.array([0, 0.115, -0.03]); escribe('cabeza-puesta', i, gira(P - o, GIRO * w, ALZA * w, LADEA * w) + o + SITIO, gira(Q, GIRO * w, ALZA * w, LADEA * w), U, I)
    P, Q, U, I = lee('cuerpo', 'pos', i, '<f4', 3).copy(), lee('cuerpo', 'nor', i, '<f4', 3), lee('cuerpo', 'uv', i, '<f4', 2), lee('cuerpo', 'idx', i, '<u4', 3); m = P[I].mean(1)
    r = np.hypot((m[:, 0] + 0.031) / 0.084, (m[:, 2] + 0.035) / 0.077); I = I[~((m[:, 1] > 1.535) | ((m[:, 1] > 1.40) & (r < 1)) | ((m[:, 1] > 1.428) & (m[:, 2] > 0.052)) | ((m[:, 1] > 1.452) & (m[:, 2] > 0.030)))]
    # Las dos manos se apoyan en el madero, una por dentro y otra por fuera, sin meterse en él
    P[:, 0] += 0.030 * suave(-0.10, 0.03, P[:, 0]) * suave(0.17, 0.21, P[:, 2]) * (P[:, 0] < 0.2) * suave(1.12, 1.17, P[:, 1]) * (P[:, 1] < 1.38) - 0.071 * suave(0.27, 0.34, P[:, 0]) * suave(0.02, 0.20, P[:, 2]) * suave(0.96, 1.08, P[:, 1]); 
    # Cordón de oro por todo el borde del escote: tapa el corte
    e = np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1)
    if i == 0:
        _, sol = np.unique(np.round(P, 5), axis=0, return_inverse=True); sol = sol.reshape(-1); e = np.sort(sol[e], 1); e, n = np.unique(e, axis=0, return_counts=True); b = np.isin(sol, e[n == 1]) & (P[:, 1] > 1.38) & (np.hypot(P[:, 0] + 0.031, P[:, 2] + 0.035) < 0.13); q = P[b]; a = np.arctan2(q[:, 0] + 0.031, q[:, 2] + 0.035); A = np.linspace(0, 2 * np.pi, 361)[:-1]; o = np.argsort(a)
        borde = [gaussian_filter(np.interp(A, a[o], v[o], period=2 * np.pi), 9, mode='wrap') for v in (np.hypot(q[:, 0] + 0.031, q[:, 2] + 0.035), q[:, 1])]; print('escote', b.sum(), borde[0].min().round(3), borde[0].max().round(3), borde[1].min().round(3), borde[1].max().round(3)); liso2 = gaussian_filter(C, (5, 5, 0)); v = np.unravel_index(np.where(hay, np.abs(liso2 - np.array([0.86, 0.66, 0.30])).sum(-1), 9).argmin(), hay.shape); print('oro', liso2[v]); ORO_UV = np.array([(v[1] + 0.5) / N, (v[0] + 0.5) / N]); v = np.unravel_index(np.where(hay, np.abs(liso2 - np.array([0.232, 0.05, 0.37])).sum(-1), 9).argmin(), hay.shape); ROPA_UV = np.array([(v[1] + 0.5) / N, (v[0] + 0.5) / N])
    n, lados = [420, 220, 90, 28][i], [10, 8, 5, 4][i]; t = np.linspace(0, 2 * np.pi, n + 1); w = np.linspace(0, 2 * np.pi, lados + 1); g, h = [np.interp(t, A, v, period=2 * np.pi) for v in borde]; nuca = 1 - suave(-0.75, 0.0, np.cos(t)); g = g + 0.016 * nuca; h = h + 0.002 * nuca; ra = 0.0052 * (1 + (0.16 * np.abs(np.sin(w[:, None] + 40 * t)) if i < 2 else 0)); rr = g + ra * np.cos(w[:, None]); G = np.stack([-0.031 + rr * np.sin(t), h + 0.001 + ra * np.sin(w[:, None]) , -0.035 + rr * np.cos(t)], -1)
    M2 = np.stack([np.cos(w[:, None]) * np.sin(t), np.repeat(np.sin(w[:, None]), n + 1, 1), np.cos(w[:, None]) * np.cos(t)], -1); j = np.arange(G.shape[0] * G.shape[1]).reshape(G.shape[:2]) + len(P); J = np.concatenate([np.stack([j[:-1, :-1], j[1:, :-1], j[:-1, 1:]], -1).reshape(-1, 3), np.stack([j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 3)])
    # Lo que sobresale por encima del cordón se quita, y una tira de tela por debajo cierra las mellas del borde
    m = P[I].mean(1); am, rm = np.arctan2(m[:, 0] + 0.031, m[:, 2] + 0.035), np.hypot(m[:, 0] + 0.031, m[:, 2] + 0.035); I = I[~((rm < np.interp(am, A, borde[0], period=2 * np.pi) + 0.014) & (m[:, 1] > np.interp(am, A, borde[1], period=2 * np.pi) + 0.003))]
    f = np.linspace(0, 1, 4)[:, None]; K = np.stack([-0.031 + (g + 0.036 * f * nuca) * np.sin(t), h - (0.012 + 0.022 * nuca) * f ** 1.3, -0.035 + (g + 0.036 * f * nuca) * np.cos(t)], -1); KN = np.stack([0.5 * np.sin(t) + 0 * f, 0.86 + 0 * f + 0 * t, 0.5 * np.cos(t) + 0 * f], -1); kj = np.arange(4 * (n + 1)).reshape(4, n + 1) + len(P); KJ = np.concatenate([np.stack([kj[:-1, :-1], kj[1:, :-1], kj[:-1, 1:]], -1).reshape(-1, 3), np.stack([kj[1:, :-1], kj[1:, 1:], kj[:-1, 1:]], -1).reshape(-1, 3)])
    P, Q, U, I = np.vstack([P, K.reshape(-1, 3)]), np.vstack([Q, KN.reshape(-1, 3)]), np.vstack([U, np.tile(ROPA_UV, (kj.size, 1))]), np.vstack([I, KJ]); c = np.cross(P[KJ[:, 1]] - P[KJ[:, 0]], P[KJ[:, 2]] - P[KJ[:, 0]]); I[-len(KJ):] = I[-len(KJ):][:, ::-1] if (c * Q[KJ[:, 0]]).sum() < 0 else I[-len(KJ):]; j += kj.size; J += kj.size
    P, Q, U, I = np.vstack([P, G.reshape(-1, 3)]), np.vstack([Q, M2.reshape(-1, 3)]), np.vstack([U, np.tile(ORO_UV, (j.size, 1))]), np.vstack([I, J]); c = np.cross(P[J[:, 1]] - P[J[:, 0]], P[J[:, 2]] - P[J[:, 0]]); 
    if (c * Q[J[:, 0]]).sum() < 0: I[-len(J):] = I[-len(J):][:, ::-1]
    escribe('cuerpo-puesto', i, P, Q, U, I)
