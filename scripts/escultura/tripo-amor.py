# La Virgen del Amor Hermoso: del busto generado aparte toma cara, pelo y gola; conserva su velo y su manto, y la cola cae por el borde de la peana.
#   python scripts/escultura/tripo-amor.py .talla/tripo-amor      (después de tripo-blender.py con cuerpo y cabeza)
import sys, os
import numpy as np
from tripo_comun import *
D = sys.argv[1]; pieza = lambda c: os.path.join(D, c)
FONDO = 0.27   # lo que se adelanta el modelo: la peana queda en el eje
K, SITIO, EJE, GIRO, ALZA, LADEA = 0.86, np.array([0.0, 1.236, 0.420 - FONDO]), np.array([0, 0.22, 0.02]), -0.06, 0.13, 0.05   # como CABEZA_AMOR en resucitado-imagen-datos.js
AZUL, ROJO = [0.055, 0.108, 0.285], [0.46, 0.05, 0.09]
def blanco(L, k, sube=1.06): g = (L.C @ LUZ)[..., None]; k = k[..., None]; L.C = L.C * (1 - k) + np.clip((0.12 + 0.88 * g) * np.array([1.04, 1.01, 0.95]) * sube, 0, 0.94) * k
# ---------- cabeza ----------
L = Lamina(pieza('cabeza')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos(); velo = hay & (M > 0.45) & (sat < 0.24) & ((z < 0.098) & (np.abs(x) > 0.075) | (z < 0.02) | (y > 0.405) & ~((np.abs(x) < 0.05) & (y < 0.452) & (z > 0.10)))
ojos = (np.abs(np.abs(x) - 0.040) + 2 * np.abs(y - 0.345) < 0.034) & (z > 0.06); cara = hay & ~velo & (y > 0.115) & (np.abs(x) < 0.10) & (z > 0.0); gris = cara & ((sat < 0.20) & (M > 0.35)) & (y < 0.42) & ~ojos & ~((np.abs(x) < 0.02) & (np.abs(y - 0.252) < 0.01))
piel = cara & (M > 0.55) & (sat > 0.24) & ~gris; print('gris', L.tapa(gris, piel, 24)); M, sat, tono = L.rasgos(); carne = difuso(cara & (suave(0.42, 0.55, difuso(M, 1.5)) * suave(0.20, 0.30, difuso(sat, 1.5)) > 0.5), 1.5) * (1 - suave(0.25, 0.75, difuso(ojos, 5))); med = np.median(L.C[piel & (y > 0.25)], 0); print('piel', med)
k = (carne * suave(0.108, 0.120, y))[..., None]; L.C = L.C * (1 - k) + PIEL * np.array([1.05, 1.06, 1.08]) * np.clip(L.C / med, 0.05, 1.18) ** 0.8 * k; L.brillo_de_carne(np.maximum(k[..., 0], difuso(cara & (np.abs(x) < 0.07) & (y > 0.22) & (y < 0.42) & ~ojos, 3)))
gola = hay & (y < 0.115) & (np.abs(x) < 0.125) & ~velo & (tono > 0.4) & (M > 0.4); L.tinte(0.6 * difuso(gola, 1), ORO * np.array([1.0, 1.02, 1.1]), hi=1.35); pelo = difuso(hay & ~velo & ~cara & ~gola & (M < 0.42), 1)[..., None]; g = (L.C @ LUZ)[..., None]; L.C = L.C * (1 - pelo) + np.clip(g, 0, 0.26) * np.array([1.16, 0.96, 0.84]) * pelo; L.guarda(D, 'tripo-amor-cara')
# ---------- cuerpo ----------
L = Lamina(pieza('cuerpo')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos()
caja = hay & (np.abs(x) < 0.088) & (y > 1.09) & (y < 1.335) & (z > 0.535); carnal = (sat > 0.22) & (tono < 0.60) & (M > 0.35); otra = ((sat < 0.20) & (M > 0.62)) | ((tono > 0.64) & (sat > 0.25)); manos = caja & (vota(L, carnal * 1.0 - otra * 1.0, caja & (carnal | otra), 30) > 0); piel = manos & (M > 0.5) & (sat > 0.25) & (sat < 0.6) & (tono > 0.2) & (tono < 0.7); print('manos', L.tapa(manos & ~piel, piel, 24)); med = np.median(L.C[manos], 0); L.C[manos] = PIEL * np.array([1.02, 1.0, 0.99]) * np.clip(L.C[manos] / med, 0.4, 1.25) ** 0.7
aV = np.interp(y, [1.06, 1.2, 1.35, 1.5, 1.7], [0.27, 0.225, 0.155, 0.095, 0.0]); velo = hay & (y > 1.055) & ((z < 0.40) | (np.abs(x) > aV)) & ~manos & ((np.abs(x) > aV) | (z < 0.33) | (y > 1.60)); azulV = velo & (L.C[..., 2] > L.C[..., 0] * 1.12) & (M < 0.62) & ((y > 1.55) | (z < 0.30)); borde = hay & (y > 1.36) & (np.abs(x) < 0.21) & (M < 0.45) & ~manos & ((np.abs(x) > 0.085) | (y > 1.60) | (z < 0.40)); velo |= borde; azulV |= borde; azulV |= hay & (y > 1.60) & (L.C[..., 2] > L.C[..., 0] * 1.12) & (M < 0.6); buenoV = velo & (M > 0.55) & (sat < 0.2); print('velo', L.copia(azulV, buenoV & (y > 1.2) & (y < 1.5), lambda p: p * [1, 0.45, 1] + [0, 0.70, 0]))
M, sat, tono = L.rasgos(); encaje = velo & (sat < 0.25) & (M > 0.35); sucio = hay & ~manos & ~velo & (M < 0.56) & ((sat < 0.35) | (L.C[..., 2] > L.C[..., 0])) & (np.abs(x) < 0.24) & (y > 0.98) & (y < 1.40) & (z > 0.45); L.tapa(sucio, hay & ~manos & ~velo & (M > 0.6) & (y > 0.98) & (y < 1.40) & (z > 0.40), 12); bajo_gola = hay & (np.abs(x) < 0.115) & (y > 1.27) & (y < 1.43) & (z < 0.475) & ~velo & ~manos; L.C[bajo_gola] = [0.86, 0.84, 0.80]; M, sat, tono = L.rasgos(); cola = hay & ((y < 0.055) & ((z < 0.10) | (np.abs(x) > 0.34)) | (z < 0.0)); mantoI = hay & ~encaje & ~manos & ((y > 1.0) & (L.C[..., 2] > L.C[..., 0]) & (M < 0.6) | (np.abs(x) > np.interp(y, [0, 0.3, 0.7, 1.0, 1.1], [0.255, 0.225, 0.19, 0.20, 0.26]))); espalda = hay & ~encaje & (z < 0.34) & (y < 1.09)
oro = hay & ~encaje & ~manos & (tono > 0.48) & (sat > 0.26) & (M > 0.30); roja = hay & (z > 0.42) & (x > 0.05) & (x < 0.24) & (y > 0.38) & (y < 1.02) & (tono < 0.35) & (sat > 0.5) & (M > 0.2); manto = (mantoI | espalda | cola) & ~oro & ~((M > 0.62) & (sat < 0.2) & ~cola & ~espalda); tela = hay & ~manto & ~oro & ~encaje & ~manos & ~roja & (M > 0.35)
g = L.C @ LUZ; s = difuso(np.where(hay, g, 0), 3) / np.maximum(difuso(hay, 3), 0.05); liso = manto & (cola | espalda); L.C[liso] = np.array(AZUL) * (0.88 + 0.7 * np.clip(s[liso], 0, 0.3))[:, None]; L.tinte(difuso(manto & ~liso), AZUL, a=0.6, lo=0.7, hi=1.7); L.tinte(difuso(roja), ROJO, a=0.6, lo=0.7, hi=1.6); L.tinte(0.8 * difuso(oro, 0.7), ORO, hi=1.25); blanco(L, difuso(tela), 1.12); g = L.C @ LUZ; m = difuso(g * encaje, 10) / np.maximum(difuso(encaje, 10), 1e-3); g = np.clip(0.83 + 1.0 * (g - m), 0.45, 0.95)[..., None]; k = difuso(encaje)[..., None]; L.C = L.C * (1 - k) + g * np.array([1.0, 0.985, 0.94]) * k; L.guarda(D, 'tripo-amor')
L.velo = velo; M0 = gaussian_filter(Lamina(pieza('cuerpo')).C.max(-1), 0.8)
# ---------- encaje ----------
def en(U, M): j = np.clip((U * N - 0.5).round().astype(int), 0, N - 1); return M[j[:, 1], j[:, 0]]
VC = Lamina(pieza('cabeza')); M, sat, tono = VC.rasgos(); veloC = VC.hay & (M > 0.45) & (sat < 0.24) & ((VC.z < 0.105) & (np.abs(VC.x) > 0.065) | (VC.z < 0.02) | (VC.y > 0.405) & ~((np.abs(VC.x) < 0.05) & (VC.y < 0.452) & (VC.z > 0.10)))
R0 = 0.405   # borde de la peana, en metros de la imagen
def ciñe(P):
    # Dentro de la corona, velo y pelo se recogen
    w = suave(1.585, 1.64, P[:, 1]); r = np.hypot(P[:, 0], P[:, 2] - 0.165); q = 1 - w * (1 - np.minimum(1, 0.084 / np.maximum(r, 1e-6))); P[:, 0] *= q; P[:, 2] = 0.165 + (P[:, 2] - 0.165) * q; return P
def cae(P):
    # Los costados se recogen y lo que sobresale de la peana cuelga por el borde
    P = P.copy(); P[:, 2] -= FONDO; b = 1 - suave(0.25, 0.95, P[:, 1]); a = np.abs(P[:, 0]); P[:, 0] = np.sign(P[:, 0]) * np.where(a > 0.27, 0.27 + (a - 0.27) * (1 - 0.36 * b), a)
    r = np.hypot(P[:, 0], P[:, 2]); e = np.maximum(0, r - R0); w = 1 - suave(0.05, 0.42, P[:, 1]); q = np.where(r > R0, (R0 + e * (1 - w) + 0.080 * np.tanh(e / 0.080) * w) / np.maximum(r, 1e-6), 1); P[:, 0] *= q; P[:, 2] *= q; P[:, 1] -= w * 0.40 * np.tanh(np.maximum(0, e - 0.02) * 0.92 / 0.40); return ciñe(P)
for i in range(4):
    P, Q, U, I = nivel(pieza('cuerpo'), i); m = P[I].mean(1); n = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; v = en(U, L.velo)[I].sum(1) > 1
    dentro = (m[:, 1] > 1.36) & (m[:, 2] > 0.33) & (~v | (np.abs(m[:, 0]) < np.interp(m[:, 1], [1.36, 1.45, 1.55, 1.62, 1.66, 1.685], [0.10, 0.10, 0.095, 0.08, 0.055, 0.0]))); I = I[~(dentro | ((m[:, 1] < 0.018) & (n[:, 1] < -0.4)))]; A = cae(P); T = A[I]; f = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); Q2 = np.zeros_like(P, dtype=np.float64); [np.add.at(Q2, I[:, c], f) for c in range(3)]; Q2 /= np.maximum(np.linalg.norm(Q2, axis=1), 1e-12)[:, None]; w = suave(0.42, 0.55, P[:, 1])[:, None]; Q = Q * w + Q2 * (1 - w); P = A
    if i == 0: S = Suelo(P, Q, I)
    escribe(pieza('cuerpo-puesto'), i, P, Q, U, I)
    P, Q, U, I = nivel(pieza('cabeza'), i); y0 = P[:, 1].copy(); I = I[(en(U, veloC)[I].sum(1) < 2) & (P[I].mean(1)[:, 1] > 0.028)]; w = suave(0.11, 0.24, P[:, 1]); P = gira(P - EJE, GIRO * w, ALZA * w, LADEA * w) * K + EJE * K + SITIO; Q = gira(Q, GIRO * w, ALZA * w, LADEA * w); k = 1 - suave(0.030, 0.060, y0); h, t, n = S.mide(P)
    if i == 0: print('gola sobre el pecho', np.percentile(h[(y0 < 0.06) & (y0 > 0.03)], [5, 50, 95]).round(3))
    P -= n * ((h + 0.003) * k * (np.abs(h) < 0.08))[:, None]; P = ciñe(P); escribe(pieza('cabeza-puesta'), i, P, Q, U, I)
