"""Tráiler del teatro de sombras: horizontal 4K y vertical, con la misma toma de Cora (raw/cora/sombras-shorts/trailer.mp3).
Uso, con el servidor en marcha: python scripts/sombras/trailer.py ancho | alto | extras [--fotos 1.2,3.4 | --lamina | --audio (solo cambia el sonido)] · salen en maquetas/sombras/0-trailer/
Los planos están en PLANOS (historia:plano, frase, palabra con la que entra, desvío) y se ruedan en montaje/trailer.js. No dice cuántas historias hay."""
import importlib.util, io, json, re, subprocess as sp, sys, time
from pathlib import Path
QUE = sys.argv[1:]; sys.argv = ['videos.py', 'trailer', 'corto']; AQUI = Path(__file__).parent
_e = importlib.util.spec_from_file_location('obra_videos', AQUI / 'videos.py'); O = importlib.util.module_from_spec(_e); _e.loader.exec_module(O)
V, S, np, SR, FPS, SALE, C = O.V, O.S, O.np, O.SR, O.FPS, O.SALE, O.C; FRASES = O.G['corto']; WEB = 'https://metamaxct.github.io/cartagena-virtual/sombras.html'; T0 = 1.2
HUECOS = [(0, 'Te', .5), (1, 'En', .6), (2, 'Un', .45), (3, 'Una', .3), (4, 'Unas', .3), (5, 'Una', .3), (6, 'Una', .3), (7, 'Un', .3), (8, 'Un', .3), (9, 'Y', .3), (10, 'Las', .7), (11, 'no', .8), (12, 'La', 4.6), (12, 'Tú', .3), (13, 'Teatro', 1.0), (14, 'Mueve', .6)]  # segundos de silencio añadidos antes de esa palabra
PLANOS = [('animas:verja', None, None, 0), ('mancha:casa', 1, 'historias', -.1), ('sirio:faro', 2, 'Un', -.35), ('animas:cama', 3, 'Una', -.35), ('teatro:palmoteo', 4, 'Unas', -.35), ('sol:falta', 5, 'Una', -.35), ('fiebre:ventanas', 6, 'Una', -.35), ('baron:valsisla', 7, 'Un', -.35), ('tetuan:panol', 8, 'Un', -.35), ('castillitos:canon', 9, 'Y', -.35),
          ('mina:papel', 10, 'Las', -.4), ('sirio:viejo', 11, 'no', -.12), ('mina:manopozo', 11, 'no', 1.35), ('hospital:manoruina', 11, 'no', 2.4), ('arsenal:manodique', 11, 'no', 3.35), ('teatro:manosalto', 11, 'no', 4.3), ('hospital:mira', 12, 'La', -.35), ('animas:tarjeta', 13, 'Teatro', -.5)]
def montaje():
    wav, v = V.toma('trailer', FRASES, O.RAIZ / 'raw/cora/sombras-shorts'); pal, mas, cortes = [], T0, []
    for i, (k, s, a, b) in enumerate(v['pal']):
        h = next((h for q, w, h in HUECOS if q == k and S.llano(w) == S.llano(s) and (k, w) not in [(c[2], c[3]) for c in cortes]), 0)
        if h: cortes.append(((v['pal'][i - 1][3] + a) / 2, h, k, next(w for q, w, _ in HUECOS if q == k and S.llano(w) == S.llano(s)))); mas += h
        pal.append([k, s, a + mas, b + mas])
    assert len(cortes) == len(HUECOS), cortes
    x = V.voz16(wav); voces, a, t = [], 0, T0
    for c, h in [(c[0], c[1]) for c in cortes] + [(len(x) / SR, 0)]: b = int(c * SR); voces.append((x[a:b], t)); t += (b - a) / SR + h; a = b
    di = lambda k, w: next(p[2] for p in pal if p[0] == k and S.llano(p[1]) == S.llano(w)); r = lambda q: round(q * FPS) / FPS; planos = [{'h': n.split(':')[0], 'plano': n.split(':')[1], 't': r(0 if k is None else di(k, w) + d)} for n, k, w, d in PLANOS]; fin = pal[-1][3]; dur = r(fin + 5.0)
    de = lambda n: next(p for p in planos if p['plano'] == n); luz = di(0, 'otra'); de('verja')['luz'] = luz; m = de('mira'); m['mirar'] = di(12, 'mirar') - m['t'] - .5; m['no'] = di(12, 'no') - m['t']; q = de('papel'); q['baja'] = di(11, 'manos') - q['t'] - .3; z = de('tarjeta'); z['mueve'] = di(14, 'Mueve') - z['t']; z['apaga'] = dur - 1.6 - z['t']
    S.GUION['trailer'] = {'frases': [{'cruda': q, 'planos': []} for q in FRASES], 'gancho': ['', '']}; viejo = S.voz; S.voz = lambda m: (wav, {'pal': [[k, s, a - S.ENTRA, b - S.ENTRA] for k, s, a, b in pal], 'dur': fin}); grupos = S.monta('trailer')[2]['grupos']; S.voz = viejo; tarjeta = z['t'] + .2; te = di(0, 'Te')
    o = {'tipo': 'trailer', 'fps': FPS, 'dur': dur, 'finGancho': te - .35, 'tarjeta': tarjeta, 'gancho': C['gancho'], 'lema': C['lema'], 'cierre': C['cierre'], 'grupos': [q for q in grupos if te - .3 < q['a'] < tarjeta], 'portada': -1}
    return o, planos, voces, pal
