"""Relieve, orillas y casas de la bahía de Portmán para la maqueta `bahia`.
Lee raw/bahia/ (MDT05 del IGN, OpenStreetMap y edificios del Catastro INSPIRE) y escribe src/diorama/bahia-relieve.js.
Las orillas de 1957 y 1997 se midieron sobre las ortofotos del IGN; las de 1972, 1978 y 1987 y las isóbatas, sobre la figura 2 de
Manteca, López García, Oyarzun y Carmona (2014), ajustada a la costa de hoy. Metros; x al este, z al sur; origen 37,5840 N 0,8500 O."""
import base64, glob, json, math, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import LinearNDInterpolator
R = Path(__file__).parent.parent; RAW = R / 'raw/bahia'; sys.path.insert(0, str(RAW))
from utm import utm
LA0, LO0 = 37.5840, -0.8500; K = 111320 * math.cos(math.radians(LA0)); X0, X1, Z0, Z1 = -800, 900, -880, 720
ll = lambda la, lo: ((lo - LO0) * K, (LA0 - la) * 110950)
# ---------- la figura del estudio: píxeles (a 3×) → metros, con el giro y la escala del ajuste ----------
AJ = dict(A=(4.965, 284.153, 173.663, -0.123), B1=(5.483, 255.925, 164.341, -0.126), B2=(5.429, 256.897, 164.225, -0.126), B3=(5.451, 256.723, 164.855, -0.124))
def fig(k, pts, dx=0):
    s, tx, ty, r = AJ[k]; c, e = math.cos(r), math.sin(r); o = []
    for u, v in pts: a, b = (u - dx) / 3 - tx, v / 3 - ty; o.append((500 + s * (a * c + b * e), 560 + s * (-a * e + b * c)))
    return o
P = lambda pts, x0, z0, k: [(x0 + k * u, z0 + k * v) for u, v in pts]
osm = json.loads((RAW / 'osm.json').read_text(encoding='utf-8'))['elements']
costa = [[ll(p['lat'], p['lon']) for p in e['geometry']] for e in osm if e['tags'].get('natural') == 'coastline']
# une los tramos de costa
cad = costa.pop(0)
while costa:
    for i, c in enumerate(costa):
        if math.dist(cad[-1], c[0]) < 1: cad += c[1:]; costa.pop(i); break
        if math.dist(cad[0], c[-1]) < 1: cad = c[:-1] + cad; costa.pop(i); break
    else: break
