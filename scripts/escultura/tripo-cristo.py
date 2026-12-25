# El Cristo del Socorro: lleva brazos y piernas a la cruz por sus articulaciones, le pone la cabeza generada aparte y limpia la textura.
#   python scripts/escultura/tripo-cristo.py .talla/tripo-cristo      (después de tripo-blender.py con cuerpo y cabeza)
# Queda en el sistema de CRUZ_SOCORRO: el palo es el eje y, el cuerpo mira a +z y el trono lo reclina después
import sys, os
import numpy as np
from scipy.interpolate import griddata, RegularGridInterpolator
from tripo_comun import *
D = sys.argv[1]; pieza = lambda c: os.path.join(D, c); v3 = lambda *a: np.array(a, float); uni = lambda v: v / np.linalg.norm(v)
MUEVE = v3(-0.110, 0.190, 0.452); SITIO, EJE, GIRO, ALZA, LADEA = v3(0.0, 1.368, 0.240), v3(0, 0.09, -0.02), -0.10, -0.24, 0.05   # como CABEZA_CRISTO en socorro-imagen-datos.js
# Articulaciones medidas en el modelo; meta: muñeca o tobillo, hacia dónde dobla el codo o la rodilla, y rumbo de la mano o el pie
MIEMBROS = {
    'brazoD': dict(j=[(-0.070, 1.185, -0.255), (-0.330, 1.165, -0.165), (-0.535, 1.270, -0.050), (-0.665, 1.315, 0.030)], meta=(-0.668, 1.532, 0.118), dobla=(0, -1, 0.1), rumbo=(-0.95, 0.24, 0.10), r=(0.07, 0.05, 0.030)),
    'brazoI': dict(j=[(0.290, 1.185, -0.265), (0.525, 1.188, -0.165), (0.618, 1.275, -0.010), (0.650, 1.330, 0.120)], meta=(0.668, 1.532, 0.118), dobla=(0, -1, 0.1), rumbo=(0.95, 0.24, 0.10), r=(0.07, 0.05, 0.030)),
    'piernaD': dict(j=[(0.035, 0.730, -0.200), (0.070, 0.585, 0.165), (0.172, 0.170, 0.215), (0.193, 0.070, 0.385)], meta=(-0.022, 0.385, 0.222), dobla=(-0.12, 0.1, 1), rumbo=(0.10, -0.97, 0.22), r=(0.13, 0.055, 0.035)),
    'piernaI': dict(j=[(0.190, 0.730, -0.200), (0.250, 0.580, 0.140), (0.190, 0.170, 0.095), (0.200, 0.015, 0.155)], meta=(0.012, 0.365, 0.138), dobla=(0.16, 0.1, 1), rumbo=(-0.05, -1.0, 0.08), r=(0.13, 0.055, 0.035)),
}
def lleva(a, b):
    # Giro más corto que pone a sobre b
    a, b = uni(a), uni(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def huesos(m):
    J = [v3(*q) + MUEVE for q in m['j']]; meta = v3(*m['meta']); l1, l2 = np.linalg.norm(J[1] - J[0]), np.linalg.norm(J[2] - J[1]); e = meta - J[0]; d = np.linalg.norm(e); k = max(1.0, d / ((l1 + l2) * 0.985)); l1 *= k; l2 *= k; e /= d; p = v3(*m['dobla']); p = uni(p - e * (p @ e)); c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d); C = J[0] + e * l1 * c + p * l1 * np.sqrt(max(0, 1 - c * c))
    # k estira el miembro a lo largo cuando no alcanza
    est = lambda u: np.eye(3) + (k - 1) * np.outer(uni(u), uni(u)); A1 = lleva(J[1] - J[0], C - J[0]); A2 = lleva(A1 @ (J[2] - J[1]), meta - C) @ A1; A3 = lleva(A2 @ (J[3] - J[2]), v3(*m['rumbo'])) @ A2
    print('estira', round(k, 3), 'dobla en', C.round(3)); return J, [(A1 @ est(J[1] - J[0]), J[0], J[0], A1), (A2 @ est(J[2] - J[1]), J[1], C, A2), (A3, J[2], meta, A3)]