def musica(o, planos, pal):
    """Propia, por código: una nota grave que se va cerrando, gotas de piano roto, un golpe en cada historia, silencio antes de «no» y la caja que se para."""
    dur = o['dur']; n = int(dur * SR); y = np.zeros((n + SR * 8, 2)); tt = lambda s: np.arange(int(s * SR)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12); t = {p['plano']: p['t'] for p in planos}; no = t['viejo'] + .12; luz = planos[0]['luz']; rnd = np.random.default_rng(9)
    def pon(a, x, g, pan=0.0):
        i = int(a * SR)
        if 0 <= i < n: y[i:i + len(x), 0] += (x * g * (1 - pan) ** .5)[:len(y) - i]; y[i:i + len(x), 1] += (x * g * (1 + pan) ** .5)[:len(y) - i]
    def tecla(m, s=4.0): q = tt(s); f = hz(m); return sum(np.sin(2 * np.pi * f * k * (1 + 0.0007 * k * k) * q + .5 * np.sin(2 * np.pi * .7 * q)) * np.exp(-q * (1.0 + .8 * k)) / k ** 1.5 for k in range(1, 7)) * np.minimum(1, q * 220)
    def golpe(): q = tt(2.4); return np.sin(2 * np.pi * (31 * q + 3.4 * (1 - np.exp(-q * 13)))) * np.exp(-q * 1.9)
    def manto(ms, s, sube=0): q = tt(s); u = q / s; return sum(np.sin(2 * np.pi * hz(m) * (q + sube * q * u / 2) * (1 + d) + 1.2 * np.sin(2 * np.pi * 3.7 * q + m)) for m in ms for d in (-.003, .003)) / len(ms) * np.minimum(1, q / 1.6) * np.minimum(1, (s - q) * 6)
    pon(luz, manto((33, 40, 45), t['papel'] - luz), .045); pon(t['faro'], manto((52, 57, 60), t['papel'] - t['faro']), .016); pon(t['papel'], manto((33, 39, 45, 51), no - .75 - t['papel']), .05)
    for i, (p, m) in enumerate(zip(('faro', 'cama', 'palmoteo', 'falta', 'ventanas', 'valsisla', 'panol', 'canon'), (69, 68, 65, 64, 62, 61, 60, 57))): pon(t[p], golpe(), .20 + .02 * i); pon(t[p] + .06, tecla(m), .10, (-.35, .35)[i % 2]); pon(t[p] + 1.3, tecla(m - 5), .05, (.35, -.35)[i % 2])
    for a, g in ((no, 1.0), (t['manopozo'], .6), (t['manoruina'], .6), (t['manodique'], .6), (t['manosalto'], .8)): pon(a, golpe(), .62 * g); q = tt(1.9); pon(a, sum(np.sin(2 * np.pi * f * q * (1 - .02 * q)) for f in (233, 247, 349, 370, 494)) / 5 * np.minimum(1, q * 60) * np.exp(-q * 2.2), .26 * g)
    q = tt(1.1); pon(no - 1.15, np.convolve(rnd.normal(size=len(q)), np.ones(24) / 24, 'same') * (q / 1.1) ** 3, .12)
    pon(t['mira'], manto((45, 52, 57), t['tarjeta'] - t['mira'] + .4), .026); pon(t['tarjeta'], golpe(), .3); pon(t['tarjeta'], manto((33, 45, 52, 57), dur - 1.8 - t['tarjeta']), .035)
    for i, m in enumerate((69, 68, 65, 64, 60, 57)): pon(t['tarjeta'] + .6 + i * (.75 + .1 * i), tecla(m, 5), .075, (-.3, .3)[i % 2])
    for d, g in ((.061, .26), (.127, .2), (.233, .15), (.391, .1)): k = int(d * SR); y[k:, ::-1] += y[:-k] * g
    return y[:n]
def pagina(nav, h, a, b, crudo, fotos, trozos):
    O.ID = h; O.PAGINA = f'sombras.html?h={h}'; leer = Path.read_text
    Path.read_text = lambda s, *q, **k: leer(s, *q, **k) + (';\n' + leer(AQUI / 'montaje/trailer.js', 'utf8') if s.parent.name == 'montaje' else '')
    try: return O.abre(nav, a, b, crudo, fotos, trozos)
    finally: Path.read_text = leer
