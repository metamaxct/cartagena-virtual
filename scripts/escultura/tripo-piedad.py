# La Piedad: un solo grupo, con los cuellos y el pelo de la propia talla; de las dos cabezas generadas aparte solo se toma la máscara del rostro, fundida punto a punto con el grupo.
#   python scripts/escultura/tripo-piedad.py .talla/tripo-piedad2 .talla/tripo-piedad      (después de tripo-blender.py con cuerpo; las cabezas, cara y cristo, están en la segunda carpeta)
import sys, os
from tripo_zonas import *
D, O = sys.argv[1:3]; pieza = lambda c: os.path.join(D, c); vieja = lambda c: os.path.join(O, c); G = [nivel(pieza('cuerpo'), i) for i in range(4)]; P, Q, U, I = G[0]
# ---------- materias: trazos dados a mano sobre vistas rectas de 840 puntos (acimut, elevación, centro, ancho); el color de Tripo solo ayuda donde es claro ----------
VISTAS = [(0, 0, 0, .8, 0, 1.65), (0, 50, 0, .75, .05, 1.5), (-50, 5, 0, .8, 0, 1.65), (55, 5, 0, .8, 0, 1.65), (0, 0, .06, 1.28, 0, .6), (-90, 10, 0, .8, 0, 1.65), (90, 10, 0, .8, 0, 1.65), (25, 40, .15, 1.0, .1, .7), (0, 0, .10, 1.32, 0, .42), (30, -5, .10, 1.32, 0, .42), (-30, -20, .10, 1.32, 0, .42), (180, 20, 0, .8, 0, 1.65), (-25, 35, .17, 1.09, .1, .36), (60, 20, .17, 1.09, .1, .36)]
TRAZOS = {
  'carne': '12:93,573 200,560 260,520|0:440,330 530,350 470,425 420,400|0:400,350 340,385 292,440 285,470|0:575,330 603,440 608,570|0:290,520 250,620 205,705|0:370,530 310,610 240,690 200,750|1:420,325 360,330 290,420 265,470|1:470,400 440,470|1:330,550 260,620|1:360,620 300,680|2:480,330 560,340|2:400,345 387,400 392,470|2:450,500 480,540 400,650 350,730|2:550,530 440,680 430,760|3:470,360 490,440 480,540 455,590|3:380,370 340,410|3:200,520 280,505|3:225,580 205,680 145,735|5:420,340 450,430 500,480|5:560,520 620,560 560,650 510,730|5:640,560 590,700|6:360,380 385,480 345,590|7:100,440 200,390 280,340|7:300,500 400,450|7:640,520 670,700|4:560,700 540,730|4:440,740 480,760',
  'carneV': '8:275,250 265,330|9:655,290 650,340|0:250,240 285,268|0:560,265 580,280|3:470,300 525,303|3:430,285 450,295|3:230,240 300,250|5:470,290 510,270|6:400,300 440,310|7:680,335 600,355 565,385|8:400,330 330,380 330,440|8:560,300 520,380|9:480,300 560,340|9:470,440 540,440|10:200,420 330,440|3:308,262 342,274|4:690,640 760,690|4:700,720 760,740|6:350,290 390,300',
  'manto': '11:445,447 420,400|5:400,430 445,500|3:245,590 250,640|8:250,200 300,165 360,137 460,117 530,86 600,165 648,232|11:457,284 495,451|11:300,200 360,420|11:560,300 540,420|5:250,254 250,400|5:311,360|2:330,640 345,655|5:440,600 455,680|0:440,50 410,110 375,160|0:605,240 620,300|0:660,560 665,640|0:310,425 345,415|1:470,60|1:560,120 600,150|1:570,180 595,240|1:640,230|1:345,430 330,470|2:300,170 250,300 232,400|2:290,240 270,360|2:330,470 320,560 312,640|2:390,540 380,600|2:425,210 450,250|3:520,60 560,150 600,250 600,380|3:540,195 565,260|3:560,480 560,580 565,660|4:450,60 600,90|4:380,90 300,230 250,340|4:180,390 100,480|5:330,80 270,220 260,380 245,420|5:300,170 290,250|5:400,430 420,560 455,650|5:350,60|6:520,100 560,250 580,400|6:510,220 520,300 510,420|6:470,560 455,680|7:590,60 600,150|7:680,80 690,180 660,250|7:60,520 100,560|7:720,150|8:450,40 560,50|8:200,120 130,330|8:620,130|9:450,40 600,60 700,140|10:200,60 330,60|7:760,620 740,560',
  'forro': '5:350,390 400,410|2:362,415 350,440 372,452|7:195,300 215,330|7:690,520 690,600|7:720,640 700,700|3:530,460 525,500|8:590,250 625,250|8:560,300 610,340 545,470|9:700,280 760,280|10:60,330 110,340|0:300,370 325,340|0:520,115|0:615,350 622,410|0:628,560 632,620|1:310,350 290,370|1:640,310 650,380|2:320,395 290,415|2:270,400|3:555,330 558,420|3:540,520 525,600|4:330,290 350,200|4:600,280 590,330|6:450,340 455,420|6:415,560 420,600|7:740,330 750,500|7:160,310 110,320|7:120,270|8:190,330 200,450|8:570,330 540,450|9:340,330 350,460|9:690,330 700,440|9:760,270|10:290,430',
  'tunica': '12:160,275 190,350 170,400 135,420|12:184,330 155,375|2:345,350 362,372|0:322,655 350,665|7:270,285 300,270|0:340,650 440,658|0:590,620 600,648|7:270,220 250,270|3:510,380 500,440|5:500,570 495,620|0:370,210 430,240 340,280|0:540,440 530,540 520,640|0:400,610 450,640|0:310,305|1:440,265 480,258|1:540,500 530,620|1:340,200 260,290|1:420,190 500,200|1:430,660|2:520,600 530,660|2:590,440 600,560 590,640|2:300,290 325,325|2:330,210 400,220|2:390,345 370,330|2:470,640|3:490,220 500,260|3:400,470 380,560 420,640|3:290,600 300,640|3:365,280|3:520,335 505,375|4:200,500 420,600|4:100,560 80,680|5:340,220 350,290 390,330|6:470,240 470,285|6:320,480 300,600|6:430,265|7:700,385|7:320,240 300,300|7:620,445 610,420|7:440,650 480,800|7:200,60 100,160|7:480,100|8:150,720 400,720|7:235,300',
  'panuelo': '8:400,178 470,165 560,170 590,205|9:440,190 560,150 640,205|8:430,165 520,150|0:400,185 440,190 480,178|4:260,430 360,470 500,440|3:470,178 500,188|8:150,560 300,600 440,590|8:260,540 420,520|10:250,560 100,560',
  'lino': '0:350,450 420,470 470,462|0:470,525 470,575|1:330,500 420,530 480,510|1:480,560 480,590|2:450,450 520,480 560,470|2:500,500 540,500|2:555,540 555,580|3:290,490 340,520|3:350,560|3:270,450 330,480|5:530,440 560,480|6:270,460|7:60,680 160,760|7:300,780',
  'pelo': '9:470,715 500,765|8:700,715 725,750|0:565,200 572,230|0:543,300|0:487,225|1:520,260 560,270|1:500,310|1:590,300|2:490,220 530,190|2:480,250|2:580,280|3:420,215 460,230 480,255|3:445,315 470,328 498,340|5:460,190 440,230|5:490,170|6:360,230 400,260|7:420,210 560,240|7:380,270 370,300|7:480,470 500,480|7:460,465',
  'roca': '11:300,560 380,590 460,590 540,560|11:439,568 400,560|11:538,568 546,690|2:335,695 325,715|11:366,557 380,760|11:260,650 480,650|11:300,500 480,500|2:300,700 315,730|5:430,710|6:640,500 650,700|0:230,470 215,560|0:150,790 680,800|0:420,700 560,700|0:655,470 660,500 650,580|0:300,690 600,680|1:200,330 190,450|1:680,280 690,350|1:200,650|1:300,740 600,760|1:700,600|2:200,470 220,600 220,760|2:220,445 280,455|2:270,620 290,600|2:280,680|2:520,700 680,740|2:480,760|3:630,480 640,640 620,780|3:640,440 690,440|3:200,720 400,760|3:480,700|5:230,460 250,700|5:210,420 300,470|5:360,620 380,720|6:580,520 600,700 560,800|6:580,460 620,440|6:230,690 400,720|5:640,680',
  'cuero': '0:528,662 552,662|3:345,685 370,678' }
