# El trono de Ramos: Jesús sobre la burra, con la cabeza generada aparte en su sitio, y los hebreos con la lámina limpia.
#   python scripts/escultura/tripo-ramos.py .talla/tripo-ramos      (después de tripo-blender.py con jesus, cara, hebreo y hebrea)
import sys, os
from tripo_zonas import *
D = sys.argv[1]; pieza = lambda c: os.path.join(D, c)
def limpia(L, donde):
    # Lo que la lámina no vio quedó gris azulado: toma el color de al lado
    C = L.C; M = C.max(-1); h = donde & L.hay & (M > .28); gris = h & (difuso(h & (C[..., 2] > C[..., 0] * .92), 2) > .22); bueno = L.hay & donde & ~gris & (C[..., 2] < C[..., 0] * .84) & (M > .34); print('gris', L.tapa(gris, bueno, 12)); k = difuso(gris, 1.2)[..., None]; L.C = L.C * (1 - k) + gaussian_filter(L.C, (3, 3, 0)) * k; return L
def brillo(L, donde):
    m = np.median(L.C[donde], 0); g = (L.C @ LUZ)[..., None]; l = m @ LUZ; a = suave(1.02, 1.2, g / l) * difuso(donde, 1)[..., None]; L.C = L.C * (1 - a) + m * (1.02 + .10 * np.tanh((g / l - 1.02) / .3)) * a
# ---------- Jesús ----------
P, Q, U, I = nivel(pieza('jesus'), 0); A = nivel(pieza('cara'), 0)
k, R, t = lleva(marca(A[0], A[1], A[3], (0, 0, 0, .2, 0, .42), [(202, 178), (277, 177), (240, 262), (240, 325)], 480), marca(P, Q, I, (-90, 0, -.05, 1.82, 0, .45), [(258, 143), (337, 146), (298, 226), (285, 300)], 480), [1, 1, 1, .6]); en = lambda X: (X - t) @ R / k; ojos = k * np.array([[-.031, .254, .115], [.031, .254, .115]]) @ R.T + t; print('cabeza', round(k, 3), R.round(2).tolist(), 'ojos', ojos.round(3).tolist(), 'coronilla', (k * np.array([0, .355, 0]) @ R.T + t).round(3))
L = Lamina(pieza('jesus')); limpia(L, (L.y > 1.0) & (np.abs(L.x - .1) < .45) & ((L.y > 1.25) | (L.C[..., 0] > L.C[..., 1] * 1.02))); 
# La burra: los costados que la lámina no vio quedaron azulados
M, sat, _ = L.rasgos(); burra = L.hay & (sat < .3) & ((L.y < .55) | (L.x < -.35) | (L.x > .42)); sano = burra & (L.C[..., 0] > L.C[..., 2] * 1.04) & (M > .2) & (M < .5); med = np.median(L.C[sano], 0); print('burra', med.round(2)); g = (L.C @ LUZ)[..., None]; tapa = difuso(burra & (L.C[..., 2] > L.C[..., 0] * .985) & (M > .3), 2.5)[..., None]; L.C = L.C * (1 - tapa) + med * np.clip((g / (med @ LUZ)) ** .35, .7, 1.12) * tapa; L.guarda(D, 'tripo-ramos-jesus')
C = Lamina(pieza('cara')); M = C.C.max(-1); piel = C.hay & (M > .45); brillo(C, piel); C.guarda(D, 'tripo-ramos-jesuscara'); Mp = difuso(C.hay & (C.C.max(-1) < .36), 6) > .5
lee = lambda U, M: M[tuple(np.clip((U * N - .5).round().astype(int), 0, N - 1).T[::-1])]
def mete(S, X, w, fondo, tope=.05, ancho=.04): h, g, n = S.mide(X); return X - n * (np.maximum(0, h + fondo) * (h < tope) * (g < ancho) * w)[:, None]
for i in range(4):
    # La cabeza antigua encoge dentro de la nueva, y así no queda hueco en la nuca
    P, Q, U, I = nivel(pieza('jesus'), i); b = en(P); f = np.maximum.reduce([.080 - b[:, 1], np.abs(b[:, 0]) - .17, np.abs(b[:, 2]) - .19]); e = suave(-.012, .035, -f)[:, None]; b0 = np.array([0, .23, -.01]); P = P * (1 - e) + (k * (b0 + (b - b0) * np.c_[np.full(len(b), .6), np.where(b[:, 2] > .03, .3, .8), np.where(b[:, 2] > -.01, .15, .66)]) @ R.T + t) * e; escribe(pieza('jesus-puesto'), i, P, Q, U, I)
    if i == 0: S = Suelo(P, Q, I)
    P, Q, U, I = nivel(pieza('cara'), i); y = P[:, 1]; h = lee(U, Mp); f = y - .062 - .55 * np.maximum(0, np.hypot(P[:, 0], P[:, 2] + .01) - .058); mata = h[I].all(1) & (y[I].min(1) > .05); f = np.minimum(f, np.where(y < .12, .066 - np.hypot(P[:, 0], P[:, 2] + .01), 1)); P2, I2 = corta(P, I[~mata], f); I = np.r_[I[mata], I2 + len(P)]; P, Q, U, h = np.r_[P, P2], np.r_[Q, Q], np.r_[U, U], np.r_[h, h]; w = (1 - suave(.07, .10, P[:, 1])) * ~h; X = mete(S, k * P @ R.T + t, w, .006); escribe(pieza('cara-puesta'), i, X, Q @ R.T, U, I)
# ---------- hebreos ----------
L = Lamina(pieza('hebreo')); limpia(L, L.hay); L.guarda(D, 'tripo-ramos-hebreo')
L = Lamina(pieza('hebrea')); limpia(L, L.hay & ~((np.abs(L.y - .912) < .016) & (np.abs(L.x) < .03) & (L.nz > .2))); M, sat, tono = L.rasgos(); rojo = L.hay & (sat > .42) & (tono < .28) & (L.nz < .25) & ((L.y > .985) | (L.y > .88) & (L.z < .0) & (np.abs(L.x) < .16) | (L.y > .60) & (L.z < -.10) & (np.abs(L.x) < .10)); print('rojo', L.tapa(difuso(rojo, 2) > .3, L.hay & (L.y > .62) & (L.z < .08) & (M < .30) & (sat < .4), 12)); L.guarda(D, 'tripo-ramos-hebrea')