HUESOS = {n: huesos(m) for n, m in MIEMBROS.items()}
def posa(P, Q):
    P = P + MUEVE; S, R = P.copy(), Q.copy()
    for n, m in MIEMBROS.items():
        J, H = HUESOS[n]; brazo = 'brazo' in n; lado = np.sign(m['meta'][0]) if brazo else (-1 if n.endswith('D') else 1)
        suyo = (P[:, 0] * lado > 0.10) * suave(1.21, 1.31, P[:, 1]) if brazo else P[:, 1] < 1.10
        # Reparto a lo largo del miembro: cada junta mezcla los dos huesos que une
        s = [np.einsum('ij,j->i', P - J[i], uni(uni(J[i] - J[i - 1]) + uni(J[i + 1] - J[i])) if i else uni(J[1] - J[0])) for i in range(3)]; r = m['r']
        w0 = suyo * (suave(-0.02, 0.10, P[:, 0] * lado - 0.13) if brazo else suave(0.02, 0.24, s[0])); w1, w2 = suave(-r[1], r[1], s[1]), suave(-r[2], r[2], s[2])
        if not brazo:
            # Hay dos pies muy juntos: cada punto es de la pierna cuyo eje tiene más cerca
            otro = HUESOS['piernaI' if n.endswith('D') else 'piernaD'][0]; lejos = lambda J: np.min([np.linalg.norm(P - (J[i] + np.clip(((P - J[i]) @ (J[i + 1] - J[i])) / ((J[i + 1] - J[i]) @ (J[i + 1] - J[i])), 0, 1)[:, None] * (J[i + 1] - J[i])), axis=1) for i in range(3)], 0)
            # En la cadera se reparte por lados y, ya en el muslo, por el eje más cercano; el vientre y el paño que cuelga se quedan quietos
            m1 = suave(0.30, 0.42, P[:, 2]); mia = lejos(J) < lejos(otro); w0 = suave(0.02, 0.24, s[0]) * (suave(0.0, 0.05, P[:, 0] * lado + 0.025) * (1 - m1) + mia * m1) * suave(-0.24, -0.15, P[:, 0]) * (1 - suave(0.93, 1.08, P[:, 1]))
        w = [w0 * (1 - w1), w0 * w1 * (1 - w2), w0 * w1 * w2]
        for (A, o, c, G), a in zip(H, w): S += a[:, None] * ((P - o) @ A.T + c - P); R += a[:, None] * (Q @ G.T - Q)
    return S, R / np.maximum(np.linalg.norm(R, axis=1), 1e-9)[:, None]
CARNE = PIEL * np.array([0.97, 0.98, 0.98])
def relieves(P, Q, I):
    # Dos mapas del cuerpo ya puesto, sin pelo: altura del hombro en (x, z) y fondo del pecho en (x, y)
    u = np.unique(I); P, Q = P[u], Q[u]; cerca = (np.abs(P[:, 0]) < 0.24) & (P[:, 1] > 1.24); P, Q = P[cerca], Q[cerca]
    def mapa(a, b, v, ok, ra, rb):
        A, B = np.meshgrid(np.linspace(*ra, 97), np.linspace(*rb, 97), indexing='ij'); q = np.column_stack([a[ok], b[ok]]); G = griddata(q, v[ok], (A, B)); H = griddata(q, v[ok], (A, B), 'nearest'); G = gaussian_filter(np.where(np.isnan(G), H, G), 1.2); f = RegularGridInterpolator((A[:, 0], B[0]), G)
        return lambda x, y: f(np.column_stack([np.clip(x, *ra), np.clip(y, *rb)]))
    return mapa(P[:, 0], P[:, 2], P[:, 1], Q[:, 1] > 0.35, (-0.2, 0.2), (0.08, 0.36)), mapa(P[:, 0], P[:, 1], P[:, 2], (Q[:, 2] > 0.2) & (P[:, 2] > 0.18), (-0.2, 0.2), (1.26, 1.46))
def piel_de(L, k, med): k = k[..., None]; L.C = L.C * (1 - k) + CARNE * np.clip(L.C / med, 0.05, 1.3) ** 0.75 * k
def marca(L, p, r, a):
    # Señal de sangre: menuda y apagada
    d = np.where(L.hay, np.linalg.norm(L.p - np.array(p), axis=-1), 9); q = L.p[np.unravel_index(d.argmin(), d.shape)]; e = np.linalg.norm(L.p - q, axis=-1) / r + 0.35 * np.sin(L.x * 310) * np.sin(L.y * 270); k = (a * (1 - suave(0.45, 1.0, e)) * L.hay)[..., None]; L.C = L.C * (1 - k) + np.array([0.33, 0.07, 0.05]) * k