def trazos():
    B, _ = puntos(P, Q, I, 1500000); s = {}; m = {}
    for q, t in TRAZOS.items():
        l = []
        for x in t.split('|'):
            v, p = x.split(':'); v = int(v)
            if v not in m: az, el, cx, cy, cz, e = VISTAS[v]; a, b = np.radians(az), np.radians(el); f = np.array([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)]); u = np.array([np.cos(a), 0, -np.sin(a)]); X = B - np.array([cx, cy, cz]); i, j = ((X @ u / e + .5) * 840).astype(int), ((.5 - X @ np.cross(f, u) / e) * 840).astype(int); k = (i >= 0) & (i < 840) & (j >= 0) & (j < 840); z = np.where(k, X @ f, -9); h = np.full((840, 840), -1); o = np.argsort(z); o = o[k[o]]; h[j[o], i[o]] = o; m[v] = h
            c = np.array([[float(w) for w in r.split(',')] for r in p.split()]); c = c if len(c) == 1 else np.concatenate([np.linspace(c[n], c[n + 1], 30) for n in range(len(c) - 1)]); r = m[v][c[:, 1].round().astype(int), c[:, 0].round().astype(int)]; l.append(B[r[r >= 0]])
        s[q] = np.concatenate(l)
    return s
T0 = trazos(); clases = { q: (lambda M, S, t, C, X: 0 * M) for q in TRAZOS }
clases['tunica'] = lambda M, S, t, C, X: (C[:, 0] > C[:, 1] * 1.55) * (t < .35) * (S > .42) * .6
clases['forro'] = lambda M, S, t, C, X: (C[:, 1] > C[:, 0] * 1.04) * (C[:, 1] > C[:, 2] * 1.35) * (M < .55) * (X[:, 1] < 1.25) * .6
nom, z, peso = zonas(pieza('cuerpo'), clases, lambda p, n: { q: cKDTree(s).query(p)[0] < .008 for q, s in T0.items() }, dureza=14, fe=.004, isla=120);
_, vec = cKDTree(P).query(P, k=9)
for _ in range(4): peso = peso[vec].mean(1)   # las lindes, sin dientes
if len(sys.argv) > 3 and sys.argv[3] == 'zonas':
    L = Lamina(pieza('cuerpo')); h = L.hay; j = cKDTree(np.hstack([P, Q * .004])).query(np.hstack([L.p[h], L.n[h] * .004]))[1]; pal = np.array([[.95, .75, .6], [.1, .3, .9], [.2, .8, .2], [.8, .1, .1], [.95, .95, .2], [1, 1, 1], [.3, .15, .05], [.5, .5, .5], [1, .5, 0], [1, .5, .7]]); L.C[h] = pal[z[j]]; Image.fromarray((np.clip(L.C[tuple(distance_transform_edt(~h, return_distances=False, return_indices=True))], 0, 1) * 255).astype(np.uint8)).save(sys.argv[4]); sys.exit()
