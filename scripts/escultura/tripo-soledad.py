# La Soledad del Consuelo: cara, pelo y cuello salen del busto generado aparte, metidos en la capucha del cuerpo; limpia manos, pies y paño y quita a la peña el corte de bloque.
#   python scripts/escultura/tripo-soledad.py .talla/tripo-soledad      (después de tripo-blender.py con cuerpo y cabeza)
import sys, os
import numpy as np
from tripo_comun import *
D = sys.argv[1]; pieza = lambda c: os.path.join(D, c)
K, SITIO, EJE, GIRO, ALZA, LADEA = 1.04, np.array([0.020, 1.115, -0.160]), np.array([0, 0.175, 0.0]), -0.32, 0.12, 0.14   # como CABEZA_SOLEDAD en socorro-imagen-datos.js
VERDE, ROJO, LINO, PENA = [0.060, 0.120, 0.082], [0.36, 0.042, 0.038], [0.62, 0.55, 0.45], np.array([0.40, 0.245, 0.160])
verdea = lambda L: L.C[..., 1] > L.C[..., 0] * 0.96
# ---------- cabeza ----------
L = Lamina(pieza('cabeza')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos(); manto = hay & (vota(L, np.where(verdea(L), 1.0, -1.0) * np.where((M < 0.12), 0.2, 1), hay, 24) > 0); capa = difuso(manto, 1)
ojos = (np.abs(np.abs(x) - 0.034) + 2 * np.abs(y - 0.352) < 0.032) & (z > 0.06); cara = hay & ~manto & (y > 0.10) & (np.abs(x) < 0.085) & (z > 0.02); piel = cara & (M > 0.55) & (sat > 0.18) & (sat < 0.52) & (tono > 0.25) & ~ojos; med = np.median(L.C[piel & (y > 0.24)], 0); print('piel', med)
verdin = cara & verdea(L) & (y > 0.24) & ~ojos; L.tapa(verdin, piel, 16); k = (difuso(cara & (suave(0.40, 0.55, difuso(M, 1.5)) > 0.5) & ~ojos, 1.5) * (1 - difuso(ojos, 4)) * suave(0.10, 0.12, y))[..., None]; L.C = L.C * (1 - k) + PIEL * np.array([1.0, 1.0, 1.0]) * np.clip(L.C / med, 0.05, 1.2) ** 0.85 * k; L.brillo_de_carne(np.maximum(k[..., 0], difuso(cara & (np.abs(x) < 0.06) & (y > 0.24) & (y < 0.42) & ~ojos, 3))); L.tinte(capa, VERDE, a=0.7, lo=0.5, hi=1.8); L.guarda(D, 'tripo-soledad-cara'); LC, mantoC = L, manto
# ---------- cuerpo ----------
L = Lamina(pieza('cuerpo')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos(); C0 = L.C.copy()
rojea = (sat > 0.52) & (tono < 0.24) & (M > 0.12); encarna = (M > 0.45) & (sat > 0.20) & (sat < 0.56) & (tono > 0.24)
def region(caja, si, no, k=40): return caja & (vota(L, si * 1.0 - no * 1.0, caja & (si | no), k) > 0)
suelo = 0.194 + 0.035 * x - 0.05 * (z - 0.2)
mano1 = region(hay & (x < -0.30) & (y > 0.68) & (y < 0.875) & (z > 0.02), encarna | ~rojea, rojea, 110)
mano2 = hay & (z > 0.185) & (x > np.interp(z, [0.21, 0.23, 0.25, 0.27, 0.29, 0.31, 0.33], [0.155, 0.140, 0.133, 0.125, 0.118, 0.090, 0.070])) & (x < np.where(z < 0.225, 0.236, 0.26)) & (y > np.interp(z, [0.19, 0.21, 0.23, 0.25, 0.27, 0.29, 0.32], [0.868, 0.861, 0.855, 0.836, 0.827, 0.823, 0.815])) & (y < 0.96); mano2 = region(mano2, encarna | ~rojea, rojea, 110)
pie1 = region(hay & (x > -0.19) & (x < -0.06) & (y > suelo - 0.004) & (y < 0.262) & (z > 0.22), ~rojea, rojea, 110); pie2 = region(hay & (x > 0.075) & (x < 0.205) & (y > suelo - 0.004) & (y < 0.252) & (z > 0.19), encarna | (M < 0.32), rojea & (M > 0.36), 90)
carnes = mano1 | mano2 | pie1 | pie2; bien = carnes & encarna & (M > 0.55); mal = carnes & ~(encarna & (M > 0.42)); print('manos y pies', carnes.sum(), L.tapa(mal, bien, 40)); w = difuso(carnes, 5)[..., None]; suaves = np.stack([difuso(L.C[..., c] * carnes, 5) for c in range(3)], -1) / np.maximum(w, 1e-3); q = (np.clip(difuso(mal, 4) * 2.2, 0, 1) * carnes)[..., None]; L.C = L.C * (1 - q) + suaves * q; med = np.median(L.C[bien], 0); b = difuso(carnes, 0.8)[..., None]; L.C = L.C * (1 - b) + PIEL * np.array([1.0, 0.985, 0.97]) * np.clip(L.C / med, 0.35, 1.2) ** 0.7 * b
pena = hay & ~carnes & ((y < suelo) | (y < 0.60) & ((z < -0.235) | region(hay & (y < 0.60) & (np.abs(x) > 0.24) & (z < 0.05), (tono > 0.24) & (sat > 0.25) & (M > 0.15), (verdea(L) | rojea), 40)))
panol = hay & ~mano2 & (x > -0.10) & (x < 0.30) & (y > 0.46) & (y < 0.892) & (z > 0.06); beis = (M > 0.42) & (sat < 0.48) & (tono > 0.40) & ~verdea(L); seguro = panol & (x > -0.025) & (x < 0.14) & (z > 0.15) & (y > 0.79); pano = (region(panol, beis, (rojea & (M > 0.2)) | verdea(L), 40) | seguro) & ~mano2; print('paño', pano.sum(), L.tapa(pano & ~beis, pano & beis, 24))
manga = region(hay & ~mano1 & (x < -0.15) & (y > 0.76) & (y < 1.16) & ~((x > -0.24) & (y < 0.90)), rojea, verdea(L), 90); L.tapa(manga & ~rojea, manga & rojea, 24)
resto = hay & ~carnes & ~pena & ~pano; roja = resto & (vota(L, np.where(rojea | ((tono < 0.3) & (sat > 0.3)), 1.0, -1.0), resto, 120) > 0) & (y < 1.36) | manga; pecho = hay & (x > -0.17) & (x < 0.045) & (y > 1.0) & (y < 1.36) & (z > -0.13); cabeza = hay & (y > 1.20) & (z > -0.22) & ((encarna | ((tono > 0.2) & (sat > 0.3) & ~verdea(L)))) & (np.abs(x + 0.01) < 0.14); malo = pecho & ~cabeza & ~rojea; L.tapa(malo, pecho & rojea & ~cabeza, 24); roja |= pecho & ~cabeza; v = np.interp(y, [1.185, 1.22, 1.29, 1.34], [0.0, 0.016, 0.045, 0.075]); fueraV = pecho & (y < 1.31) & (np.abs(x - 0.012) > v) & (x > -0.055); fueraV |= hay & (x >= 0.045) & (x < 0.085) & (y > 1.0) & (y < 1.30) & (z > -0.13) & ~verdea(L) & (np.abs(x - 0.012) > v); L.tapa(fueraV & ~rojea, pecho & rojea & ~cabeza, 24); roja |= fueraV; cabeza &= ~fueraV; cuello = cabeza & (np.abs(x - 0.012) < v + 0.02) & (y < 1.345) & (M > 0.42); b = difuso(cuello, 1.5)[..., None]; L.C = L.C * (1 - b) + PIEL * np.clip(L.C / np.median(L.C[cuello], 0), 0.3, 1.15) ** 0.6 * b; ribete = hay & (y > 1.550) & (z < 0.03); L.tapa(ribete & ~verdea(L), ribete & verdea(L), 24); cabeza &= ~ribete; verde = resto & ~roja & ~cabeza
L.tinte(difuso(verde), VERDE, a=0.75, lo=0.45, hi=1.9); L.tinte(difuso(roja & ~cabeza), ROJO, a=0.65, lo=0.5, hi=1.55); L.tinte(difuso(pano), LINO, a=0.8, lo=0.5, hi=1.2)
from scipy.ndimage import gaussian_filter as gf
g = L.C @ LUZ; base = difuso(g * pena, 12) / np.maximum(difuso(pena, 12), 1e-3); veta = (0.5 + 0.5 * np.sin(x * 23 + 3 * np.sin(y * 17 + z * 9) + 2 * np.sin(z * 31))) * 0.16 + 0.10 * np.sin(x * 71 + y * 53) * np.sin(z * 67 - y * 41); g = np.clip(g / np.maximum(base, 0.05), 0.6, 1.35) ** 0.8 * (0.90 + veta); k = difuso(pena, 1)[..., None]; L.C = L.C * (1 - k) + np.clip(PENA * g[..., None], 0, 1) * k; L.guarda(D, 'tripo-soledad')
# ---------- encaje ----------
def en(U, M): j = np.clip((U * N - 0.5).round().astype(int), 0, N - 1); return M[j[:, 1], j[:, 0]]
def onda(P, f, s): return np.sin(P[:, 0] * f + s) * np.sin(P[:, 1] * f * 1.13 + 2 * s) * np.sin(P[:, 2] * f * 0.91 + 3 * s) + 0.5 * np.sin(P[:, 0] * f * 2.1 + P[:, 1] * f * 1.7 + s)
noverde = difuso(hay & (x > -0.10) & (x < 0.05) & (y > 1.30) & (y < 1.52) & (z > -0.13) | hay & (vota(L, np.where(C0[..., 1] > C0[..., 0] * 0.96, 1.0, -1.0), hay & (y > 1.2), 40) < 0), 2) > 0.5
# El generador hizo las manos más largas que la cara: se reducen, la derecha hacia la muñeca y la izquierda hacia donde toca el paño
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
MANOS = [(mano1, np.array([-0.335, 0.828, 0.110]), 0.70, None), (mano2, np.array([0.125, 0.835, 0.270]), 0.64, np.array([0.205, 0.895, 0.180]))]   # la última, dónde empieza a afinarse el brazo
def pesos():
    # Cuánto es mano cada punto: distancia andando por la superficie hasta el borde de la carne, sin motas ni agujeros
    P, Q, U, I = nivel(pieza('cuerpo'), 0); _, u, inv = np.unique(P.round(5), axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); V = P[u]; J = inv[I]; E = np.unique(np.sort(np.vstack([J[:, :2], J[:, 1:], J[:, [0, 2]]]), axis=1), axis=0); E = E[E[:, 0] != E[:, 1]]; n = len(V); W = []
    def grupos(m): e = E[m[E].all(1)]; k, g = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False); q = np.bincount(g[m], minlength=k); return g == q.argmax(), m
    G = coo_matrix((np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1) + 1e-9, (E[:, 0], E[:, 1])), (n, n)).tocsr()
    for M, c, k, a in MANOS:
        m = np.bincount(inv, en(U, M), n) / np.bincount(inv, minlength=n) > 0.5; g, _ = grupos(m); m &= g; g, _ = grupos(~m); m = ~(g & ~m); b = E[m[E[:, 0]] != m[E[:, 1]]]; d = dijkstra(G, False, np.unique(b), limit=0.08, min_only=True); d = np.minimum(d, 0.08); w = suave(-0.022, 0.022, np.where(m, d, -d)); w = w if a is None else w * np.clip((V - a) @ (c - a) / np.linalg.norm(c - a) / 0.085 + 0.1, 0, 1); print('mano', m.sum(), 'borde', len(b)); W.append(w[inv])
    return cKDTree(np.hstack([P, Q * 0.02])), W
