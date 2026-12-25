# La Dolorosa: le pone la cabeza con su toca, generada aparte, quita la placa del suelo y limpia manos, manto y espalda.
#   python scripts/escultura/tripo-dolorosa.py .talla/tripo-dolorosa      (después de tripo-blender.py con cuerpo y cabeza)
import sys, os
import numpy as np
from tripo_comun import *
D = sys.argv[1]; pieza = lambda c: os.path.join(D, c)
SITIO, EJE, GIRO, ALZA, LADEA, SUELO = np.array([0.0, 1.222, 0.086]), np.array([0, 0.23, 0.0]), -0.20, -0.08, 0.05, 0.040   # como CABEZA_DOLOROSA en imagenes-datos.js
AZUL, GRANATE = [0.058, 0.108, 0.285], [0.42, 0.045, 0.10]
def blanco(L, k, sube=1.06): g = (L.C @ LUZ)[..., None]; k = k[..., None]; L.C = L.C * (1 - k) + np.clip((0.12 + 0.88 * g) * np.array([1.04, 1.01, 0.95]) * sube, 0, 0.94) * k
# ---------- cabeza ----------
L = Lamina(pieza('cabeza')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos(); cara = hay & (np.abs(x) < 0.088) & (z > 0.0) & (y > 0.155)
gris = cara & (L.C[..., 2] > L.C[..., 0] * 0.90) & (M > 0.3); piel = cara & (M > 0.5) & (sat > 0.25) & ~gris; print('gris', L.tapa(gris & (y > 0.24) & (y < 0.31), piel, 24)); M, sat, tono = L.rasgos()
carne = difuso(cara & (suave(0.36, 0.5, difuso(M, 1.5)) * suave(0.20, 0.30, difuso(sat, 1.5)) > 0.5), 1.5); med = np.median(L.C[piel & (y > 0.27)], 0); print('piel', med); k = (carne * suave(0.140, 0.155, y))[..., None]
L.C = L.C * (1 - k) + PIEL * np.array([1.04, 1.05, 1.07]) * np.clip(L.C / med, 0.05, 1.18) ** 0.75 * k; L.brillo_de_carne(np.maximum(k[..., 0], difuso(cara & (np.abs(x) < 0.07) & (y > 0.29) & (y < 0.462) & (z > 0.07) & (np.abs(np.abs(x + 0.007) - 0.034) + 2 * np.abs(y - 0.393) > 0.026), 2))); faz = hay & (np.abs(x) < 0.082) & (y > 0.225) & (y < 0.475) & (z > 0.035); pelo = hay & (M < 0.42) & (y > 0.19) & (np.abs(x) < 0.12)
blanco(L, difuso(hay & ~pelo & ~faz & (M > 0.35) & (carne < 0.3) & ((sat < 0.30) | (y < 0.13) | (z < 0))), 1.10); L.guarda(D, 'tripo-dolorosa-cara')
# ---------- cuerpo ----------
L = Lamina(pieza('cuerpo')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos()
manos = hay & (np.abs(x) > 0.30) & (y > 1.17) & ((z > 0.385) | ((z > 0.350) & (y > 1.235))); piel = manos & (M > 0.55) & (sat > 0.22) & (sat < 0.6) & (tono > 0.2) & (tono < 0.8); print('manos', L.tapa(manos & ~piel, piel, 24)); med = np.median(L.C[manos], 0); L.C[manos] = PIEL * np.array([1.0, 0.97, 0.95]) * np.clip(L.C[manos] / med, 0.4, 1.25) ** 0.6
toca = hay & ~manos & (M > 0.45) & (sat < 0.30) & (y > 1.05); pecho = hay & (np.abs(x) < 0.15) & (y > 1.20) & (y < 1.50) & (z > 0.17) & ~((L.C[..., 2] > L.C[..., 0] * 1.05) & (M < 0.4)) & ~((tono > 0.42) & (sat > 0.36)); toca |= pecho; mangas = hay & ~manos & (np.abs(x) > 0.29) & (z > 0.235) & (y > 1.06) & (y < 1.32)
# La espalda salió manchada: es el manto, liso, con su galón abajo
espalda = hay & ~manos & ~toca & (y < 1.36) & (z < 0.06) & ((L.nz < 0.1) | (y < 0.10)); g = L.C @ LUZ; g = difuso(np.where(hay, g, 0), 2) / np.maximum(difuso(hay, 2), 0.05); L.C[espalda] = np.array(AZUL) * (0.86 + 0.9 * np.clip(g[espalda], 0, 0.3))[:, None]
galon = espalda & (y > SUELO + 0.010) & (y < SUELO + 0.026); L.C[galon] = ORO * 0.9
M, sat, tono = L.rasgos(); resto = hay & ~manos & ~espalda; oro = resto & ~toca & (tono > 0.42) & (sat > 0.28) & (M > 0.30); oro |= hay & (np.abs(x) < 0.045) & (z > 0.284) & (y > 0.55) & (y < 1.09); azul = resto & ~oro & ~toca & ~mangas & (L.C[..., 2] > L.C[..., 0] * 0.96) & (M < 0.6); borde = np.interp(y, [0, 0.4, 0.8, 1.1, 1.45], [0.33, 0.255, 0.20, 0.135, 0.115]); fuera = np.abs(x) > borde; azul = resto & ~oro & ~toca & ~mangas & np.where(fuera, M < 0.7, azul & (np.abs(x) > borde - 0.05)); roja = resto & ~oro & ~toca & ~azul & (M < 0.75) & ((L.C[..., 0] > L.C[..., 2]) | mangas)
L.tinte(difuso(azul), AZUL, a=0.6, lo=0.7, hi=1.8); L.tinte(difuso(roja), GRANATE, a=0.6, lo=0.7, hi=1.7); L.tinte(0.75 * difuso(oro, 0.8), ORO, hi=1.25); blanco(L, difuso(toca & (y > 1.05))); L.guarda(D, 'tripo-dolorosa')
CORTE = 0.022
# ---------- encaje ----------
for i in range(4):
    P, Q, U, I = nivel(pieza('cabeza'), i); w = suave(0.10, 0.27, P[:, 1]); e = (1 - suave(-0.03, 0.05, P[:, 2])) * np.maximum(0.27 - P[:, 1], 0); P[:, 1] -= 0.95 * e; P[:, 2] -= 0.16 * e;   # la toca baja por la espalda
    escribe(pieza('cabeza-puesta'), i, gira(P - EJE, GIRO * w, ALZA * w, LADEA * w) + EJE + SITIO, gira(Q, GIRO * w, ALZA * w, LADEA * w), U, I)
    P, Q, U, I = nivel(pieza('cuerpo'), i); c = color_en(L, U); claro = (c.max(1) > 0.5) & (c.max(1) - c.min(1) < 0.22 * c.max(1)); P[:, 1] -= SUELO; m = P[I].mean(1); velo = claro[I].sum(1) > 1
    r = np.hypot(m[:, 0] / 0.115, (m[:, 2] - 0.13) / 0.095); I = I[~((P[I][:, :, 1].max(1) < 0.001) | (m[:, 1] > 1.455) | ((m[:, 1] > 1.41) & ~velo) | ((r < 1) & (m[:, 1] > 1.40)) | (velo & (m[:, 2] < 0.11) & (m[:, 1] > 1.0)) | ((m[:, 1] > 1.055) & (m[:, 2] < CORTE)) | ((np.abs(m[:, 0]) > 0.69) & (m[:, 1] < 0.06)))]
    P[:, 1] = np.maximum(P[:, 1], 0); e = suave(1.33, 1.41, P[:, 1]) * suave(0.13, 0.17, P[:, 2]) * (1 - suave(0.13, 0.17, np.abs(P[:, 0]))); P[:, 2] -= 0.045 * e; P[:, 1] -= 0.012 * e   # el corte se mete bajo el encaje de la toca
    # Paño del manto por la espalda, de hombro a hombro, bajo la toca
    a, b = np.meshgrid(np.linspace(0.93, 1.415, [40, 24, 12, 6][i]), np.linspace(-1, 1, [80, 48, 20, 8][i]), indexing='ij'); h = np.interp(a, [0.93, 1.2, 1.415], [0.375, 0.325, 0.190]); zc = np.interp(a, [0.93, 1.03, 1.12, 1.25, 1.415], [0.045, -0.034, -0.030, -0.018, 0.035]); q = np.abs(b)
    P, Q, U, I = anade(P, Q, U, I, np.stack([b * h, a, zc + (0.085 - zc) * q ** 2.6 - 0.006 * np.cos(b * 17) * (1 - q)], -1), punto_de_color(L, np.array(AZUL) * 0.95))
    escribe(pieza('cuerpo-puesto'), i, P, Q, U, I)
