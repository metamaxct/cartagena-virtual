# Lo que comparten los retoques de las tallas generadas con Tripo: textura por su sitio en la talla, giros por articulaciones y guardado.
import os
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt, gaussian_filter
N = 2048; RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'dioramas'); LUZ = np.array([0.35, 0.5, 0.15]); PIEL = np.array([0.82, 0.645, 0.535]); ORO = np.array([0.86, 0.66, 0.30])
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def nivel(d, i): return [np.fromfile(os.path.join(d, f'{n}{i}.bin'), t).reshape(-1, k).copy() for n, t, k in (('pos', '<f4', 3), ('nor', '<f4', 3), ('uv', '<f4', 2), ('idx', '<u4', 3))]
def sitio(d):
    # A cada punto de la textura, su lugar y su normal en la talla
    f = os.path.join(d, 'sitio.npy')
    if os.path.exists(f): return np.load(f)
    P, Q, U, I = nivel(d, 0); A = np.hstack([P, Q]); uv = U * N - 0.5; pm = np.full((N, N, 6), np.nan, np.float32)
    for t in I:
        a, b, c = uv[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); q = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(q) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(max(0, x0), min(N, x1 + 1)), np.arange(max(0, y0), min(N, y1 + 1))); v = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / q; w = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / q; m = (v >= -0.25) & (w >= -0.25) & (v + w <= 1.25)
        if m.any(): pm[Y[m], X[m]] = (1 - v[m] - w[m])[:, None] * A[t[0]] + v[m][:, None] * A[t[1]] + w[m][:, None] * A[t[2]]
    np.save(f, pm); return pm
class Lamina:
    # La textura de una pieza con su sitio: C color, hay dónde hay talla, p lugar, n normal
    def __init__(s, d):
        pm = sitio(d); s.hay = ~np.isnan(pm[..., 0]); pm = np.nan_to_num(pm, nan=-9); s.p, s.n = pm[..., :3], pm[..., 3:]; s.x, s.y, s.z = s.p.transpose(2, 0, 1); s.nx, s.ny, s.nz = s.n.transpose(2, 0, 1); f = os.path.join(d, 'color.png'); s.C = np.asarray(Image.open(f).convert('RGB').resize((N, N), Image.LANCZOS)).astype(np.float32) / 255 if os.path.exists(f) else np.full((N, N, 3), 0.7, np.float32)
    def rasgos(s): M, m = s.C.max(-1), s.C.min(-1); return M, (M - m) / np.maximum(M, 0.01), (s.C[..., 1] - s.C[..., 2]) / np.maximum(M - m, 0.02)   # claro, saturación y tono (0 rojo, 1 amarillo)
    def tapa(s, malo, bueno, k=16, paso=4, peso=(1, 1, 1)):
        # Lo malo toma el color de lo bueno más cercano en la talla
        if malo.any() and bueno.any(): w = np.array(peso); B = s.p[bueno][::paso] * w; _, j = cKDTree(B).query(s.p[malo] * w, k=k); s.C[malo] = np.median(s.C[bueno][::paso][j], 1)
        return int(malo.sum())
    def copia(s, malo, bueno, mueve, paso=1):
        # Copia el dibujo de otra zona: mueve(p) dice de qué lugar
        B = s.p[bueno][::paso]; _, j = cKDTree(B).query(mueve(s.p[malo])); s.C[malo] = s.C[bueno][::paso][j]
    def tinte(s, k, color, ref=None, a=0.8, lo=0.45, hi=1.9):
        # Lleva una tela a un color conservando su luz y su dibujo
        L = s.C @ LUZ; k = np.asarray(k, np.float32); r = np.clip(L / (ref or np.median(L[k > 0.5])), lo, hi)[..., None] ** a; s.C = s.C * (1 - k[..., None]) + np.array(color) * r * k[..., None]
    def brillo_de_carne(s, k):
        # Los brillos pintados en blanco sobre la piel vuelven a ser piel clara: el brillo de verdad lo pone la luz
        l = np.minimum(s.C @ LUZ, 0.70)[..., None]; w = np.asarray(k)[..., None] * suave(0.50, 0.62, s.C @ LUZ)[..., None]; s.C = s.C * (1 - w) + (0.25 * np.minimum(s.C, 0.9) + 0.75 * PIEL * np.array([1.02, 1.03, 1.04]) * l / (PIEL @ LUZ)) * w
    def guarda(s, sale, n):
        j = distance_transform_edt(~s.hay, return_distances=False, return_indices=True); s.C = s.C[j[0], j[1]]; im = Image.fromarray((np.clip(s.C, 0, 1) * 255).astype(np.uint8)); im.save(os.path.join(sale, n + '.png')); im.save(os.path.join(RAIZ, n + '.webp'), quality=88, method=6); im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(RAIZ, n + '-ligera.webp'), quality=84, method=6)
def difuso(m, r=0.8): return gaussian_filter(np.asarray(m, np.float32), r)
def gira(V, giro, alza, ladea):
    # giro sobre y, alza sobre x y ladea sobre z; pueden ser uno por punto
    ca, sa, cb, sb, cc, sc = np.cos(giro), np.sin(giro), np.cos(alza), np.sin(alza), np.cos(ladea), np.sin(ladea); X, Y, Z = V.T; X, Y = X * cc - Y * sc, X * sc + Y * cc; Y, Z = Y * cb - Z * sb, Y * sb + Z * cb; return np.column_stack([X * ca + Z * sa, Y, -X * sa + Z * ca])
