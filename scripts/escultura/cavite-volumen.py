# El monumento a los Héroes de Cavite, del escaneo a volúmenes: lee la malla de «HÉROES DE CAVITE» (@lopzles, Sketchfab, CC BY 4.0),
# la pone en metros (15 de alto, frente a +z) y guarda la distancia con signo de cada grupo para cavite-grupos.mjs.
#   python scripts/escultura/cavite-volumen.py   (necesita raw/cavite3d/malla-m.npz, con V en metros y F)
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, label
d = np.load('raw/cavite3d/malla-m.npz'); V, F = d['V'], d['F']; P = V[F]; n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); A = np.linalg.norm(n, axis=1); ok = A > 1e-9; P, n = P[ok], n[ok] / A[ok][:, None]
B = [(1 / 3, 1 / 3), (.05, .05), (.9, .05), (.05, .9), (.47, .47), (.06, .47), (.47, .06)]; Q = np.concatenate([P[:, 0] * (1 - a - b) + P[:, 1] * a + P[:, 2] * b for a, b in B]); N = np.tile(n, (len(B), 1))
C = 0.02
for nombre, lo, hi in (('heroes', (-2.05, 3.6, .7), (2.05, 6.2, 3.35)), ('patria', (-1.3, 3.2, -3.1), (1.3, 6.2, -1.1)), ('gloria', (.6, 6.85, -1.0), (1.35, 9.05, .9))):
    lo, hi = np.array(lo), np.array(hi); m = ((Q > lo - .3) & (Q < hi + .3)).all(1); T = cKDTree(Q[m]); q, k = Q[m], N[m]; s = np.ceil((hi - lo) / C).astype(int) + 1
    g = np.stack(np.meshgrid(*[lo[i] + np.arange(s[i]) * C for i in range(3)], indexing='ij'), -1).reshape(-1, 3); D, I = T.query(g, k=6, workers=-1); v = g[:, None] - q[I]; w = 1 / (D + 1e-3) ** 2
    f = ((v * k[I]).sum(2) * w).sum(1) / w.sum(1)
    # Lejos de la piel el signo lo decide la mayoría de cada hueco conectado, no el punto más próximo
    L, m2 = label((D[:, 0] > .032).reshape(s)); L = L.reshape(-1); voto = np.bincount(L, np.sign(f), m2 + 1); f = np.where(L > 0, np.where(voto[L] >= 0, 1, -1) * D[:, 0], f)
    f = gaussian_filter(np.clip(f, -.2, .2).reshape(s), .75)
    np.concatenate([lo, [C], s]).astype('<f4').tofile(f'raw/cavite3d/{nombre}.vol'); f.transpose(2, 1, 0).astype('<f4').tofile(open(f'raw/cavite3d/{nombre}.vol', 'ab')); print(nombre, s, f.min(), f.max())