if __name__ == '__main__':
    # ---------- cabeza ----------
    L = Lamina(pieza('cabeza')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos(); ojos = (np.abs(np.abs(x) - 0.036) + 2 * np.abs(y - 0.254) < 0.028) & (z > 0.05); faz = hay & (np.abs(x) < 0.062) & (y > 0.205) & (y < 0.325) & (z > 0.05) & ~ojos; piel = hay & (M > 0.5) & (sat > 0.28)
    raya = hay & (np.abs(x) > 0.005) & (np.abs(x) < 0.0205) & (y > 0.215) & (y < 0.262) & (z > 0.07); print('raya', L.tapa(raya & (M < difuso(M, 6) * 0.90), piel & faz, 12)); bajo = hay & (y < 0.075) & ((M > 0.42) | (z < 0)) & (sat < 0.5) & (M > 0.30); M, sat, tono = L.rasgos()
    garganta = hay & ((np.abs(x) < 0.052) & (y < 0.097) & (z > -0.03) | (y < 0.026)); carne = np.maximum(difuso(garganta, 1.5), difuso(hay & (suave(0.38, 0.5, difuso(M, 1.5)) * suave(0.24, 0.32, difuso(sat, 1.5)) > 0.5), 1.5)); carne = np.maximum(carne, difuso(bajo, 1.5)) * ~ojos; med = np.median(L.C[piel & faz], 0); print('piel', med); piel_de(L, carne, med); L.brillo_de_carne(np.maximum(carne, difuso(faz, 2)))
    pelo = difuso(hay & ~faz & ~ojos & (carne < 0.4) & ((M < 0.42) | (sat < 0.2)) & ~((np.abs(x) < 0.026) & (np.abs(y - 0.176) < 0.016) & (z > 0.07)), 2)[..., None]; g = (L.C @ LUZ)[..., None]; L.C = L.C * (1 - pelo) + np.clip(0.035 + 0.55 * g, 0, 0.30) * np.array([1.2, 0.86, 0.66]) * pelo
    k = (difuso(hay & (y < 0.115) & (z < -0.045) & (np.abs(x) < 0.12), 2) * carne)[..., None]; L.C = L.C * (1 - k) + np.array([0.075, 0.054, 0.041]) * k
    for p, r in (((-0.045, 0.300, 0.085), 0.006), ((0.028, 0.306, 0.098), 0.005), ((0.060, 0.262, 0.060), 0.005)): marca(L, p, r, 0.45)
    L.guarda(D, 'tripo-cristo-cara'); L0 = Lamina(pieza('cabeza')); L0.C = np.repeat(np.clip(difuso(hay & (carne > 0.5), 3) * 1.6 - 0.3, 0, 1)[..., None], 3, -1)
    # ---------- cuerpo ----------
    L = Lamina(pieza('cuerpo')); x, y, z, hay = L.x, L.y, L.z, L.hay; M, sat, tono = L.rasgos(); r, b = L.C[..., 0], L.C[..., 2]; pelo0 = hay & (y > 1.10) & (np.abs(x - 0.11) < 0.17) & (M < 0.36); gris = hay & ((b > r * 0.90) | (sat < 0.10)) & (M > 0.20)
    pano = (y > 0.375) & (y < np.where(z < -0.27, 0.772 + 0.066 * (1 - suave(-0.06, 0.02, x)) + 0.018 * suave(0.17, 0.24, x), 0.848 - 0.053 * suave(-0.078, -0.048, x))) & ((z < 0.07 + 0.035 * suave(0.04, 0.09, x)) | (x < -0.03)); buena = hay & ~gris & ~pelo0 & (sat > 0.22) & (M > 0.42); tela = hay & pano & (sat < 0.24) & (M > 0.45) & (b < r * 0.965)
    print('gris de piel', L.tapa(gris & ~pano & ~pelo0, buena, 24)); L.tapa(gris & pano, tela | (buena & pano), 9); M, sat, tono = L.rasgos()
    oscuro = buena & (M < difuso(M, 14) * 0.72) & (y > 0.86) & (y < 1.24); L.tapa(oscuro, buena & ~oscuro, 16); M, sat, tono = L.rasgos(); colgante = pano & ((x < -0.045) & (z < 0) | (z < -0.01) | (x > 0.30)); muslo = (x > -0.02) & (x < 0.13) & (y < 0.645) & (z > -0.01); tela = difuso(hay & pano & ((sat < 0.27) | colgante) & ~muslo, 1.5) * (hay & pano); carne = difuso(hay & ~pelo0, 1) * (1 - tela)
    med = np.median(L.C[buena], 0); print('piel', med); piel_de(L, carne, med); L.brillo_de_carne(carne * 0.7); g = L.C @ LUZ; bajo = difuso(g * tela, 9) / np.maximum(difuso(tela, 9), 1e-3); medio = 0.66; g = np.where(tela > 0.02, g * (medio / np.maximum(bajo, 0.1)) ** 0.85, g)[..., None]; k = tela[..., None]; L.C = L.C * (1 - k) + np.clip((0.06 + 0.98 * g) * np.array([1.05, 1.0, 0.90]), 0, 0.92) * k; g = (L.C @ LUZ)[..., None]; k = np.clip(difuso(pelo0 & (z < -0.24), 4) * 2.2, 0, 1)[..., None]; L.C = L.C * (1 - k) + np.clip(0.035 + 0.55 * g, 0, 0.30) * np.array([1.2, 0.86, 0.66]) * k
    k = np.clip(difuso(pelo0 & (z > -0.27), 4) * 2.4, 0, 1)[..., None]; L.C = L.C * (1 - k) + CARNE * 0.93 * k; L.pelo0 = pelo0
    for p, r0, a in (((-0.600, 1.300, 0.03), 0.013, 0.6), ((0.632, 1.310, 0.06), 0.013, 0.6), ((0.182, 0.125, 0.30), 0.012, 0.6), ((0.07, 0.60, 0.225), 0.012, 0.25), ((0.25, 0.60, 0.20), 0.012, 0.25)): marca(L, p, r0, a)
    L.guarda(D, 'tripo-cristo')
    # ---------- encaje ----------
    for i in range(4):
        P, Q, U, I = nivel(pieza('cuerpo'), i); m = P[I].mean(1); j = np.clip((U * N - 0.5).round().astype(int), 0, N - 1); negro = L.pelo0[j[:, 1], j[:, 0]] & (P[:, 2] > -0.27) & (P[:, 1] > 1.17); I = I[~((m[:, 1] > 1.240) & (np.abs(m[:, 0] - 0.11) < 0.105) & (m[:, 2] > -0.30) | (m[:, 1] > 1.262) & (np.abs(m[:, 0] - 0.11) < 0.16)
                )]; sin = I[negro[I].sum(1) == 0]
        if i == 0: ALTO, FRENTE = relieves(*posa(P, Q), sin)
        # El pelo de la espalda se mete bajo la melena; las guedejas viejas del pecho se aplanan y quedan de carne
        P[:, 2] += 0.030 * suave(1.235, 1.262, P[:, 1]) * (P[:, 2] < -0.27) * (np.abs(P[:, 0] - 0.11) < 0.16)
        P, Q = posa(P, Q); P[negro, 2] = np.where(P[negro, 2] > 0.20, np.minimum(P[negro, 2], FRENTE(P[negro, 0], P[negro, 1]) - 0.012), P[negro, 2]); P[negro, 1] = np.where(P[negro, 2] > 0.17, np.minimum(P[negro, 1], ALTO(P[negro, 0], P[negro, 2]) - 0.012), P[negro, 1]); escribe(pieza('cuerpo-puesto'), i, P, Q, U, I)
        # El busto no se corta: se hunde bajo el pecho y los hombros del cuerpo, y así tapa los huecos; las guedejas bajan hasta posarse en ellos
        P, Q, U, I = nivel(pieza('cabeza'), i); esp = np.maximum(color_en(L0, U)[:, 0], (np.abs(P[:, 0]) < 0.055) & (P[:, 1] < 0.055) & (P[:, 2] > 0)); w = suave(0.055, 0.155, P[:, 1]); y0 = P[:, 1].copy(); m = P[I].mean(1); I = I[~((esp[I].mean(1) > 0.4) & (m[:, 1] < 0.10) & (np.abs(m[:, 0]) > 0.080))]; lejos = np.maximum(suave(0.056, 0.100, np.abs(P[:, 0])), suave(0.045, 0.085, -P[:, 2])); P[:, 1] -= (1 - suave(0.085, 0.135, y0)) * lejos * 0.026 * (1 - esp)
        P = gira(P - EJE, GIRO * w, ALZA * w, LADEA * w) + EJE + SITIO; k = esp * (1 - suave(0.050, 0.080, y0)); P[:, 2] -= k * np.maximum(0, P[:, 2] - FRENTE(P[:, 0], P[:, 1]) + 0.005) * (P[:, 2] > 0.20)
        k = esp * lejos * (1 - suave(0.090, 0.120, y0)); P[:, 1] -= k * np.maximum(0, P[:, 1] - ALTO(P[:, 0], P[:, 2]) + 0.005); escribe(pieza('cabeza-puesta'), i, P, gira(Q, GIRO * w, ALZA * w, LADEA * w), U, I)