def eje(V, e, a):
    # Giro de ángulo a (uno por punto) alrededor del eje e
    e = np.asarray(e, float) / np.linalg.norm(e); a = np.broadcast_to(a, len(V))[:, None]; return V * np.cos(a) + np.cross(e, V) * np.sin(a) + e * (V @ e)[:, None] * (1 - np.cos(a))
def dobla(P, Q, w, centro, e, a):
    # Dobla por una articulación: w, cuánto le toca a cada punto
    c = np.asarray(centro, float); return eje(P - c, e, a * w) + c, eje(Q, e, a * w)
def escribe(d, i, P, Q, U, I):
    os.makedirs(d, exist_ok=True); usados, inv = np.unique(I, return_inverse=True)
    for n, a, t in (('pos', P[usados], '<f4'), ('nor', Q[usados], '<f4'), ('uv', U[usados], '<f4'), ('idx', inv.reshape(-1), '<u4')): a.astype(t).tofile(os.path.join(d, f'{n}{i}.bin'))
    print(os.path.basename(d), i, len(I), 'triángulos', P[usados].min(0).round(3), P[usados].max(0).round(3))
def color_en(L, U): j = np.clip((U * N - 0.5).round().astype(int), 0, N - 1); return L.C[j[:, 1], j[:, 0]]
def punto_de_color(L, c):
    # Un punto de la textura con ese color, para las piezas añadidas
    s = gaussian_filter(L.C, (5, 5, 0)); v = np.unravel_index(np.where(L.hay, np.abs(s - np.asarray(c)).sum(-1), 9).argmin(), L.hay.shape); return np.array([(v[1] + 0.5) / N, (v[0] + 0.5) / N])
def anade(P, Q, U, I, X, uv):
    # Añade una tela en rejilla X[filas, columnas, 3] del color que hay en uv
    a, b = np.gradient(X, axis=0), np.gradient(X, axis=1); n = np.cross(a, b); n /= np.maximum(np.linalg.norm(n, axis=-1), 1e-9)[..., None]; j = np.arange(X.shape[0] * X.shape[1]).reshape(X.shape[:2]) + len(P)
    J = np.concatenate([np.stack([j[:-1, :-1], j[1:, :-1], j[:-1, 1:]], -1).reshape(-1, 3), np.stack([j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 3)]); return np.vstack([P, X.reshape(-1, 3)]), np.vstack([Q, n.reshape(-1, 3)]), np.vstack([U, np.tile(uv, (j.size, 1))]), np.vstack([I, J])
def puntos(P, Q, I, n=400000, semilla=3):
    # Puntos sueltos repartidos por la superficie, con su normal
    a = np.random.default_rng(semilla); T = P[I]; s = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1); j = a.choice(len(I), n, p=s / s.sum()); u = a.random((n, 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); w = np.column_stack([1 - u.sum(1), u])[..., None]; q = (Q[I[j]] * w).sum(1); return (P[I[j]] * w).sum(1), q / np.maximum(np.linalg.norm(q, axis=1), 1e-9)[:, None]
class Suelo:
    # Superficie sobre la que se asienta otra pieza: hunde lleva bajo ella lo que asoma, y se suaviza donde ya no hay superficie (el hueco del cuello)
    def __init__(s, P, Q, I, n=300000): s.B, s.N = puntos(P, Q, I, n); s.K = cKDTree(s.B)
    def mide(s, P): d, j = s.K.query(P, k=12); w = 1 / np.maximum(d, 1e-4) ** 2; w /= w.sum(1, keepdims=True); b = (s.B[j] * w[..., None]).sum(1); n = (s.N[j] * w[..., None]).sum(1); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]; h = ((P - b) * n).sum(1); return h, np.linalg.norm(P - b - n * h[:, None], axis=1), n
    def hunde(s, P, k=1, fondo=0.004, a=0.004, b=0.03): h, t, n = s.mide(P); return P - n * (np.maximum(0, h + fondo) * (1 - suave(a, b, t)) * k)[:, None]
    def posa(s, P, k=1, alto=0.002, hondo=0.05): h, t, n = s.mide(P); return P + n * (np.maximum(0, alto - h) * (h > -hondo) * (1 - suave(0.004, 0.02, t)) * k)[:, None]
def vota(L, v, donde, k=40, paso=3):
    # Media de un valor entre los puntos más cercanos de la talla (no de la lámina): quita motas al separar materias. donde: qué puntos votan
    D = np.zeros((N, N), bool); D[::paso, ::paso] = True; q = donde & D; T = cKDTree(L.p[q]); w = v[q]; r = np.zeros((N, N), np.float32); H = np.zeros((N, N), bool); H[::2, ::2] = True; H &= L.hay; _, j = T.query(L.p[H], k=k, workers=-1); r[H] = w[j].mean(1); s = L.hay & ~H
    i = distance_transform_edt(~H, return_distances=False, return_indices=True); r[s] = r[i[0][s], i[1][s]]; return r
