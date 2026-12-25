# El Resucitado: le pone la cabeza generada aparte, cierra el cuello, deja el manto de oro viejo sobre el hombro derecho y limpia la textura.
#   python scripts/escultura/tripo-resucitado.py .talla/tripo-resucitado      (después de tripo-blender.py con cuerpo y cabeza)
import sys, os
import numpy as np
from scipy.spatial import cKDTree
from tripo_comun import *
D = sys.argv[1]; pieza = lambda c: os.path.join(D, c)
K, SITIO, EJE, GIRO, ALZA, LADEA = 0.90, np.array([-0.008, 1.508, -0.058]), np.array([0, 0.09, -0.03]), -0.10, 0.07, 0.04   # como CABEZA_RESUCITADO en resucitado-imagen-datos.js
CARNE = PIEL * np.array([1.0, 1.0, 1.0])
def piel_de(L, k, med): k = k[..., None]; L.C = L.C * (1 - k) + CARNE * np.clip(L.C / med, 0.05, 1.3) ** 0.75 * k
def coloca(P, Q): w = suave(0.055, 0.155, P[:, 1]); return gira(P - EJE, GIRO * w, ALZA * w, LADEA * w) * K + EJE * K + SITIO, gira(Q, GIRO * w, ALZA * w, LADEA * w)
# ---------- cabeza ----------
L = Lamina(pieza('cabeza')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos(); ojos = (np.abs(np.abs(x) - 0.040) + 2 * np.abs(y - 0.265) < 0.032) & (z > 0.05); faz = hay & (np.abs(x) < 0.066) & (y > 0.205) & (y < 0.345) & (z > 0.05) & ~ojos; piel = hay & (M > 0.5) & (sat > 0.28)
busto = hay & (y < 0.125) & (z > -0.10) & ((np.abs(x) < 0.055) | (y < 0.050) | ((M > 0.42) & (sat > 0.22))); feo = busto & ((M < 0.46) | (sat < 0.24) | (M < difuso(M, 8) * 0.86)); print('busto', L.tapa(feo, busto & ~feo & (M > 0.55), 20)); M, sat, tono = L.rasgos()
carne = np.maximum(difuso(busto, 1.5), difuso(hay & (suave(0.38, 0.5, difuso(M, 1.5)) * suave(0.24, 0.32, difuso(sat, 1.5)) > 0.5), 1.5)) * (1 - suave(0.25, 0.75, difuso(ojos, 5))); med = np.median(L.C[piel & faz], 0); print('piel', med); piel_de(L, carne, med); frente = hay & (np.abs(x) < 0.066) & (y > 0.30) & (y < 0.372) & (z > 0.055) & (M > 0.5); L.brillo_de_carne(np.maximum(np.maximum(carne, difuso(faz, 2)), difuso(frente, 4))); k = (busto * np.maximum(1 - suave(0.055, 0.085, y), 0.8 * (np.abs(x) < 0.066) * (z < 0.072) * (1 - suave(0.115, 0.122, y))))[..., None]; L.C += (CARNE * (0.985 - 0.09 * suave(0.07, 0.115, y))[..., None] - L.C) * k
boca = (np.abs(x) < 0.028) & (np.abs(y - 0.183) < 0.018) & (z > 0.07); pelo = difuso(hay & ~faz & ~ojos & ~boca & (carne < 0.4) & ((M < 0.42) | (sat < 0.2)) & ~((np.abs(x) < 0.066) & (y > 0.30) & (y < 0.372) & (z > 0.055)), 2)[..., None]; g = (L.C @ LUZ)[..., None]; L.C = L.C * (1 - pelo) + np.clip(0.03 + 0.55 * g, 0, 0.30) * np.array([1.2, 0.86, 0.66]) * pelo; osc = hay & (L.C.max(-1) < 0.42) & (y < 0.125) & (z > -0.08); solo = osc & (difuso(osc, 7) < 0.45 * np.maximum(difuso(hay, 7), 0.05)); print('motas', L.tapa(solo, hay & (y < 0.125) & (L.C.max(-1) > 0.55), 16)); L.guarda(D, 'tripo-resucitado-cara')
L0 = Lamina(pieza('cabeza')); L0.C = np.repeat(np.clip(difuso(hay & (carne > 0.5), 3) * 1.6 - 0.3, 0, 1)[..., None], 3, -1)
# ---------- cuerpo ----------
L = Lamina(pieza('cuerpo')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos(); pelo0 = hay & (y > 1.525) & (np.abs(x) < 0.17) & (M < 0.36) & ~((x > 0.10) & (y < 1.565))
gris = hay & ((L.C[..., 2] > L.C[..., 0] * 0.80) | (sat < 0.20)); pies = hay & (((x > np.where(z > 0.09, -0.024, -0.053)) & (x < np.where(z > 0.045, 0.083, 0.048)) & (z > -0.078) & (z < 0.22) & (y > 0.196) & (y < 0.30)) | ((x > -0.27) & (x < -0.140) & (z > -0.072) & (z < 0.142) & (y > 0.204) & (y < 0.27)))
pies |= hay & (y > 0.27) & (y < 0.42) & (np.hypot(x - 0.001 - 0.12 * np.maximum(0, y - 0.33), z + 0.008) < 0.054)
nube = hay & ~pies & ((y < 0.203) | ((y < 0.26) & (z > -0.055)) | ((y < 0.30) & (z > -0.055) & (x > 0.05)) | ((y < 0.29) & (x > 0.095) & (z > -0.21) & (z < 0)) | ((y < 0.245) & (x < -0.20) & (z > -0.20) & (z < -0.05)))
# Lo que es carne por su sitio: brazos, hombro izquierdo y pies; lo demás lo dice el color, votado entre vecinos
alto = np.interp(x, [-0.137, -0.08, -0.008, 0.157, 0.21], [1.56, 1.516, 1.348, 1.19, 1.15]); frente = np.interp(x, [-0.12, -0.092, 0.028, 0.177, 0.22], [1.57, 1.528, 1.31, 1.226, 1.20]); banda = np.interp(x, [-0.164, -0.1, -0.06, 0.028], [1.42, 1.355, 1.31, 1.25])   # bordes del manto: por la espalda y, por el pecho, arriba y abajo
carne0 = pies | hay & ((x < -0.195) & (y > 1.42) & (z > -0.105) | (x < -0.29) | (x > 0.205) & (y > 0.80) | (x > -0.10) & (y > np.where(z < -0.06, alto, frente) + 0.010) & (y < 1.60)); manto0 = hay & ((x < -0.12) & (z < -0.135) & (y < 1.60) & (y > 0.30) | (z < -0.09) & (x > -0.28) & (x < -0.10) & (y > 1.45) | (x > -0.186) & (x < -0.10) & (y > 1.53) & (y < 1.62) | (z < -0.09) & (np.abs(x) < 0.17) & (y < alto - 0.012) & (y > 0.27) | (z > 0) & (x > -0.16) & (x < 0.028) & (y < frente - 0.010) & (y > banda + 0.012) | (y < 1.10) & (y > np.where(z < -0.10, 0.203, 0.25)) & (x > -0.29) & (x < 0.19)) & ~carne0
mancha = hay * suave(1.455, 1.495, y) * suave(0.03, 0.06, x)
v = vota(L, ((tono - 0.50) * 2 + (sat - 0.48) * 3).astype(np.float32), hay & ~gris & ~pelo0 & ~nube); tela = difuso(np.where(carne0, 0, np.where(manto0, 1, v > 0)), 1.2) * hay * ~nube; piel = hay & ~nube & (tela < 0.5)
bien = piel & ~gris & (M > 0.52) & (sat > 0.22) & (sat < 0.56) & (tono < 0.60); print('piel', L.tapa(piel & ~bien & ~pelo0 & ~((sat > 0.5) & (tono < 0.35) & (y > 1.35) & (y < 1.46) & (z > 0.05)), bien, 24)); oro = (tela > 0.5) & ~gris & (sat > 0.45) & (tono > 0.42); print('oro', L.tapa((tela > 0.5) & ~oro, oro, 12))
med = np.median(L.C[bien & (y > 1.0)], 0); print('piel', med); piel_de(L, difuso(piel, 1.2) * (1 - tela), med); L.brillo_de_carne(piel * 0.8); cuello = hay * suave(1.49, 1.52, y) * (np.abs(x) < 0.12) * (1 - tela) * ~carne0 * ~pelo0; cuello = np.maximum(cuello, hay * suave(1.49, 1.52, y) * suave(-0.10, -0.08, x) * (1 - suave(0.10, 0.13, np.abs(x))) * (1 - tela)); L.C += (CARNE * 0.985 - L.C) * np.maximum(mancha, cuello)[..., None]
g = L.C @ LUZ; bajo = difuso(g * tela, 14) / np.maximum(difuso(tela, 14), 1e-3); g = np.clip(g / np.clip(bajo, 0.05, 0.9), 0.45, 1.35) ** 0.8 * np.clip(bajo / 0.42, 0.45, 1.3) ** 0.25; k = tela[..., None]; L.C = L.C * (1 - k) + ORO * np.array([0.86, 0.85, 0.94]) * g[..., None] * k
g = L.C @ LUZ; bajo = difuso(g * nube, 14) / np.maximum(difuso(nube, 14), 1e-3); g = (0.70 * np.clip(g / np.clip(bajo, 0.05, 1), 0.6, 1.3) ** 0.6)[..., None]; k = difuso(nube, 1.0)[..., None]; L.C = L.C * (1 - k) + g * np.array([1.0, 0.99, 0.965]) * k
# Las sombras pintadas del manto en el hombro parecían agujeros, y en la piel del escote quedaban motas del pelo viejo
l = L.C @ LUZ; k = difuso((tela > 0.5) & (y > 1.36) & (x < 0.02) & (z > -0.12), 2); ref = np.median(l[k > 0.5]); L.C *= (1 + k * (np.maximum(l, ref * (0.80 + 0.12 * np.clip(l / ref, 0, 1))) / np.maximum(l, 0.02) - 1))[..., None]
l = L.C.max(-1); esc = hay & ((tela < 0.5) | (x > 0.055)) & (y > 1.44) & (y < 1.60) & (np.abs(x) < 0.19) & (z > -0.13); mota = esc & (difuso((l < 0.80 * np.median(l[esc])) * 1.0, 2) > 0.15); print('motas', L.tapa(mota, esc & ~mota, 24))
L.guarda(D, 'tripo-resucitado')
# ---------- encaje ----------
oro1 = tela > 0.5; claro = gaussian_filter(Lamina(pieza('cuerpo')).C.max(-1), 1.0)
def radio(m): return np.hypot((m[:, 0] + 0.005) / 0.086, (m[:, 2] + 0.055) / 0.088)
def en(U, M): j = np.clip((U * N - 0.5).round().astype(int), 0, N - 1); return M[j[:, 1], j[:, 0]]
def tensa(P, Q, I, c, r):
    # El rizo hueco que dejó el mechón en el manto se vuelve tela tirante: cada punto, en la media de sus vecinos, con el borde fijo
    from scipy.sparse import coo_matrix, diags, identity
    from scipy.sparse.linalg import spsolve
    _, u, w = np.unique(P.round(5), axis=0, return_index=True, return_inverse=True); w = w.ravel(); V = P[u].copy(); T = w[I]; e = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; n = len(V); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)).tocsr(); orilla = np.unique(np.array((A - A.T).nonzero())); A = ((A + A.T) > 0).astype(float)
    libre = (np.linalg.norm(V - c, axis=1) < r) & (np.asarray(A.sum(1)).ravel() > 0); libre[orilla] = False; k = np.where(libre)[0]; f = np.where(~libre)[0]; print('tensa', len(k)); G = diags(np.asarray(A.sum(1)).ravel()) - A; G = G.tocsr()
    for j in range(3): V[k, j] = spsolve(G[k][:, k] + 1e-9 * identity(len(k)), -(G[k][:, f] @ V[f, j]))
    t = V[T]; nt = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); NV = np.zeros_like(V)
    for j in range(3): np.add.at(NV, T[:, j], nt)
    NV /= np.linalg.norm(NV, axis=1, keepdims=True) + 1e-12; m = libre[w]; P = V[w]; Q = Q.copy(); Q[m] = NV[w][m]; return P, Q
