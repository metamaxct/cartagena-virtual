# La Piedad del trono, modelada en Tripo por el autor del proyecto y entregada sin texturas: toma el color de sus tres láminas y rellena lo que ninguna ve.
#   blender … tripo-malla.py (deja .talla/tripo-piedad4/cuerpo y /caras)  →  python scripts/escultura/tripo-piedad-fotos.py .talla/tripo-piedad4  →  node scripts/escultura/tripo-paquete.mjs tripo-piedad i_piedad=.talla/tripo-piedad4/cuerpo i_piedadcara=.talla/tripo-piedad4/caras
import sys
from concurrent.futures import ThreadPoolExecutor
from tripo_zonas import *
from tripo_fotos import Foto
D = sys.argv[1]; ALTO = 1.72; PIEZAS = ('cuerpo', 'caras'); ZONAS = ['manto', 'forro', 'tunica', 'carne', 'lino', 'roca', 'pelo', 'metal']
# Trazos a mano donde ninguna lámina llega: vista recta (acimut, elevación, centro, ancho) sobre el modelo de alto 1 y líneas en milésimas de cuadro (lado 960)
TRAZOS = [((-90, 0, 0, .45, .05, .62), dict(manto=[[(60, 100), (60, 600)], [(150, 250), (165, 640)], [(20, 300), (100, 680)], [(60, 725), (225, 690)]], tunica=[[(220, 80), (210, 170)], [(250, 300), (268, 420)], [(290, 330), (290, 400)], [(275, 520), (275, 570)], [(290, 690), (320, 740)]], pelo=[[(380, 150), (350, 260)], [(440, 130), (420, 210)]], forro=[[(207, 450), (222, 555)]],
          carne=[[(400, 280), (350, 420), (350, 540), (400, 660), (420, 740)], [(450, 400), (450, 560)], [(640, 720), (740, 790), (600, 890)]], lino=[[(540, 640), (490, 780), (470, 870)], [(600, 640), (530, 730)]], roca=[[(60, 850), (280, 850)], [(360, 860), (420, 860)]])),
          ((-60, 10, 0, .45, .05, .62), dict(forro=[[(95, 360), (150, 540)], [(165, 330), (185, 480)]], tunica=[[(240, 300), (260, 520)], [(330, 280), (300, 380)], [(215, 640), (260, 625)]], manto=[[(40, 350), (110, 640)]])),
          ((-75, 15, 0, .2, .05, .6), dict(roca=[[(60, 520), (200, 530)], [(60, 720), (180, 700)], [(100, 835), (160, 840)], [(260, 850), (600, 875)], [(250, 600), (300, 670)], [(325, 640), (345, 660)]], carne=[[(620, 420), (660, 480), (520, 610), (380, 690), (350, 740)], [(640, 530), (540, 640), (440, 690)], [(690, 520), (600, 600), (520, 640)], [(330, 730), (390, 800)], [(350, 700), (405, 770)], [(800, 360), (740, 500), (640, 680), (630, 740)], [(330, 180), (360, 320), (370, 380)]], lino=[[(470, 330), (420, 440), (385, 540)], [(520, 690), (570, 700)], [(415, 555), (435, 580)], [(710, 730), (720, 760)], [(540, 450), (560, 490), (600, 500)]], tunica=[[(220, 255), (240, 290)], [(265, 315), (250, 350)]], manto=[[(60, 100), (100, 250), (150, 350), (40, 395)]])),
          ((-150, 10, 0, .62, .05, .5), dict(manto=[[(100, 100), (100, 500)], [(300, 250), (300, 700)], [(520, 420), (540, 800)], [(420, 250), (480, 340)]], tunica=[[(640, 350), (640, 470)]], carne=[[(680, 310), (760, 280)]])),
          ((-90, 0, 0, .86, -.1, .34), dict(manto=[[(690, 120), (650, 215), (600, 310), (540, 390), (480, 490), (465, 600)]], forro=[[(750, 180), (690, 250), (620, 370), (540, 500), (525, 600), (525, 680)]])),
          ((90, 0, 0, .86, -.08, .34), dict(manto=[[(340, 110), (430, 230), (480, 330), (530, 440), (545, 560), (520, 700)]], forro=[[(290, 150), (370, 240), (430, 340), (480, 430), (490, 540), (480, 650)]])),
          ((-90, 0, 0, .42, .04, .34), dict(tunica=[[(130, 200), (130, 400), (130, 550)], [(190, 230), (205, 300)], [(150, 640), (180, 700)], [(345, 500), (372, 580)]], carne=[[(230, 330), (190, 480), (230, 620)], [(470, 500), (480, 640)]], lino=[[(560, 700), (520, 820)], [(700, 680), (620, 900)], [(860, 740), (900, 780)]])),
          ((-90, 0, -.05, .42, .04, .3), dict(carne=[[(325, 670), (355, 700), (380, 750)], [(300, 640), (330, 720)]])),
          ((-40, 10, -.05, .40, .04, .34), dict(lino=[[(450, 650), (600, 610), (800, 640)], [(430, 800), (560, 720), (700, 780)]])), ((-45, 8, 0, .5, 0, 1.05), dict(carne=[[(695, 640), (705, 680), (712, 690)]])), ((0, 0, 0, .5, 0, 1.05), dict(carne=[[(700, 640), (725, 680), (742, 690)], [(290, 748), (302, 735)]])), ((90, 0, 0, .5, 0, 1.05), dict(carne=[[(395, 650), (405, 695)]])), ((180, 0, 0, .5, 0, 1.05), dict(forro=[[(462, 590), (480, 640), (500, 690)]], manto=[[(615, 680), (627, 686)]])),
          ((0, 0, .058, .878, .058, .2093, .122), dict(carne=[[(655, 540), (600, 600), (535, 625)], [(500, 240), (635, 238)], [(660, 330), (740, 400)], [(780, 300), (775, 350)]], pelo=[[(420, 165), (526, 118), (690, 110)]])), ((50, 0, .058, .878, .058, .2093, .122), dict(carne=[[(840, 625), (870, 600), (905, 570), (945, 590)], [(845, 575), (890, 610), (930, 620)], [(935, 470), (945, 510)]])),
          ((0, 0, .128, .622, .128, .2093, .128), dict(carne=[[(640, 470), (700, 455), (745, 425)], [(560, 330), (720, 260)]])), ((50, 0, .128, .622, .128, .2093, .128), dict(carne=[[(745, 462), (815, 478), (875, 470), (895, 435)]]))]