def haz(nav, alta):
    ini = time.time(); o, planos, voces, pal = montaje(); nombre = 'trailer-vertical' if alta else 'trailer'; ver = '--fotos' in QUE or '--lamina' in QUE; solo = '--audio' in QUE; o.update({'ancho': 540, 'alto': 960} if solo and alta else {'ancho': 1280, 'alto': 720} if solo else {'ancho': 1080, 'alto': 1920, 'bitrate': 16_000_000} if alta else {'ancho': 1280, 'alto': 720} if ver else {'ancho': 3840, 'alto': 2160, 'bitrate': 30_000_000}); fotos, trozos, ruidos, cuadros = {}, [], [], 0
    print(nombre, o['dur'], [(p['plano'], p['t']) for p in planos], flush=True); fines = [p['t'] for p in planos[1:]] + [o['dur']]; taller = V.TALLER / 'sombras/trailer'; taller.mkdir(parents=True, exist_ok=True); SALE.mkdir(parents=True, exist_ok=True); crudo, wav = taller / f'{nombre}.h264', taller / f'{nombre}.wav'
    pide = [float(z) for z in QUE[QUE.index('--fotos') + 1].split(',')] if '--fotos' in QUE else [p['t'] + (b - p['t']) * q for p, b in zip(planos, fines) for q in (.12, .5, .92)]
    with open(crudo, 'wb') as fv:
        for p, b in zip(planos, fines):
            q = {**o, 'planos': [p], 'desde': p['t'], 'hasta': b, **({'portada': p['t'] + 0.5} if alta and p['plano'] == 'viejo' else {})}
            if ver: q['fotos'] = [round(z * FPS) / FPS for z in pide if p['t'] <= z < b]
            if ver and not q['fotos']: continue
            if solo: q['fotos'] = []
            ctx, g = pagina(nav, p['h'], o['ancho'], o['alto'], fv, fotos, trozos); r = g.evaluate('(o)=>graba(o)', q); ruidos += r['ruidos']; cuadros += r['cuadros']
            if b < o['dur']: ctx.close()
    if ver: V.lamina(fotos, o, taller / f'{nombre}.jpg'); return
    O.suena(g, trozos, {'ruidos': ruidos, 'dur': o['dur']}, voces, wav, musica(o, planos, pal)); ctx.close(); f = SALE / f'{nombre}.mp4'; I, _ = V.nivel(wav); assert cuadros == round(o['dur'] * FPS), cuadros
    if solo: O.cambia(f, wav, I, o['dur']); crudo.unlink(); print(f'  {f.name}: sonido cambiado, volumen {V.nivel(f)}, {time.time() - ini:.0f} s de trabajo', flush=True); return
    sp.run(['ffmpeg', '-v', 'error', '-y', '-r', str(FPS), '-i', str(crudo), '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-bsf:v', 'h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1', '-af', f'volume={-14 - I + 0.4:.2f}dB,aresample=192000,alimiter=limit=0.8:attack=2:release=60:level=false,aresample=48000', '-ar', '48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', '-metadata', 'title=Teatro de sombras · Tráiler', '-metadata:s:a:0', 'language=spa', str(f)], check=True)
    if alta: (SALE / 'portada.jpg').write_bytes(fotos['portada'])
    else: V.subtitulos([([p for p in pal if p[0] == k], 0) for k in range(len(FRASES))], SALE / 'trailer.es.srt')
    crudo.unlink(); print(f'  {cuadros} cuadros, {f.stat().st_size / 1e6:.0f} MB, volumen {V.nivel(f)}, {time.time() - ini:.0f} s de trabajo', flush=True)
def extras(nav):
    from PIL import Image
    fotos = {}; SALE.mkdir(parents=True, exist_ok=True); ctx, g = pagina(nav, 'animas', 1920, 1080, None, fotos, []); g.evaluate('(o)=>graba(o)', {'tipo': 'mini', 'ancho': 1920, 'alto': 1080, 'fps': FPS, 'plano': 'mini', 'mini': C['gancho'], 'sello': 'Tráiler'}); ctx.close(); Image.open(io.BytesIO(fotos['mini'])).convert('RGB').resize((1280, 720), Image.LANCZOS).save(SALE / 'miniatura.jpg', quality=92)
    for f, s in C['textos'].items(): (SALE / f).write_text('\n'.join(s).replace('{WEB}', WEB).replace('{NOTA}', C['nota']).replace('{TX}', C['texto']) + '\n', 'utf8', newline='\n')
    print('miniatura y textos')
if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        nav = p.chromium.launch(**S.CHROME)
        for q in QUE:
            if q in ('ancho', 'alto'): haz(nav, q == 'alto')
            if q == 'extras': extras(nav)
        nav.close()