for i in range(4):
    # Del cuerpo se van la cabeza, la melena y el arranque del cuello; el manto se queda entero
    P, Q, U, I = nivel(pieza('cuerpo'), i); m = P[I].mean(1); oro = (en(U, oro1)[I].sum(1) > 1) & ((m[:, 0] < -0.088) | (m[:, 1] < 1.53)); neg = en(U, pelo0)[I].sum(1) > 0
    junta = (m[:, 0] > 0.06) & (m[:, 0] < 0.16) & (m[:, 1] < 1.560) & (m[:, 2] > -0.08)   # aquí el hombro sube hasta el busto: sin esto quedaba una rendija
    I = I[junta | ~((neg | ((m[:, 1] > 1.545) & (radio(m) < 1)) | ((m[:, 1] > 1.572) & (m[:, 0] > 0.045) & (m[:, 0] < 0.15))) & ~oro | (m[:, 1] > 1.552) & (np.abs(m[:, 0]) < 0.084) & (m[:, 2] > -0.14) | (m[:, 1] > 1.545) & (m[:, 0] > 0.05) & (m[:, 0] < 0.16) & (en(U, claro)[I].min(1) < 0.42) | (m[:, 1] > 1.612) & (np.abs(m[:, 0] - 0.02) < 0.188) | (m[:, 1] > 1.63) & (np.abs(m[:, 0] - 0.02) < 0.20))]
    if i == 0: S = Suelo(P, Q, I); m = P[I].mean(1); o = en(U, oro1)[I].sum(1) > 1; KO = cKDTree(m[o]); KC = cKDTree(m[~o])
    a = (P[:, 0] < -0.05) & (P[:, 0] > -0.15) & (P[:, 2] > -0.10); P[a, 1] = np.minimum(P[a, 1], np.interp(P[a, 0], [-0.15, -0.115, -0.06], [1.612, 1.572, 1.548]))   # el mechón viejo se aplana: queda la tela
    P, Q = tensa(P, Q, I, np.array([-0.082, 1.572, 0.035]), 0.066)
    escribe(pieza('cuerpo-puesto'), i, P, Q, U, I)
    # El busto monta un poco sobre la carne junto al hueco, para taparle el borde, y más afuera se mete debajo; bajo el manto va siempre por dentro
    P, Q, U, I = nivel(pieza('cabeza'), i); esp = np.maximum(color_en(L0, U)[:, 0], (P[:, 1] < 0.055) * 1.0); y0, P0 = P[:, 1].copy(), P.copy(); P, Q = coloca(P, Q); k = esp * (1 - suave(0.080, 0.102, y0)); h, t, n = S.mide(P); bajo_manto = suave(-0.012, 0.004, KC.query(P)[0] - KO.query(P)[0]); r = radio(P)
    if i == 0: print('el busto asoma', np.percentile(h[(k > 0.9) & (t < 0.004)], [5, 25, 50, 75, 95]).round(3))
    meta = 0.0024 - 0.0084 * np.maximum(np.maximum(suave(1.20, 1.34, r), bajo_manto), 1 - suave(0.028, 0.050, y0)); w = (1 - suave(0.006, 0.045, t)); w = np.where(h > meta, w, w * (h > -0.045) * (1 - bajo_manto)); mueve = n * ((meta - h) * w)[:, None]
    # El pelo acompaña a la carne que tiene al lado, para que nada se estire
    lado = suave(0.055, 0.085, np.abs(P0[:, 0])); carne = (esp > 0.6) & (y0 < 0.105 + 0.025 * lado); d, j = cKDTree(P[carne]).query(P, k=24); q = 1 / (d + 0.004) ** 2; q /= q.sum(1, keepdims=True); mueve = (mueve[carne][j] * q[..., None]).sum(1) * (np.where(esp > 0.6, 1 - suave(0.055 + 0.035 * lado, 0.105 + 0.022 * lado, y0), 1 - suave(0.0, 0.05, d[:, 0])) * (1 - suave(0.10, 0.15, y0)))[:, None]; P = P + mueve * (1 - (1 - lado) * suave(0.062, 0.074, P0[:, 2]) * suave(0.075, 0.090, y0))[:, None]
    m = P[I].mean(1); I = I[~((radio(m) > 1.62) & (k[I].mean(1) > 0.5))]; m = P[I].mean(1); I = I[~((esp[I].mean(1) < 0.5) & (m[:, 0] > 0.04) & (m[:, 0] < 0.16) & (m[:, 1] < 1.575) & (m[:, 2] > -0.088))]; escribe(pieza('cabeza-puesta'), i, P, Q, U, I)