def desdobla(p):
    # Donde dos retales de la lámina se pisan, un triángulo leería el color del otro: se lleva al texel más cercano que sí es suyo
    d = os.path.join(D, p); L = Lamina(d); h = L.hay; X = L.p[h]; ij = np.argwhere(h)[:, ::-1]; K = cKDTree(X); lado = h.shape[0]
    for i in range(4):
        P, Q, U, I = nivel(d, i); m, c = P[I].mean(1), np.clip((U[I].mean(1) * lado).astype(int), 0, lado - 1); t = np.linalg.norm(P[I][:, 1] - P[I][:, 0], axis=1) + np.linalg.norm(P[I][:, 2] - P[I][:, 0], axis=1); mal = np.where(h[c[:, 1], c[:, 0]] & (np.linalg.norm(L.p[c[:, 1], c[:, 0]] - m, axis=1) > np.maximum(.03, t)))[0]
        if not len(mal): continue
        nu = np.repeat((ij[K.query(m[mal])[1]] + .5) / lado, 3, axis=0); v = I[mal].ravel(); I = I.copy(); I[mal] = len(P) + np.arange(len(v)).reshape(-1, 3); print(p, i, 'triángulos desdoblados', len(mal), 'de', len(I))
        for n, a, b in (('pos', P, P[v]), ('nor', Q, Q[v]), ('uv', U, nu)): np.vstack([a, b]).astype('<f4').tofile(os.path.join(d, f'{n}{i}.bin'))
        I.astype('<u4').tofile(os.path.join(d, f'idx{i}.bin'))