if cad[0][0] > cad[-1][0]: cad = cad[::-1]
i_o = min(range(len(cad)), key=lambda i: math.dist(cad[i], (-290, 250))); i_e = min(range(len(cad)), key=lambda i: math.dist(cad[i], (558, 385)))
oeste, este = [p for p in cad[: i_o + 1] if p[0] > X0 - 200], [p for p in cad[i_e:] if p[0] < X1 + 200]
print('costa', len(cad), 'oeste', oeste[-1], 'este', este[0])
c56 = lambda pts: P(pts, -560, -880, 1120 / 1500); o56 = lambda pts: P(pts, -800, -880, 3.2)
ladera = [*reversed(o56([(137, 325), (135, 290), (131, 262)])), ] # se recorre de sur a norte más abajo
sube = [(-291, 236), (-318, 190), *o56([(137, 322), (135, 290), (131, 264)]), *c56([(222, 1150), (225, 1075), (262, 1040)])]
MUELLE = c56([(262, 1040), (297, 1112), (328, 1102), (287, 962)])
arco = c56([(262, 918), (235, 880), (245, 850), (290, 805), (340, 765), (400, 715), (470, 680), (540, 655), (620, 635), (700, 628), (790, 625), (865, 615), (900, 610), (960, 600), (1020, 598), (1070, 605), (1130, 625), (1200, 650), (1260, 690), (1320, 725), (1370, 755), (1420, 790), (1470, 830)]) + o56([(482, 224), (500, 246), (510, 271), (513, 300), (510, 326), (503, 345)])
saco = [(742, 268), (700, 296), (655, 318), (606, 300), (575, 320), (560, 350)]
C = {1957: oeste + sube + MUELLE[1:] + arco + saco + este}
en56 = lambda p: p
pesado = lambda pts: pts
borde_o = lambda z: [p for p in oeste if p[1] > z]
C[1972] = [p for p in oeste if p[0] < -760] + fig('A', [(185, 597), (240, 603), (315, 597), (357, 565), (400, 540), (440, 470), (480, 400), (520, 335), (540, 285), (540, 210), (530, 190), (480, 187), (475, 140), (490, 105), (520, 80), (575, 73), (582, 103), (640, 103), (700, 118), (770, 140), (830, 172), (880, 205), (935, 245), (945, 290), (938, 345)]) + saco[2:] + este
C[1978] = [p for p in oeste if p[0] < -850] + fig('B2', [(985, 578), (1060, 575), (1130, 555), (1200, 525), (1260, 505), (1310, 475), (1350, 440), (1400, 385), (1440, 330), (1490, 265), (1530, 215), (1560, 190), (1585, 165), (1600, 157), (1640, 160), (1690, 157), (1740, 180), (1790, 205), (1825, 240), (1850, 265), (1862, 300), (1858, 330)], 960) + saco[1:] + este
C[1987] = [p for p in oeste if p[1] > 345 or p[0] < -400] + fig('B3', [(1300, 440), (1350, 415), (1400, 385), (1450, 355), (1490, 335), (1540, 325), (1600, 318), (1640, 320), (1690, 335), (1730, 352), (1752, 372)], 960) + este
C[1997] = oeste[:-2] + P([(300, 985), (345, 970), (450, 950), (560, 942), (720, 948), (850, 970), (950, 1000), (1050, 1040), (1092, 1062), (1085, 1100), (1100, 1095), (1180, 1030)], -560, -700, 1460 / 1500) + este
C[2026] = [p for p in cad if X0 - 200 < p[0] < X1 + 200]
def area(c):
    p = np.array(c + [(X1 + 200, -3000), (X0 - 200, -3000)]); x, y = p.T; return abs(np.sum(x * np.roll(y, -1) - y * np.roll(x, -1))) / 2
for a in C: print(a, len(C[a]), 'ha ganadas', round((area(C[a]) - area(C[1957])) / 1e4, 1))
for x in (-150, 100, 350): 
    def corta(c): return max((a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) for a, b in zip(c, c[1:]) if (a[0] - x) * (b[0] - x) < 0), default=None)
    print('avance en x', x, [round(corta(C[a]) - corta(C[1957])) for a in C])
# ---------- relieve ----------
im = Image.open(RAW / 'mdt.tif'); D = np.array(im).astype(float); px = im.tag_v2[33550][0]; py = im.tag_v2[33550][1]; lo, la = im.tag_v2[33922][3:5]
xs, zs = np.arange(X0, X1 + 1, 10), np.arange(Z0, Z1 + 1, 10); XX, ZZ = np.meshgrid(xs, zs)
D = nd.gaussian_filter(D, 1.3); A = nd.map_coordinates(D, [(la - (LA0 - ZZ / 110950)) / py - .5, ((LO0 + XX / K) - lo) / px - .5], order=1, mode='nearest')
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
im2 = Image.open(RAW / 'mdt25.tif'); D2 = nd.gaussian_filter(np.array(im2).astype(float), 1.2); px2, py2 = im2.tag_v2[33550][0], im2.tag_v2[33550][1]; lo2, la2 = im2.tag_v2[33922][3:5]
lx, lz = np.arange(-6000, 6001, 100), np.arange(-6000, 4001, 100); LX, LZ = np.meshgrid(lx, lz); LE = nd.map_coordinates(D2, [(la2 - (LA0 - LZ / 110950)) / py2 - .5, ((LO0 + LX / K) - lo2) / px2 - .5], order=1, mode='nearest')
print('lejos', LE.max())
# ---------- fondos ----------
iso = lambda k, d, dx=0: [(x, z, h) for h, l in d.items() for pts in l for x, z in densa(fig(k, pts, dx))]
def densa(p, paso=25):
    o = []
    for a, b in zip(p, p[1:]):
        n = max(1, int(math.dist(a, b) / paso)); o += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
    return o + [p[-1]]
