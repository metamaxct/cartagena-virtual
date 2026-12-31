# Reparte una talla de Tripo en zonas (carne, manto, túnica, pelo…) y limpia el color que se corrió de una a otra.
# El color solo es de fiar donde lo vio la lámina; desde ahí cada zona se extiende por la superficie y le cuesta cruzar los pliegues hondos.
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import cg
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from tripo_comun import *
def visto(P, Q, I, mira=(0, 0, 1), n=900):
    # Puntos que se ven desde la cámara de la lámina
    m = np.asarray(mira, float); m /= np.linalg.norm(m); u = np.cross([0, 1, 0], m); u /= np.linalg.norm(u); v = np.cross(m, u); S, _ = puntos(P, Q, I, 1500000); esc = n / np.ptp(P, 0).max(); a = lambda X: (((X @ u) * esc).astype(int) + n, ((X @ v) * esc).astype(int) + n)
    H = np.full((2 * n + 2, 2 * n + 2), -9.0); np.maximum.at(H, a(S), S @ m); i, j = a(P); return ((P @ m) > H[i, j] - 0.012) & ((Q @ m) > 0.30)
def zonas(D, clases, fija=None, mira=(0, 0, 1), dureza=9.0, fe=0.05, isla=350):
    """clases: {nombre: función(M, sat, tono, C, P) -> verosimilitud 0..1}; fija(p, n) -> {nombre: máscara} impone zonas por su sitio. Devuelve los nombres y la zona de cada vértice del nivel 0."""
    P, Q, U, I = nivel(D, 0); L = Lamina(D); C = color_en(L, U); M, m = C.max(-1), C.min(-1); sat, tono = (M - m) / np.maximum(M, 0.01), (C[:, 1] - C[:, 2]) / np.maximum(M - m, 0.02)
    _, a, w = np.unique(P.round(5), axis=0, return_index=True, return_inverse=True); w = w.ravel(); n = len(a); V, N = P[a], Q[a]; ve = np.zeros(n); np.maximum.at(ve, w, visto(P, Q, I, mira).astype(float))
    T = w[I]; e = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; e = np.unique(np.sort(e, 1), axis=0); e = e[e[:, 0] != e[:, 1]]; d = V[e[:, 1]] - V[e[:, 0]]; l = np.linalg.norm(d, axis=1) + 1e-6; hondo = np.einsum('ij,ij->i', N[e[:, 1]] - N[e[:, 0]], d) / l   # negativo en los rincones
    k = np.exp(-dureza * np.maximum(0, -hondo) * 2) / (1 + l / 0.004); W = coo_matrix((np.r_[k, k], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr(); G = diags(np.asarray(W.sum(1)).ravel()) - W
    nombres = list(clases); F = np.zeros((n, len(nombres))); cuenta = np.bincount(w, minlength=n)
    for c, q in enumerate(nombres): F[:, c] = np.bincount(w, clases[q](M, sat, tono, C, P) * 1.0, minlength=n) / cuenta
    s = F.sum(1, keepdims=True); R = np.where(s > 0.05, F / np.maximum(s, 0.05), 0); peso = fe * ve * np.minimum(1, s[:, 0]) * (R.max(1) - 0.5).clip(0) * 2
    if fija:
        for q, k2 in fija(V, N).items(): c = nombres.index(q); R[k2] = 0; R[k2, c] = 1; peso[k2] = 5
    A = G + diags(peso + 1e-7); X = np.stack([cg(A, peso * R[:, c], rtol=1e-5, maxiter=1500, M=diags(1 / A.diagonal()))[0] for c in range(len(nombres))], 1); z = X.argmax(1)
    for _ in range(2):   # las islas pequeñas pasan a la zona que las rodea
        igual = z[e[:, 0]] == z[e[:, 1]]; _, g = connected_components(coo_matrix((np.ones(igual.sum()), e[igual].T), shape=(n, n)), directed=False); chica = np.bincount(g)[g] < isla; f = np.zeros((g.max() + 1, len(nombres))); x = e[~igual]; np.add.at(f, (g[x[:, 0]], z[x[:, 1]]), 1); np.add.at(f, (g[x[:, 1]], z[x[:, 0]]), 1); z = np.where(chica & (f[g].sum(1) > 0), f[g].argmax(1), z)
    cambia = z != X.argmax(1); X[cambia] = 0; X[cambia, z[cambia]] = 1; print({q: int((z == c).sum()) for c, q in enumerate(nombres)}); return nombres, z[w], X[w]
def pinta(L, D, nombres, X, tono, vecinos=6, blando=5e-4):
    """Cada zona con su color; conserva la luz y el dibujo donde el color ya era de la zona. tono: {nombre: (color, fuerza del dibujo, cuánto se admite que se aparte, cuánto color propio conserva)}"""
    P, Q, U, I = nivel(D, 0); K = cKDTree(np.hstack([P, Q * 0.004])); h = L.hay; e, j = K.query(np.hstack([L.p[h], L.n[h] * 0.004]), k=vecinos); w = 1 / np.maximum(e, blando) ** 2; w /= w.sum(1, keepdims=True); X = X / np.maximum(X.sum(1, keepdims=True), 1e-9); Z = np.full(h.shape, -1); Z[h] = (X[j] * w[..., None]).sum(1).argmax(1); g = L.C @ LUZ; C0 = L.C.copy()
    for c, q in enumerate(nombres):
        if q not in tono: continue
        col, fuerza, lejos, propio = tono[q]; col = np.array(col); k = Z == c; d = np.abs(C0 / np.maximum(g, 0.03)[..., None] - col / (col @ LUZ)).sum(-1); suyo = k & (d < lejos) & (g > 0.02); ref = np.quantile(g[suyo], 0.6); suyo &= (g > 0.55 * ref) | (propio == 0); r = np.where(suyo, g / ref, 1); w = difuso(suyo, 6); bajo = np.clip(difuso(r * suyo, 6) / np.maximum(w, 1e-3), 0.7, 1.05); s = difuso(suyo, 1.5) * suyo
        r = np.where(w > 0.05, bajo, 0.9) * (1 - s) + r * s; r = np.clip(r, 0.35, 1.35) ** fuerza; nuevo = col * r[..., None]; v = (propio * s)[..., None]; nuevo = nuevo * (1 - v) + np.clip(C0 * (col @ LUZ) / ref, 0, 1.2 * col) * v; m = np.clip(difuso(k, 0.9) / np.maximum(difuso(h, 0.9), 1e-3), 0, 1)[..., None]; L.C = L.C * (1 - m) + nuevo * m   # el borde de cada retal no deja ver el color viejo
    return Z
def encaja(A, NA, B, NB, inicio, vueltas=60, escala=True):
    """Lleva la cara suelta A sobre la cara B del cuerpo (giro, sitio y tamaño) por aproximaciones. inicio: (k, R, t). Devuelve k, R, t y el error medio."""
    k, R, t = inicio; K = cKDTree(B)
    for v in range(vueltas):
        X = k * A @ R.T + t; d, j = K.query(X); m = (np.einsum('ij,ij->i', NA @ R.T, NB[j]) > 0.5) & (d < max(0.012, np.quantile(d, 0.75) * (1 - v / vueltas * 0.4))); a, b = A[m], B[j[m]]; ca, cb = a.mean(0), b.mean(0); H = (a - ca).T @ (b - cb); u, s, vt = np.linalg.svd(H); D = np.diag([1, 1, np.sign(np.linalg.det(vt.T @ u.T))])
        R = vt.T @ D @ u.T; k = (s * np.diag(D)).sum() / ((a - ca) ** 2).sum() if escala else k; t = cb - k * R @ ca
    return k, R, t, float(np.median(d[m]))
def giros(giro, alza, ladea): return np.stack([gira(np.eye(3)[i:i + 1], giro, alza, ladea)[0] for i in range(3)], 1)
def marca(P, Q, I, vista, pix, lado=840):
    """Puntos de la talla que caen en unos píxeles de una vista recta (acimut, elevación, centro, ancho)."""
    az, el, cx, cy, cz, esc = vista; a, e = np.radians(az), np.radians(el); m = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); u = np.array([np.cos(a), 0, -np.sin(a)]); v = np.cross(m, u); S, _ = puntos(P, Q, I, 1500000); c = np.array([cx, cy, cz]); X, Y, Z = (S - c) @ u, (S - c) @ v, S @ m; r = []
    for i, j in pix: d = np.hypot(X - (i / lado - 0.5) * esc, Y + (j / lado - 0.5) * esc); k = np.where(d < esc * 0.006)[0]; len(k) and r.append(S[k[Z[k].argmax()]])
    return np.array(r)
def lleva(A, B, w=None):
    """Giro, tamaño y sitio que llevan los puntos A a los B."""
    w = np.ones(len(A)) if w is None else np.array(w, float); w /= w.sum(); a, b = w @ A, w @ B; H = ((A - a) * w[:, None]).T @ (B - b); u, s, vt = np.linalg.svd(H); D = np.diag([1, 1, np.sign(np.linalg.det(vt.T @ u.T))]); R = vt.T @ D @ u.T; k = (s * np.diag(D)).sum() / (w @ ((A - a) ** 2).sum(1)); return k, R, b - k * R @ a
def corta(P, I, f):
    """Quita los triángulos con f < 0 y lleva el borde justo a f = 0, para que no quede en dientes. Devuelve los puntos movidos y las caras que quedan."""
    d = f < 0; t = d[I]; n = t.sum(1); I = I[n < 3]; t = t[n < 3]; P = P.copy(); A = np.zeros(P.shape); c = np.zeros(len(P))
    for a, b in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)): k = t[:, a] & ~t[:, b]; i, j = I[k, a], I[k, b]; u = (f[i] / (f[i] - f[j]))[:, None]; np.add.at(A, i, P[i] + (P[j] - P[i]) * u); np.add.at(c, i, 1)
    m = c > 0; P[m] = A[m] / c[m][:, None]; return P, I