# ---------- las máscaras: sitio y tamaño por los rasgos y, luego, cara con cara ----------
FRENTE = (0, 0, 0, .22, 0, .42)
def encara(c, pa, vista, pb, w, alto):
    a = nivel(vieja(c), 0); k, R, t = lleva(marca(a[0], a[1], a[3], FRENTE, pa), marca(P, Q, I, vista, pb), w); s = (a[0][:, 1] > .145) & (a[0][:, 1] < alto) & (np.abs(a[0][:, 0]) < .06) & (a[0][:, 2] > .02); b = np.linalg.norm(P - (k * a[0][s] @ R.T + t).mean(0), axis=1) < .16 * k
    k, R, t, e = encaja(a[0][s], a[1][s], P[b], Q[b], (k, R, t), 40); print(c, 'tamaño', round(k, 3), 'error', round(e, 4)); return k, R, t
EV = encara('cara', [(420, 455), (420, 340), (420, 570), (295, 420), (545, 420), (420, 235)], (30, -5, .10, 1.32, 0, .42), [(527, 383), (528, 235), (503, 458), (425, 330), (655, 310), (530, 125)], [1, 1, .6, .6, .6, .5], .31)
EC = encara('cristo', [(355, 325), (420, 398), (400, 570), (545, 350), (300, 345), (420, 205)], (-25, 35, .17, 1.09, .1, .32), [(500, 335), (583, 437), (490, 575), (735, 270), (388, 300), (600, 100)], [1, 1, 1, .5, .5, .5], .33)
suya = lambda X, E: (X - E[2]) @ E[1] / E[0]
# Borde de cada máscara en el sistema de su cabeza: positivo dentro, en metros. La de la Virgen acaba bajo la toca y la de Cristo, dentro del pelo y bajo la barba
def ovalV(q): x, y, zz = np.moveaxis(q, -1, 0); arriba = y > .215; return np.where(zz > -.01, (1 - np.hypot(x / .066, (y - .215) / np.where(arriba, .082, .083))) * .07, -.05)
def ovalC(q): x, y, zz = np.moveaxis(q, -1, 0); arriba = y > .24; return np.where(zz > -.005 + .25 * np.maximum(0, .165 - y), (1 - np.hypot(x / .070, (y - .24) / np.where(arriba, .100, .118))) * .07, -.05)
CARAS = (('cara', EV, ovalV, 'panuelo'), ('cristo', EC, ovalC, 'pelo'))
# Dos retoques por sitio: la carne del hombro es del Hijo, y la toca llena el hueco entre la frente y el velo
def pasa(k, de, a): c, d = nom.index(de), nom.index(a); peso[k, d] += peso[k, c]; peso[k, c] = 0
pasa((P[:, 0] > -.2) & (P[:, 0] < .16) & (P[:, 1] < 1.2), 'carneV', 'carne'); q = suya(P, EV); k = (np.abs(q[:, 0]) < .072) & (q[:, 1] > .25) & (q[:, 1] < .305) & (q[:, 2] > .0)
for c in ('manto', 'forro'): pasa(k, c, 'panuelo')
# ---------- color ----------
CARNE_C, CARNE_V = np.array([.64, .562, .478]), np.array([.71, .56, .465])
L = Lamina(pieza('cuerpo')); T = pinta(L, pieza('cuerpo'), nom, peso, { 'carne': (CARNE_C, .5, .45, 0), 'carneV': (CARNE_V, .4, .45, 0), 'manto': ([.045, .115, .165], .9, .7, 0), 'forro': ([.085, .125, .055], .6, .7, 0), 'tunica': ([.245, .045, .060], .9, .7, 0), 'panuelo': ([.66, .60, .45], .8, .5, 0), 'lino': ([.63, .58, .48], .8, 1.2, 0), 'pelo': ([.150, .090, .062], .9, .9, 0), 'roca': ([.20, .165, .135], .9, .5, 0), 'cuero': ([.20, .12, .07], .7, .5, 0) })
en = lambda q: T == nom.index(q); p = L.p.reshape(-1, 3); forma = L.p.shape[:2]; qv, qc = suya(L.p, EV), suya(L.p, EC)
# Vetas de la tela y de la piel, para que ninguna zona quede plana
x, y, zz = np.moveaxis(L.p, -1, 0); nube = np.sin(x * 23 + 3 * np.sin(y * 17)) * np.sin(y * 29 + 2 * np.sin(zz * 19 + x * 7)); fina = np.sin(x * 71 + 4 * np.sin(zz * 37)) * np.sin(y * 83 + 3 * np.sin(x * 41)); piel = difuso(en('carne') | en('carneV'), 1)[..., None]
L.C = L.C * (1 + piel * (nube[..., None] * np.array([.035, .015, .0]) + fina[..., None] * np.array([.018, .022, .026])) + (1 - piel) * (nube * .05 + fina * .035)[..., None])
# Mechones: rayas que bajan de la coronilla
a = np.arctan2(qc[..., 0], qc[..., 2] + .02); hebra = np.sin(a * 46 + 5 * np.sin(qc[..., 1] * 26 + 2 * a)) * .6 + np.sin(a * 121 + 7 * np.sin(qc[..., 1] * 31 + a)) * .4; L.C = L.C * (1 + difuso(en('pelo'), 1) * hebra * .26)[..., None]
# Junto a cada máscara, la talla toma el color que la máscara tiene en su borde: no hay salto de tono en la costura
LM = {c: Lamina(vieja(c)) for c, *_ in CARAS}
for c, n in (('cara', 'tripo-piedad-cara'), ('cristo', 'tripo-piedad-cristo')): LM[c].C = np.asarray(Image.open(os.path.join(O, n + '.png')).convert('RGB')).astype(np.float32) / 255 * (np.array([1.045, 1, .97]) if c == 'cristo' else 1)
for c, E, oval, borde in CARAS:
    M = LM[c]; b = M.hay & (np.abs(oval(M.p)) < .006); b[::1, 1::2] = False; K = cKDTree(M.p[b]); col = M.C[b]; q = suya(L.p, E); f = oval(q); k = L.hay & (f > -.035) & (np.linalg.norm(q - np.array([0, .23, 0]), axis=-1) < .2) & (en('carne') | en('carneV') | en('pelo')); d, j = K.query(q[k], k=24); w = 1 / np.maximum(d, .004); w /= w.sum(1, keepdims=True); nuevo = (col[j] * w[..., None]).sum(1); oscuro = nuevo @ LUZ < .30; igual = np.where(en('pelo')[k], oscuro, ~oscuro); a = (suave(-.035, -.004, f[k]) * igual)[:, None]; L.C[k] = L.C[k] * (1 - a) + nuevo * a