I57 = {5: [[(287, 200), (360, 168), (420, 162), (520, 163), (605, 168), (690, 212), (760, 262), (810, 302), (850, 340), (855, 368)]], 10: [[(328, 372), (318, 330), (335, 285), (370, 256), (420, 248), (510, 260), (580, 288), (680, 318), (780, 355), (745, 400), (738, 460), (752, 517)]], 15: [[(345, 400), (355, 360), (378, 338), (420, 342), (510, 373), (575, 392), (650, 415), (690, 455), (715, 515), (715, 545), (750, 595), (815, 652)]], 20: [[(40, 582), (120, 545), (240, 522), (310, 480), (345, 435), (375, 420), (430, 438), (530, 465), (575, 485), (595, 540), (680, 578), (760, 635), (835, 715)]], 25: [[(20, 618), (80, 585), (200, 550), (330, 502), (370, 510), (530, 570), (600, 605), (670, 620), (760, 690), (836, 760)]], 30: [[(0, 658), (130, 625), (270, 600), (380, 607), (440, 615), (500, 640), (580, 650), (640, 660), (740, 710), (836, 806)]], 35: [[(0, 703), (220, 683), (262, 672), (310, 686), (420, 692), (510, 740), (580, 766), (660, 780), (740, 822), (836, 885)]], 40: [[(0, 760), (40, 815), (62, 870), (110, 1040)], [(185, 1040), (170, 1000), (200, 970), (300, 957), (430, 935), (600, 942), (690, 962), (785, 1055)]]}
I78 = {5: [[(985, 590), (1090, 595), (1170, 575), (1250, 550), (1320, 520), (1370, 460), (1420, 400), (1500, 300), (1550, 262), (1620, 214), (1690, 222), (1760, 300), (1725, 355), (1735, 440), (1745, 500)]], 10: [[(960, 600), (1130, 617), (1260, 580), (1340, 545), (1400, 460), (1490, 365), (1560, 315), (1630, 272), (1665, 310), (1690, 400), (1720, 460), (1745, 560), (1775, 684), (1810, 684)]], 15: [[(960, 622), (1040, 625), (1200, 645), (1260, 625), (1360, 590), (1430, 500), (1500, 425), (1560, 415), (1612, 388), (1660, 430), (1700, 510), (1725, 640), (1760, 735), (1810, 717)]], 20: [[(960, 640), (1060, 685), (1130, 656), (1230, 686), (1310, 640), (1400, 590), (1470, 505), (1560, 510), (1640, 520), (1680, 600), (1710, 750), (1740, 785), (1808, 766)]], 25: [[(960, 715), (1015, 765), (1130, 740), (1290, 715), (1390, 650), (1480, 568), (1560, 566), (1630, 580), (1665, 680), (1700, 815), (1740, 835), (1812, 822)]], 30: [[(960, 835), (1000, 850), (1110, 805), (1250, 770), (1400, 685), (1480, 675), (1600, 660), (1640, 690), (1655, 780), (1730, 835)]], 35: [[(960, 910), (1210, 880), (1410, 805), (1500, 790), (1590, 785), (1680, 878), (1810, 908)]], 40: [[(960, 1012), (1150, 990), (1310, 940), (1430, 980), (1510, 980), (1590, 1050), (1680, 1030), (1812, 1020)]]}
I87 = {5: [[(960, 592), (1080, 570), (1200, 525), (1290, 470), (1350, 430), (1500, 375), (1590, 377), (1660, 410), (1730, 470)]], 10: [[(960, 638), (1100, 610), (1240, 540), (1330, 470), (1400, 440), (1440, 425), (1500, 428), (1550, 435), (1640, 490), (1775, 552)]], 15: [[(990, 703), (1180, 632), (1290, 595), (1330, 500), (1370, 475), (1410, 510), (1430, 460), (1500, 475), (1580, 500), (1620, 550), (1720, 605), (1780, 620)]], 20: [[(960, 770), (1030, 768), (1120, 725), (1200, 668), (1290, 650), (1380, 580), (1500, 545), (1590, 585), (1640, 600), (1710, 645), (1785, 650)]], 25: [[(960, 805), (1075, 803), (1200, 700), (1310, 688), (1360, 650), (1420, 632), (1500, 645), (1600, 635), (1720, 672), (1780, 680)]], 30: [[(960, 880), (1070, 860), (1230, 795), (1340, 768), (1440, 770), (1560, 760), (1680, 782), (1785, 768)]], 35: [[(960, 985), (1015, 1015), (1130, 935), (1250, 920), (1340, 900), (1500, 905), (1590, 875), (1700, 910), (1780, 920)]]}
gx, gz = np.arange(X0, X1 + 1, 20), np.arange(Z0, Z1 + 1, 20); GX, GZ = np.meshgrid(gx, gz); fondos = []
for a, k, d, dx in ((1957, 'B1', I57, 0), (1978, 'B2', I78, 960), (1987, 'B3', I87, 960)):
    pts = [(x, z, 0) for x, z in densa([p for p in C[a]], 25)] + iso(k, d, dx)
    fuera = {'B1': 43, 'B2': 43, 'B3': 41}[k]; pts += [(x, 1150, fuera + 3) for x in range(-1200, 1400, 100)]
    pts += [(1300, z, h) for z, h in ((660, 0), (760, 20), (900, 35))] + [(-1200, z, h) for z, h in ((520, 0), (620, 20), (760, 35), (900, 40))] + [(900, 715, 12), (1000, 740, 20), (900, 800, 30)] + [(x, -1200, 0) for x in range(-1200, 1400, 200)]
    p = np.array(pts); F = LinearNDInterpolator(p[:, :2], p[:, 2]); G = nd.gaussian_filter(np.nan_to_num(F(GX, GZ)), .7); fondos.append(np.clip(G * 5, 0, 255).astype(np.uint8)); print(a, 'fondo máximo', G.max().round(1))