for p in PIEZAS: desdobla(p)
G = [nivel(os.path.join(D, p), 0) for p in PIEZAS]; P = np.vstack([g[0] for g in G]) / ALTO; Q = np.vstack([g[1] for g in G]); n0 = len(G[0][0]); I = np.vstack([G[0][3], G[1][3] + n0]).astype(np.int64)
B, M = puntos(P, Q, I, 2500000); F = {f: Foto(os.path.join(D, 'fotos', f), B, M) for f in ('frente', 'lado', 'espalda')}
def mezcla(X, N, gana=None):
    # Manda la lámina de frente; las otras entran solo donde ella no ve, con el paso estrecho para no doblar los rasgos
    C, W, quien = np.zeros((len(X), 3)), np.zeros(len(X)), np.zeros((len(X), 3))
    for i, (f, o) in enumerate(F.items()):
        c, w = o.color(X, N); w = suave(.15, .6, w)
        if gana is not None: c, w = gana(i, c, w)
        k = w * (1 - W); C += c * k[:, None]; W += k; quien[:, i] = k
    return C / np.maximum(W, 1e-3)[:, None], W, quien
# 1. Zonas, en los vértices de la malla fina
_, a, w = np.unique(P.round(5), axis=0, return_index=True, return_inverse=True); w = w.ravel(); V = P[a]; nn = np.zeros((len(a), 3)); np.add.at(nn, w, Q); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9; n = len(a); C, W, _ = mezcla(V, nn); r, g, b = C.T; x, y, z = V.T; mx, mi = C.max(1), C.min(1); sat = (mx - mi) / np.maximum(mx, .02); tono = (g - b) / np.maximum(mx - mi, .02)
def ovalo(c, d): return (((V - c) / d) ** 2).sum(1) < 1
cabeza = ovalo([.085, .875, -.075], [.085, .115, .10]); cristo = ovalo([.145, .62, .04], [.105, .115, .11]); pecho = ovalo([.04, .735, -.06], [.10, .09, .055]); piedra = (y < .27) | ((z < -.2) & (y < .46))
clases = dict(manto=(b > r + .05) & (b > g + .02), forro=(g > r + .012) & (g > b + .015) & (mx > .22), tunica=(y < .80) & (sat > .38) & (tono < .34) & (mx < .5) & (mx > .10) & ~cristo & ~cabeza, carne=(mx > .6) & (sat > .18) & (r > g + .06) & (tono > .25) & ~pecho, lino=(mx > .34) & (mx < .64) & (sat > .14) & (sat < .36) & (tono > .42) & (y < .6) & (z > -.15) & ~cristo, roca=piedra & (mx < .33) & (sat < .5) & (tono > .2), pelo=(cabeza | cristo) & (mx < .42) & (sat > .25) & (tono > .25), metal=pecho & (mx > .42) & (tono > .3) & (g < r + .005))
e = np.vstack([w[I][:, [0, 1]], w[I][:, [1, 2]], w[I][:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); e = e[e[:, 0] != e[:, 1]]; d = V[e[:, 1]] - V[e[:, 0]]; l = np.linalg.norm(d, axis=1) + 1e-6; hondo = np.einsum('ij,ij->i', nn[e[:, 1]] - nn[e[:, 0]], d) / l; dc = np.linalg.norm(C[e[:, 1]] - C[e[:, 0]], axis=1) * np.minimum(W[e[:, 0]], W[e[:, 1]])
k = np.exp(-16 * np.maximum(0, -hondo) - 14 * dc) / (1 + l / .003) + 1e-5; A = coo_matrix((np.r_[k, k], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr(); S = np.stack([clases[q] * 1. for q in ZONAS], 1); s = S.sum(1); R = S / np.maximum(s, 1)[:, None]; peso = .12 * W * (s == 1)
arbol = cKDTree(V)
for v, t in TRAZOS:
    for q, lineas in t.items():
        for L in lineas:
            pix = np.vstack([np.linspace(L[i], L[i + 1], max(2, int(np.hypot(*np.subtract(L[i + 1], L[i])) / 12))) for i in range(len(L) - 1)]); cae = I if len(v) < 7 else I[np.linalg.norm(P[I].mean(1) - np.array(v[2:5]), axis=1) < v[6]]; m = marca(P, Q, cae, v[:6], pix, 960); j = np.unique(np.concatenate(list(arbol.query_ball_point(m, .005)) + [arbol.query(m)[1]]).astype(int)); cerca = np.unique(np.concatenate(list(arbol.query_ball_point(m, .013 if len(v) > 6 else .008))).astype(int)); cerca = cerca[(peso[cerca] < 1) & (R[cerca].argmax(1) != ZONAS.index(q))]; peso[cerca] = 0; R[j] = 0; R[j, ZONAS.index(q)] = 1; peso[j] = 3   # alrededor de un trazo no opina el color
print('semillas', {q: int(((R[:, i] > 0) & (peso > .02)).sum()) for i, q in enumerate(ZONAS)}); pc = pecho & (W > .5); print('pecho', pecho.sum(), pc.sum(), V[pecho].min(0), V[pecho].max(0), np.percentile(z[pecho], [5, 50, 95]), C[pc][::400].round(2).tolist()[:30]) if '-v' in sys.argv else None
Lp = diags(np.asarray(A.sum(1)).ravel()) - A + diags(peso + 1e-8); pre = diags(1 / Lp.diagonal())
with ThreadPoolExecutor(4) as T: X = np.stack(list(T.map(lambda c: cg(Lp, peso * R[:, c], rtol=1e-4, maxiter=900, M=pre)[0], range(len(ZONAS)))), 1)
Z = X.argmax(1)
for _ in range(3):
    igual = Z[e[:, 0]] == Z[e[:, 1]]; _, gr = connected_components(coo_matrix((np.ones(igual.sum()), e[igual].T), shape=(n, n)), directed=False); chica = np.bincount(gr)[gr] < 130; f = np.zeros((gr.max() + 1, len(ZONAS))); t = e[~igual]; np.add.at(f, (gr[t[:, 0]], Z[t[:, 1]]), 1); np.add.at(f, (gr[t[:, 1]], Z[t[:, 0]]), 1); Z = np.where(chica & (f[gr].sum(1) > 0), f[gr].argmax(1), Z)
X = np.where((Z != X.argmax(1))[:, None], np.eye(len(ZONAS))[Z], X / np.maximum(X.sum(1, keepdims=True), 1e-9)); np.savez(os.path.join(D, 'zonas.npz'), V=V, Z=Z)
# 2. Tono de cada zona y cuánto se aparta cada lámina de la de frente
luz = lambda c: c @ LUZ; med = np.zeros((len(ZONAS), 3)); gan = np.ones((3, len(ZONAS), 3)); suelto = [o.color(V, nn) for o in F.values()]
for q in range(len(ZONAS)):
    ms = [np.median(c[(Z == q) & (w_ > .5)], 0) if ((Z == q) & (w_ > .5)).sum() > 60 else None for c, w_ in suelto]; med[q] = next(m for m in ms if m is not None)
    for i in range(3):
        if ms[i] is not None: gan[i, q] = np.clip(med[q] / np.maximum(ms[i], .02), .7, 1.4)
ENGANA = cKDTree(marca(P, Q, I[np.linalg.norm(P[I].mean(1) - np.array([.058, .878, .058]), axis=1) < .122], (50, 0, .058, .878, .058, .2093), [(842, 625), (850, 600), (870, 575), (890, 610), (900, 590), (930, 575), (930, 620)], 960).tolist() + marca(P, Q, I, (0, 0, 0, .5, 0, 1.05), [(285, 760), (290, 748), (302, 735), (312, 745), (300, 758)], 960).tolist() + marca(P, Q, I, (-20, 10, -.13, .27, .22, .4), [(320, 625), (345, 620), (370, 620), (395, 620), (330, 645), (360, 645), (385, 640)], 960).tolist() + marca(P, Q, I, (-90, 0, -.05, .42, .04, .3), [(340, 685), (355, 700), (365, 725)], 960).tolist())   # aquí la lámina de frente trae la sombra de la capucha, y bajo la rodilla, el color del lienzo
croma = lambda c: c / np.maximum(c.sum(-1, keepdims=True), .06)
# Cuánta luz propia de la foto se queda (la del juego se suma después) y cuánto color ajeno se admite en cada zona
FUERZA = dict(manto=.8, forro=.8, tunica=.8, carne=.9, lino=.8, roca=.85, pelo=.9, metal=.85); AJENO = dict(manto=.11, forro=.075, tunica=.15, carne=.16, lino=.09, roca=.12, pelo=.22, metal=.13)
fu, aj = np.array([FUERZA[q] for q in ZONAS]), np.array([AJENO[q] for q in ZONAS])
def ruido(p, f, s=0):
    r = np.random.default_rng(s); d = r.normal(size=(14, 3)) * f; o = r.random(14) * 6.28; return np.sin(p @ d.T + o).mean(1) * 1.6
VX = X
def pinta_pieza(p):
    L = Lamina(os.path.join(D, p)); h = L.hay; X, N3 = L.p[h].astype(float) / ALTO, L.n[h].astype(float); N3 /= np.linalg.norm(N3, axis=1)[:, None] + 1e-9; dd, j = arbol.query(X, k=9 if p == 'caras' else 28, workers=4); pe = 1 / (dd + 1e-3) ** 2 if p == 'caras' else np.exp(-(dd / np.maximum(.0035, dd[:, 3:4])) ** 2) * (.02 + np.einsum('ij,ikj->ik', N3, nn[j]).clip(0) ** 4); q = (VX[j] * pe[..., None]).sum(1).argmax(1); m = med[q]   # el corte entre zonas sigue el rincón, no los triángulos
    def gana(i, c, w):
        c = np.clip(c * gan[i][q], 0, 1.2); w = w if i else w * np.maximum(suave(.014, .024, ENGANA.query(X, distance_upper_bound=.05)[0].clip(0, 1)), q != 3); f = np.abs(croma(c) - croma(m)).sum(1); osc = luz(c) < .10; w = w * np.where((p == 'cuerpo') & (q == 3), suave(.22, .42, luz(c) / luz(m)), 1); return c, w * np.where(osc & (q != 6), .6, 1) * (1 - np.where((p == 'caras') & np.isin(q, (3, 6, 7)), .15, 1) * suave(aj[q] * 1.4, aj[q] * 2.2, np.where(osc, f * .5, f))) * (1 - np.isin(q, (3, 6)) * suave(-.15, -.05, (c[:, 1] - c[:, 0]) / np.maximum(c[:, 1], .02)))
    c, w, _ = mezcla(X, N3, gana); r = luz(c) / luz(m); alto = suave(1.15, 1.9, r)[:, None] * (q != 7)[:, None]; r2 = np.where(r > 1, 1 + .30 * np.tanh((r - 1) / .30), np.maximum(r, .12)) ** np.where((q == 3) & (r < 1), .7, fu[q]); tinta = c / np.maximum(luz(c), .02)[:, None]; tm = m / luz(m)[:, None]; c = (tinta * (1 - alto) + tm * alto) * (luz(m) * r2)[:, None]
    # Lo que no se ve: el color liso de su zona alrededor y, lejos, el de la zona entera con la hondura de los pliegues
    lleno = np.zeros((len(X), 3)); cerca = np.zeros(len(X))
    for i in range(len(ZONAS)):
        k = q == i; s = np.where(k & (w > .85))[0]; f = np.where(k & (w < .995))[0]
        if not len(f): continue
        lleno[f] = med[i]
        if len(s) < 50: continue
        s = s[::max(1, len(s) // 60000)]; dk, jk = cKDTree(X[s]).query(X[f], k=24, workers=4); wk = np.exp(-(dk / (dk[:, :1] + .006)) ** 2); lleno[f] = (c[s][jk] * wk[..., None]).sum(1) / wk.sum(1)[:, None]; cerca[f] = np.exp(-dk[:, 0] / .035)
    base = m * .97; lleno = lleno * cerca[:, None] + base * (1 - cerca)[:, None]; veta = np.zeros(len(X)); ro = q == 5; veta[ro] = -.16 + .16 * ruido(X[ro] * [1, .35, 1], 420, 1) + .10 * ruido(X[ro], 60, 2); te = np.isin(q, (0, 1, 2, 4)); veta[te] = .035 * ruido(X[te], 120, 3); pl = q == 6; veta[pl] = .10 * ruido(X[pl], 330, 4); lleno *= (1 + veta * (1 - cerca * .5))[:, None]
    ww = suave(.05, .95, w)[:, None]; L.C[h] = np.clip(c * ww + lleno * (1 - ww), 0, 1); print(p, 'visto', (w > .5).mean().round(2)); L.guarda(D, 'tripo-piedad' + ('-cara' if p == 'caras' else '')); return p
for p in PIEZAS: pinta_pieza(p)