L.guarda(D, 'tripo-piedad')
for c, n in (('cara', 'tripo-piedad-cara'), ('cristo', 'tripo-piedad-cristo')): LM[c].guarda(D, n)
# ---------- montaje: cada máscara baja a la talla en su borde y la talla se hunde bajo ella ----------
for i in range(4):
    P, Q, U, I = G[i]; S = Suelo(P, Q, I); P2 = P.copy(); sobra = np.zeros(len(P), bool)
    for c, E, oval, borde in CARAS:
        q = suya(P, E); f = np.where((np.linalg.norm(q - np.array([0, .23, .03]), axis=1) < .16) & ((Q @ E[1])[:, 2] > -.35), oval(q), -1); h = suave(-.001, .009, f); P2 -= Q * (h * .016)[:, None]
        a, b, u, t = nivel(vieja(c), i); g = oval(a); a2, t2 = corta(a, t, g); X = E[0] * a2 @ E[1].T + E[2]; N2 = b @ E[1].T; h, lejos, n = S.mide(X); g = oval(a2); w = suave(0, .016, g)
        # En el borde se posa sobre la talla (dos décimas por encima); hacia dentro recupera su relieve
        Y = X - n * ((h - .0010) * (1 - w) * (np.abs(h) < .05))[:, None]; N2 = n * (1 - w)[:, None] + N2 * w[:, None]; N2 /= np.maximum(np.linalg.norm(N2, axis=1), 1e-9)[:, None]; escribe(pieza(c + '-puesto'), i, Y, N2, u, t2)
    escribe(pieza('cuerpo-puesto'), i, P2, Q, U, I)