# ---------- casas ----------
u0, v0 = utm(LA0, LO0); ux, vx = utm(LA0, LO0 + 1000 / K); uz, vz = utm(LA0 - 1000 / 110950, LO0); M = np.linalg.inv(np.array([[(ux - u0) / 1000, (uz - u0) / 1000], [(vx - v0) / 1000, (vz - v0) / 1000]]))
casas, vistas = [], set()
def afina(p, tol=.6):
    if len(p) < 4: return p
    while True:
        m = [(abs((p[i - 1][0] - p[i][0]) * (p[(i + 1) % len(p)][1] - p[i][1]) - (p[i - 1][1] - p[i][1]) * (p[(i + 1) % len(p)][0] - p[i][0])) / max(.01, math.dist(p[i - 1], p[(i + 1) % len(p)])), i) for i in range(len(p))]; d, i = min(m)
        if d > tol or len(p) <= 4: return p
        p = p[:i] + p[i + 1:]
for f in sorted(glob.glob(str(RAW / 'catDING*.gml'))):
    for b in re.split(r'<bu-ext2d:Building ', Path(f).read_text(encoding='latin-1'))[1:]:
        ident = re.search(r'gml:id="([^"]+)"', b).group(1)
        if ident in vistas: continue
        vistas.add(ident); an = re.search(r'beginning>(\d{4})', b); pl = re.search(r'numberOfFloorsAboveGround>(\d+)', b); uso = re.search(r'currentUse>([^<]+)', b); nv = re.search(r'numberOfDwellings>(\d+)', b)
        for s in re.findall(r'<gml:exterior>.*?<gml:posList[^>]*>([^<]+)<', b, re.S):
            q = np.array(s.split(), float).reshape(-1, 2) - (u0, v0); q = (M @ q.T).T; p = [tuple(v) for v in q[:-1].round(1)]; cx, cz = np.mean(p, 0)
            if not (X0 + 12 < cx < X1 - 12 and Z0 + 12 < cz < Z1): continue
            p = afina(p); ar = abs(sum(a[0] * c[1] - a[1] * c[0] for a, c in zip(p, p[1:] + p[:1]))) / 2
            if ar < 12 or min(v[0] for v in p) < X0 + 3 or min(v[1] for v in p) < Z0 + 3 or max(v[0] for v in p) > X1 - 3: continue
            casas.append([int(an.group(1)) if an else 0, int(pl.group(1)) if pl else 1, (uso.group(1) if uso else '')[:1], [int(round(v * 2)) for w in p for v in w]])
