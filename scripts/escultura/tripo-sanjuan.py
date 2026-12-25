# San Juan: le pone la cabeza generada aparte, recoge la melena de la espalda, alza la mano derecha y limpia la textura.
#   python scripts/escultura/tripo-sanjuan.py .talla/tripo-sanjuan      (después de tripo-blender.py con cuerpo y cabeza)
import sys, os
import numpy as np
from tripo_comun import *
D = sys.argv[1]; pieza = lambda c: os.path.join(D, c)
SITIO, EJE, GIRO, ALZA, LADEA = np.array([0.0, 1.398, -0.112]), np.array([0, 0.10, -0.02]), -0.14, 0.13, 0.05   # como CABEZA_JUAN en imagenes-datos.js
CODO, ALZADO = [-0.27, 1.15, 0.0], -0.62
# ---------- cabeza ----------
L = Lamina(pieza('cabeza')); M, sat, tono = L.rasgos(); gris = L.hay & (L.C[..., 2] > L.C[..., 0] * 0.90) & (M > 0.3); piel = L.hay & (M > 0.5) & (sat > 0.3) & ~gris
print('gris de la cabeza', L.tapa(gris & (L.y > 0.10), (piel | (L.hay & (M < 0.3))) & (L.y > 0.10)), L.tapa(gris & (L.y <= 0.10), L.hay & ~gris & (M > 0.55) & (L.y < 0.10)))
raya = L.hay & (L.x > -0.0195) & (L.x < -0.008) & (L.y > 0.234) & (L.y < 0.264) & (L.z > 0.06); M = L.C.max(-1); fina = raya & (M < difuso(M, 6) * 0.88); print('raya', L.tapa(fina, piel & (np.abs(L.x) < 0.03) & (L.y > 0.215) & (L.y < 0.275) & (L.z > 0.08) & (M > 0.62), 12))
M, sat, tono = L.rasgos(); carne = difuso(L.hay & (suave(0.36, 0.5, difuso(M, 1.5)) * suave(0.24, 0.34, difuso(sat, 1.5)) > 0.5), 1.5) * suave(0.03, 0.06, L.y); med = np.median(L.C[piel & (L.z > 0.05) & (L.y > 0.13)], 0); print('piel', med)
k = carne[..., None]; L.C = L.C * (1 - k) + PIEL * np.array([1, 0.97, 0.95]) * np.clip(L.C / med, 0.05, 1.3) ** 0.72 * k; L.brillo_de_carne(np.maximum(k[..., 0], difuso(L.hay & (np.abs(L.x) < 0.062) & (L.y > 0.13) & (L.y < 0.328) & (L.z > 0.055) & (np.abs(np.abs(L.x) - 0.036) + 2 * np.abs(L.y - 0.246) > 0.026), 2)))
encaje = difuso(L.hay & (L.y < 0.115) & (sat < 0.30) & (M > 0.45)); g = (L.C @ LUZ)[..., None]; L.C = L.C * (1 - encaje[..., None]) + np.clip(g * np.array([1.06, 1.02, 0.94]) * 1.12, 0, 0.95) * encaje[..., None]; L.guarda(D, 'tripo-sanjuan-cara')
# ---------- cuerpo ----------
L = Lamina(pieza('cuerpo')); x, y, z, hay = L.x, L.y, L.z, L.hay
melena = lambda x, y, z: (np.abs(x) < 0.150) & (y > 1.285) & (z < -0.165)
M, sat, tono = L.rasgos(); gris = hay & (L.C[..., 2] > L.C[..., 0] * 0.93) & (M > 0.24); rojo = hay & (sat > 0.5) & (tono < 0.35) & (M > 0.22); oro = hay & (tono > 0.42) & (sat > 0.3) & (M > 0.36)
piel = hay & (M > 0.45) & (sat > 0.28) & (sat < 0.6) & (tono > 0.2) & (tono < 0.75) & ~gris
manoD = hay & (x < -0.22) & (z > 0.165) & (y > 1.13); manoI = hay & (x > 0.17) & (z > 0.185) & (y > 0.99); manos = manoD | manoI
for m in (manoD, manoI): print('mano', L.tapa(m & (~piel | (M < 0.5)), m & piel & (M > 0.55), 24))
# Lo de arriba de las mangas salió del color del manto: vuelve a ser tela blanca
manga = hay & (np.abs(x) > 0.16) & (z > 0.01) & (y > 0.93) & (y < 1.35) & ~manos & (np.abs(x) < 0.40); blanca = manga & (sat < 0.34) & (M > 0.55) & ~gris; print('manga', L.tapa(manga & (z > 0.045) & (rojo | gris | (M < 0.42)), blanca, 24))
nuca = hay & melena(x, y, z); lomo = hay & rojo & (z < -0.12) & (y > 1.0) & (y < 1.5) & ~nuca; print('melena', L.tapa(nuca, lomo & (M > 0.35), 40)); hombro = hay & (y > 1.425) & (np.abs(x) > 0.112) & (z < -0.05) & (L.ny > 0.30) & (sat < 0.5) & ~nuca; print('hombros', L.tapa(hombro, hay & ~nuca & (y > 1.25) & rojo & (M > 0.3) & (z < 0), 5)); print('gris', L.tapa(gris & ~hombro & ~manos & ~nuca, hay & ~gris & ~manos & ~nuca, 16))
M, sat, tono = L.rasgos(); med = np.median(L.C[manos], 0); L.C[manos] = PIEL * 0.97 * (np.clip(L.C[manos] / med, 0.3, 1.3)) ** 0.6
# Túnica blanca de verdad, terciopelo carmesí y oro claro
M, sat, tono = L.rasgos(); rojo = hay & ~manos & (sat > 0.30) & (tono < 0.36) & (L.C[..., 0] > 1.3 * L.C[..., 2]); oro = hay & ~manos & ~rojo & (tono > 0.42) & (sat > np.where(manga, 0.56, 0.40)) & (M > 0.36); blanca = difuso(hay & ~manos & ~rojo & ~oro & (M > 0.42) & (sat <= np.where(manga, 0.56, 0.40)))[..., None]; g = (L.C @ LUZ)[..., None]; g = np.where((manga | (hay & (np.abs(x) > 0.16) & (z > -0.02) & (y > 0.93) & (y < 1.36)))[..., None], 0.40 + 0.58 * g, g)
L.C = L.C * (1 - blanca) + np.clip(g * np.array([1.05, 1.01, 0.94]) * 1.08, 0, 0.95) * blanca; L.tinte(difuso(rojo), [0.38, 0.036, 0.075], a=0.7, hi=1.6); L.tinte(0.7 * difuso(oro, 1.0), ORO * 0.94, hi=1.22); L.guarda(D, 'tripo-sanjuan')
# ---------- encaje ----------
for i in range(4):
    P, Q, U, I = nivel(pieza('cabeza'), i); w = suave(0.065, 0.15, P[:, 1]); escribe(pieza('cabeza-puesta'), i, gira(P - EJE, GIRO * w, ALZA * w, LADEA * w) + EJE + SITIO, gira(Q, GIRO * w, ALZA * w, LADEA * w), U, I)
    P, Q, U, I = nivel(pieza('cuerpo'), i); m = P[I].mean(1); r = np.hypot(m[:, 0] / 0.106, (m[:, 2] + 0.12) / 0.092); I = I[~((m[:, 1] > 1.505) | ((m[:, 1] > 1.430) & (r < 1)))]
    # La melena larga se aplasta contra el manto: queda el paño liso
    b = melena(*P.T); fuera = ~b & (np.abs(P[:, 0]) > 0.150) & (np.abs(P[:, 0]) < 0.185) & (P[:, 2] < -0.12) & (P[:, 1] > 1.2) & (Q[:, 2] < -0.2)
    if not i: ys = np.linspace(1.27, 1.49, 12); f = [np.array([np.median(P[q, 2]) if q.any() else np.nan for q in (fuera & (s * P[:, 0] > 0) & (np.abs(P[:, 1] - h) < 0.03) for h in ys)]) for s in (-1, 1)]; f = [np.interp(ys, ys[~np.isnan(v)], v[~np.isnan(v)]) for v in f]; q = (np.abs(P[:, 0]) < 0.15) & (P[:, 2] < -0.2) & (P[:, 1] > 1.235) & (P[:, 1] < 1.283) & (Q[:, 2] < -0.2); ts = np.linspace(0, 1, 16); pie = np.array([np.median(P[q & (np.abs((P[:, 0] + 0.15) / 0.3 - a) < 0.05), 2]) for a in ts])
    zi, zd = [np.interp(P[b, 1], ys, v) for v in f]; t = (P[b, 0] + 0.15) / 0.30; P[b, 2] = zi * (1 - t) + zd * t - 0.022 * np.sin(np.pi * t); e = suave(1.285, 1.46, P[b, 1]); P[b, 2] = P[b, 2] * e + (np.interp(t, ts, pie) + 0.10 * (P[b, 1] - 1.285)) * (1 - e); P[:, 1] = np.minimum(P[:, 1], 1.484); Q[b] = np.column_stack([0.5 * (2 * t - 1), 0.25 + 0 * t, -0.85 + 0 * t]); Q[b] /= np.linalg.norm(Q[b], axis=1)[:, None]
    w = (P[:, 0] < -0.17) * suave(0.0, 0.17, P[:, 2]) * suave(0.93, 1.05, P[:, 1]) * (P[:, 1] < 1.36); P, Q = dobla(P, Q, w, CODO, [1, 0, 0], ALZADO); escribe(pieza('cuerpo-puesto'), i, P, Q, U, I)
