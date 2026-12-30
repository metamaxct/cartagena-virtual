# La Piedad: el grupo, con las dos cabezas generadas aparte en su sitio y cada tela con su color.
#   python scripts/escultura/tripo-piedad.py .talla/tripo-piedad      (después de tripo-blender.py con cuerpo, cara y cristo)
import sys, os
from tripo_zonas import *
D = sys.argv[1]; pieza = lambda c: os.path.join(D, c); G = [nivel(pieza('cuerpo'), i) for i in range(4)]; P, Q, U, I = G[0]
# ---------- lo que se corrige de la talla: la mano alzada, el paño de pureza y los pies de la Virgen ----------
MUNECA, HACIA = np.array([-.315, 1.080, .055]), np.array([-.50, .13, .855]); HACIA /= np.linalg.norm(HACIA)
def panal(p):
    # Cuánto dentro del paño de pureza cae cada punto (metros de la talla): de la cintura a medio muslo, sin manos ni brazo
    x, y, z = np.moveaxis(p, -1, 0); d = np.minimum(-((x + .02) * .49 + (y - .800) * .87) - .004 * np.sin(z * 40), x + .135 + .10 * (y - .72) + .014 * np.sin(z * 31 + 1) + .05 * np.maximum(0, z - .1)); d = np.minimum(d, .118 - x)
    mano = (y > .793) & (x < -.035); suelta = (z > .245 - .35 * np.maximum(0, x)) & (x > -.005) & (y < .715); return np.where(mano | suelta | (y < .60) | (y > .84), -1, d)
def pliegue(p): x, y, z = np.moveaxis(p, -1, 0); s = (x + .02) * .49 + (y - .8) * .87; return np.sin(s * 210 + 5 * np.sin(z * 17 + x * 9) + z * 26) * (.6 + .4 * np.sin(x * 31 + z * 23))
def normales(P, I):
    _, w = np.unique(P.round(5), axis=0, return_inverse=True); w = w.ravel(); c = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); n = np.zeros((w.max() + 1, 3)); [np.add.at(n, w[I[:, k]], c) for k in range(3)]; n = n[w]; return n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
def retoca(P, P0, Q, I, carne):
    # La mano era una cuarta parte mayor que la cara pedía: encoge desde la muñeca. El paño gana cuerpo, borde y pliegues
    v = P0 - MUNECA; l = v @ HACIA; w = carne * (P0[:, 0] < -.285) * (P0[:, 1] > 1.0) * (P0[:, 2] > .0) * suave(-.02, .045, l); R = P - (P - MUNECA) * (.27 * w)[:, None]
    d = np.where(carne, panal(P0), -1); k = suave(-.001, .007, d); R = R + Q * (k * (.0075 + .0068 * pliegue(P0) * suave(.004, .03, d)))[:, None]; t = np.maximum(w, k)[:, None]; N = normales(R, I); N = np.where((N * Q).sum(1, keepdims=True) < 0, -N, N); q = Q * (1 - t) + N * t; return R, q / np.maximum(np.linalg.norm(q, axis=1), 1e-9)[:, None]
# ---------- dónde van las cabezas: la de Cristo por sus rasgos, la de la Virgen ajustando cara con cara ----------
A = nivel(pieza('cristo'), 0); rasgo = marca(P, Q, I, (-10, 35, 0.4, 1.03, 0.15, 0.3), [(475, 152), (548, 278), (372, 290), (240, 365)]); kC, RC, tC = lleva(marca(A[0], A[1], A[3], (0, 0, 0, 0.24, 0, 0.3), [(330, 340), (505, 340), (420, 520), (420, 680)]), rasgo, [1, 1, 1, 0.5])
enC = lambda X: (X - tC) @ RC / kC
cerca = lambda X: np.linalg.norm(X - np.array([0.42, 1.02, 0.12]), axis=1)
clases = {
  'carne': lambda M, S, t, C, X: (M > .42) * (S > .10) * (S < .50) * (C[:, 0] > C[:, 2]) * (t > .25) * (t < .9),
  'manto': lambda M, S, t, C, X: (C[:, 1] >= C[:, 0] * .98) * (C[:, 2] > C[:, 0] * .95) * (M < .6),
  'tunica': lambda M, S, t, C, X: (C[:, 0] > C[:, 1] * 1.3) * (C[:, 0] > C[:, 2] * 1.15) * (t < .35) * (M < .75) * (cerca(X) > .2) * (M > .06),
  'pelo': lambda M, S, t, C, X: (M < .36) * (C[:, 0] > C[:, 2] * 1.10) * (cerca(X) < .17),
  'roca': lambda M, S, t, C, X: 0 * M }