ARBOL, PESOS = pesos()
def reduce(P, Q, P0):
    j = ARBOL.query(np.hstack([P0, Q * 0.02]))[1]
    for (_, c, k, _), w in zip(MANOS, PESOS): P = P + (c - P) * ((1 - k) * w[j])[:, None]
    return P
for i in range(4):
    P, Q, U, I = nivel(pieza('cuerpo'), i); P = reduce(P, Q, P).astype(np.float32)
    if i == 0: S = Suelo(P, Q, I)
    m = P[I].mean(1); fuera = (m[:, 1] > 1.305) & (m[:, 1] < 1.562) & (en(U, noverde)[I].sum(1) > 1) & (m[:, 2] > -0.22); I = I[~fuera]
    # La peña: el bloque de atrás se redondea y se rompe en lajas
    r = en(U, difuso(pena, 2)) > 0.5; d, _ = cKDTree(P[~r]).query(P); w = np.where(r, suave(0.004, 0.09, d), 0) * suave(-0.02, 0.05, P[:, 1]); t = suave(-0.12, -0.40, P[:, 2]); e = np.clip(np.abs(P[:, 0]) / 0.45, 0, 1); P0 = P.copy(); P[:, 0] *= 1 - 0.20 * t * w * (0.5 + 0.5 * suave(0.1, 0.55, P[:, 1])); P[:, 2] += w * t * (0.13 * e ** 2.2 + 0.05 * suave(0.2, 0.58, P[:, 1])); P[:, 1] -= w * 0.10 * suave(0.45, 0.58, P0[:, 1]) * suave(0.24, 0.44, np.abs(P0[:, 0])); P += Q * (w * suave(-0.05, -0.25, P0[:, 2]) * (0.018 * onda(P0, 13, 1) + 0.008 * onda(P0, 31, 2)))[:, None]
    T = P[I]; f = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); Q2 = np.zeros_like(P, dtype=np.float64); [np.add.at(Q2, I[:, c], f) for c in range(3)]; Q2 /= np.maximum(np.linalg.norm(Q2, axis=1), 1e-12)[:, None]; Q = np.where((w > 0.02)[:, None], Q2, Q); escribe(pieza('cuerpo-puesto'), i, P, Q, U, I)
    P, Q, U, I = nivel(pieza('cabeza'), i); x0, y0 = P[:, 0].copy(), P[:, 1].copy(); g = en(U, mantoC); P = gira(P - EJE, GIRO, ALZA, LADEA) * K + EJE * K + SITIO; Q = gira(Q, GIRO, ALZA, LADEA); h, t, n = S.mide(P); rojaC = en(U, LC.hay & (LC.y < 0.18) & (LC.C[..., 0] > 3 * LC.C[..., 1]))
    if i == 0: print('cara sobre la otra', np.percentile(h[(~g) & (y0 > 0.24)], [5, 25, 50, 75, 95]).round(3), 'capucha', np.percentile(h[g & (y0 > 0.24)], [5, 50, 95]).round(3))
    P -= n * (np.clip(h + 0.003, 0, 0.05) * suave(0.405, 0.432, y0) * ~g)[:, None]
    I = I[~((h[I].max(1) > 0.018) & (y0[I].max(1) > 0.395) & ~(g[I].sum(1) > 1))]
    I = I[(y0[I].min(1) > 0.150) & (rojaC[I].sum(1) < 2) & ~((g[I].sum(1) > 1) & (h[I].max(1) > -0.002)) & ~((h[I].max(1) > 0.001) & (np.abs(x0[I]).max(1) > 0.074) & (y0[I].min(1) > 0.21)) & ~((g[I].sum(1) > 0) & (y0[I].min(1) < 0.24)) & (np.abs(x0[I]).max(1) < 0.115) & ~((x0[I].min(1) < -0.098) & (y0[I].min(1) < 0.23)) & ~((x0[I].max(1) > 0.07) & (y0[I].min(1) < 0.20))]; k = 1 - suave(0.160, 0.205, y0); P -= n * ((h - 0.0015) * k * (np.abs(h) < 0.06))[:, None]; escribe(pieza('cabeza-puesta'), i, P, Q, U, I)