print('casas', len(casas), 'hasta 1957', sum(c[0] <= 1957 for c in casas), 'usos', {u: sum(c[2] == u for c in casas) for u in {c[2] for c in casas}})
red = lambda c: [int(round(v)) for p in c for v in p]
cal = []
for e in osm:
    h = e['tags'].get('highway')
    if h and e.get('geometry') and h not in ('path', 'footway', 'steps', 'pedestrian'):
        g = [ll(p['lat'], p['lon']) for p in e['geometry']]
        if any(X0 < x < X1 and Z0 < z < Z1 for x, z in g): cal.append([{'primary': 7, 'trunk': 7, 'secondary': 7, 'residential': 5}.get(h, 4), red(g)])
obra = {}
for e in osm:
    t = e['tags']; n = t.get('man_made')
    if e.get('geometry') and n in ('dyke', 'embankment', 'tailings_pond', 'pier', 'breakwater'): obra.setdefault(n, []).append(red([ll(p['lat'], p['lon']) for p in e['geometry']]))
    if t.get('leisure') == 'marina': obra['puerto'] = [red([ll(p['lat'], p['lon']) for p in e['geometry']])]
print({k: [len(v) // 2 for v in l] for k, l in obra.items()})
js = '// Generado por scripts/bahia.py. Relieve MDT05 © IGN (CC BY 4.0); costa, calles y diques © colaboradores de OpenStreetMap (ODbL); casas, Catastro. Metros.\n'
js += f'export const caja = [{X0}, {X1}, {Z0}, {Z1}];\nexport const costas = ' + json.dumps({a: red(c) for a, c in C.items()}).replace(' ', '') + ';\n'
js += f'export const relieve = {{ paso: 10, nx: {len(xs)}, nz: {len(zs)}, k: 0.05, b: "{b64((np.clip(A, 0, 300) * 20).astype("<u2"))}" }};\n'
js += f'export const lejos = {{ paso: 100, nx: {len(lx)}, nz: {len(lz)}, x0: -6000, z0: -6000, b: "{b64(np.clip(LE, 0, 900).astype("<u2"))}" }};\n'
js += f'export const fondos = {{ paso: 20, nx: {len(gx)}, nz: {len(gz)}, k: 0.2, b: {json.dumps([b64(f) for f in fondos])} }};\n'
js += 'export const casas = ' + json.dumps(casas, separators=(',', ':')) + ';\nexport const calles = ' + json.dumps(cal, separators=(',', ':')) + ';\nexport const obras = ' + json.dumps(obra, separators=(',', ':')) + ';\n'
(R / 'src/diorama/bahia-relieve.js').write_text(js, encoding='utf-8', newline='\n'); print(len(js) // 1024, 'KB')
if '--mapa' in sys.argv:
    from PIL import ImageDraw
    fondo = Image.open(sys.argv[-1]).convert('RGB').resize((1700, 1600)); d = ImageDraw.Draw(fondo)
    for (a, c), col in zip(C.items(), ('red', 'orange', 'yellow', 'lime', 'cyan', 'magenta')): d.line([(x - X0, z - Z0) for x, z in c], fill=col, width=3)
    for c in casas: d.polygon([(c[3][i] / 2 - X0, c[3][i + 1] / 2 - Z0) for i in range(0, len(c[3]), 2)], outline='red' if c[0] <= 1957 else 'cyan')
    fondo.resize((1275, 1200)).save(RAW / 'mapa.jpg')