def fija(p, n):
    x, y, z = p.T; return { 'roca': (y < .10) | ((z < -.02) & (y < .50) & (np.abs(x) > .40)) | ((z < -.36) & (y < .53)), 'carne': (x < -.395) & (y > .98), 'manto': (x < -.18) & (x > -.30) & (y > 1.0) & (y < 1.2) & (n[:, 1] > .3) | (x > .17) & (x < .46) & (y > .84) & (z < -.104 - .25 * np.maximum(0, .25 - x)) | (x > .32) & (x < .46) & (y > .64) & (y < .705 + (x - .30) * .9) & (z < .10) }
nom, z, peso = zonas(pieza('cuerpo'), clases, fija); Z = {q: z == i for i, q in enumerate(nom)}
a = nivel(pieza('cara'), 1); sa = (a[0][:, 1] > .145) & (a[0][:, 1] < .32) & (np.abs(a[0][:, 0]) < .065) & (a[0][:, 2] > .02); b = (P[:, 1] > 1.24) & (P[:, 1] < 1.5) & (np.abs(P[:, 0] - .09) < .13) & (Q[:, 2] > 0) & Z['carne']; R0 = giros(.6, .3, -.3)
kV, RV, tV, e = encaja(a[0][sa], a[1][sa], P[b], Q[b], (1, R0, P[b].mean(0) - R0 @ a[0][sa].mean(0))); print('Virgen', round(kV, 3), 'error', round(e, 4), 'Cristo', round(kC, 3)); enV = lambda X: (X - tV) @ RV / kV
bv = enV(P); toca = (P[:, 1] > 1.2) & (np.linalg.norm(P[:, [0, 2]] - np.array([.08, -.2]), axis=1) < .3) & Z['carne'] & (bv[:, 1] > .148); z[toca] = nom.index('manto'); peso[toca] = 0; peso[toca, z[toca]] = 1
kV *= 0.98; np.savez(pieza('sitios.npz'), kV=kV, RV=RV, tV=tV, kC=kC, RC=RC, tC=tC)
# ---------- color ----------
CARNE_C, CARNE_V = np.array([.64, .565, .50]), np.array([.72, .565, .465])
L = Lamina(pieza('cuerpo')); T = pinta(L, pieza('cuerpo'), nom, peso, { 'carne': (CARNE_C, .22, .36, 0), 'manto': ([.06, .135, .155], .9, .9, 0), 'tunica': ([.44, .10, .13], .9, .9, 0), 'pelo': ([.20, .12, .08], .8, .8, 0), 'roca': ([.34, .32, .29], .8, .4, 0) })
suya = T == nom.index('carne'); hc = np.moveaxis(L.p, -1, 0); q = enC(L.p.reshape(-1, 3)).reshape(L.p.shape); mano = suya & ((L.x < -.30) & (L.y > .96) | (q[..., 0] > .085) & (q[..., 1] > .148) & (L.x > .36) | (L.y > 1.18) & (L.x < .28)); m = difuso(mano, 1)[..., None]; L.C = L.C * (1 - m) + L.C * CARNE_V / CARNE_C * m
# El manto, azul; la túnica, granate
for q, c in (('manto', [.62, .58, 1.28]), ('tunica', [.56, .46, .60])): m = difuso(T == nom.index(q), .9)[..., None]; L.C = L.C * (1 - m) + L.C * np.array(c) * m
# Paño de pureza de lino, forro verde del manto, zapatos, y una carne con sus cambios de tono
dp = np.where(suya, panal(L.p), -1); m = difuso(dp > 0, 1)[..., None]; lino = np.array([.74, .70, .61]) * (.84 + .22 * pliegue(L.p) * suave(.004, .03, dp))[..., None] * np.where((dp > 0) & (dp < .006), .80, 1)[..., None]; L.C = L.C * (1 - m) + lino * m
eje = np.array([.08, 0, -.20]); hacia = (eje[0] - L.p[..., 0]) * L.n[..., 0] + (eje[2] - L.p[..., 2]) * L.n[..., 2]; forro = (T == nom.index('manto')) & (L.y > 1.03) & (hacia > .02) & (L.p[..., 2] > -.22); m = difuso(forro, 2)[..., None]; L.C = L.C * (1 - m) + (L.C @ LUZ)[..., None] / (np.array([.035, .075, .20]) @ LUZ) * np.array([.045, .125, .085]) * m
zap = (T == nom.index('tunica')) & (L.y < .185) & (L.p[..., 2] > .24) & ((np.abs(L.x + .118) < .062) | (np.abs(L.x - .205) < .058)); m = difuso(zap, 1.5)[..., None]; L.C = L.C * (1 - m) + L.C * np.array([.62, 2.0, 1.0]) * m
piel = difuso(suya & (dp <= 0), 1)[..., None]; x, y, zz = np.moveaxis(L.p, -1, 0); nube = np.sin(x * 23 + 3 * np.sin(y * 17)) * np.sin(y * 29 + 2 * np.sin(zz * 19 + x * 7)); fina = np.sin(x * 71 + 4 * np.sin(zz * 37)) * np.sin(y * 83 + 3 * np.sin(x * 41)); L.C = L.C * (1 + piel * (nube[..., None] * np.array([.035, .015, .0]) + fina[..., None] * np.array([.018, .022, .026])))
L.guarda(D, 'tripo-piedad')
def cara(n, sale, tono):
    # Los brillos pintados de la cara se quitan; el pelo queda castaño oscuro
    L = Lamina(pieza(n)); M, sat, _ = L.rasgos(); piel = L.hay & (M > .46); med = np.median(L.C[piel], 0); g = (L.C @ LUZ)[..., None]; l = med @ LUZ; alto = suave(1.02, 1.2, g / l) * difuso(piel, 1)[..., None]; L.C = L.C * (1 - alto) + med * (1.02 + .10 * np.tanh((g / l - 1.02) / .3)) * alto; k = difuso(piel, 1.5)[..., None]; L.C = L.C * (1 - k) + L.C * (.4 + .6 * np.array(tono) / med) * k; L.guarda(D, sale); return L
LC, LV = cara('cristo', 'tripo-piedad-cristo', CARNE_C * .97), cara('cara', 'tripo-piedad-cara', CARNE_V)
pelo = lambda L: (lambda M, S, t: difuso(L.hay & (M < .36), 6) > .5)(*L.rasgos())
eC, eV = pelo(LC), pelo(LV); en = lambda U, M: M[tuple(np.clip((U * N - .5).round().astype(int), 0, N - 1).T[::-1])]
KZ = cKDTree(P)
def mete(S, X, w, fondo, tope=.03, ancho=.02): h, t, n = S.mide(X); return X - n * (np.maximum(0, h + fondo) * (h < tope) * (t < ancho) * w)[:, None]   # bajo la superficie, solo lo que apenas asoma
def nueva(c, k, R, t, y): P, Q, U, I = nivel(pieza(c), 0); return Suelo(k * P @ R.T + t, Q @ R.T, I[P[I].mean(1)[:, 1] > y])
NV, NC = nueva('cara', kV, RV, tV, .07), nueva('cristo', kC, RC, tC, .10)
for i in range(4):
    P, Q, U, I = G[i]; zi = z[KZ.query(P)[1]]; m = P[I].mean(1); f = zi[I]; 
    bc = enC(P); suyo = (zi == nom.index('carne')) | (zi == nom.index('pelo')); f1 = np.where(suyo & (P[:, 1] > .8) & (P[:, 1] < 1.25), np.maximum.reduce([.120 - bc[:, 1], bc[:, 0] - .088, -.2 - bc[:, 0], np.abs(bc[:, 2]) - .2]), 1); f1 = np.where(zi == nom.index('pelo'), np.minimum(f1, -.01), f1); I2 = I[m[:, 1] > .002]
    # La cabeza antigua encoge dentro de la nueva en vez de cortarse: así la mano que la sujeta conserva los dedos y no queda un hueco detrás
    e = suave(0, .05, -f1)[:, None]; b0 = np.array([0, .245, -.02]); b1 = b0 + (bc - b0) * .62
    # El cuello antiguo, más ancho, se afina poco a poco hacia el nuevo para que no quede un escalón en el pecho
    fino = (suave(.055, .125, bc[:, 1]) * (1 - suave(.065, .10, np.abs(bc[:, 0]))) * ((zi == nom.index('carne')) & (P[:, 1] > .8) & (P[:, 1] < 1.25) & (np.abs(bc[:, 2]) < .2)))[:, None]; b2 = bc.copy(); b2[:, [0, 2]] = np.array([0, -.01]) + (bc[:, [0, 2]] - np.array([0, -.01])) * (1 - .32 * fino); P = np.where(fino > 0, kC * b2 @ RC.T + tC, P); P = P * (1 - e) + (kC * b1 @ RC.T + tC) * e
    # El manto enmarca la cara: hueco ovalado de borde limpio
    bv = enV(P); f2 = np.where((bv[:, 2] > -.02) & (P[:, 1] > 1.2) & (zi != nom.index('tunica')), np.hypot(bv[:, 0] / .092, (bv[:, 1] - .205) / .140) - 1, 1); f2 = np.maximum(f2, (.148 - bv[:, 1]) / .14); P, I2 = corta(P, I2, f2); 
    # El cuello antiguo entra en el nuevo por arriba y el nuevo en el antiguo por abajo
    P = mete(NV, P, ((zi == nom.index('carne')) & (P[:, 1] > 1.2)) * suave(.085, .115, bv[:, 1]), .003, .010, .02); P = mete(NC, P, (suyo & (bc[:, 0] < .09)) * suave(.112, .135, bc[:, 1]), .003, .010, .02); P, Q = retoca(P, G[i][0], Q, I2, zi == nom.index('carne')); escribe(pieza('cuerpo-puesto'), i, P, Q, U, I2)
    if i == 0: S = Suelo(P, Q, I2); velo = Suelo(P, Q, I2[(zi[I2] == nom.index('manto')).sum(1) > 1])
    # Cristo: cara, pelo y cuello; el cuello entra en el pecho y las guedejas se posan encima
    P, Q, U, I = nivel(pieza('cristo'), i); y = P[:, 1]; h = en(U, eC); m = P[I].mean(1); hi = h[I].sum(1) > 1; r = np.hypot(m[:, 0], m[:, 2] + .005); f = y - .105 - .55 * np.maximum(0, np.hypot(P[:, 0], P[:, 2] + .01) - .058); mata = h[I].all(1) & (y[I].min(1) > .085); P2, I2 = corta(P, I[~mata], f); I = np.r_[I[mata], I2 + len(P)]; P, Q, U, h = np.r_[P, P2], np.r_[Q, Q], np.r_[U, U], np.r_[h, h]; y = P[:, 1]; X = kC * P @ RC.T + tC; w = (1 - suave(.105, .140, y)) * ~h; X = mete(S, X, w, .012, .07, .05); escribe(pieza('cristo-puesto'), i, X, Q @ RC.T, U, I)
    # La Virgen: el pelo queda debajo del manto y el cuello, dentro de la túnica
    P, Q, U, I = nivel(pieza('cara'), i); y = P[:, 1]; m = P[I].mean(1); I = I[(m[:, 1] > .062) & ((m[:, 1] > .10) | (np.hypot(m[:, 0], m[:, 2]) < .075))]; X = kV * P @ RV.T + tV; h = en(U, eV); X = mete(velo, X, h * suave(.92, 1.08, np.hypot(P[:, 0] / .092, (y - .205) / .140)), .006, .06, .06); X = mete(S, X, 1 - suave(.07, .10, y), .005, .06, .05); escribe(pieza('cara-puesta'), i, X, Q @ RV.T, U, I)
