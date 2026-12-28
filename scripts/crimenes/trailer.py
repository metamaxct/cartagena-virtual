"""Tráiler del libro «Crímenes de Cartagena»: horizontal 4K y vertical, con el mismo guion (trailer.txt) y la misma toma de Cora (raw/cora/crimenes-shorts/trailer.mp3).
Uso, con el servidor en marcha: python scripts/crimenes/trailer.py ancho | alto | extras (miniatura, portada y textos) [--lamina] [--fotos 1.2,3.4] · salen en maquetas/crimenes/0-trailer/"""
import sys, re, json, time, subprocess as sp
QUE = sys.argv[1:]; sys.argv = ['videos.py', 'trailer'] + [a for a in QUE if a.startswith('-') or a[0].isdigit()]
import videos as V, numpy as np
S, SR, FPS, ACECHO = V.S, V.SR, V.FPS, V.ACECHO; S.MAXVOZ = 70; SALE = V.SALE / '0-trailer'; plano_ = lambda s: re.sub(r'[^\wáéíóúüñ]', '', s.lower())
def guion():
    L = [l.split('|', 1) for l in (V.AQUI / 'trailer.txt').read_text('utf8').splitlines() if l.strip() and not l.startswith('#')]; return [(a.split(), b.strip()) for a, b in L]
def montaje(alta):
    G = guion(); textos = [b for _, b in G]; wav, v = V.toma('trailer', textos, V.RAIZ / 'raw/cora/crimenes-shorts'); nf = len(G); TIRA = nf - 3; pal = [list(p) for p in v['pal']]; cortes = []
    def abre_hueco(i, hasta):  # deja al menos `hasta` segundos de silencio antes de la palabra i
        a, b = pal[i - 1][3], (pal[i][2] if i < len(pal) else 1e9); h = max(0, hasta - (b - a)) if i < len(pal) else 0
        if h: cortes.append((a + min(0.12, (b - a) / 2), h, i))
    ini = {}
    for i, p in enumerate(pal): ini.setdefault(p[0], i)
    busca = lambda k, w: next(i for i in range(ini[k], len(pal)) if pal[i][0] == k and plano_(pal[i][1]) == plano_(w))
    for k, (pl, _) in enumerate(G):
        for p in pl:
            if '*' in p: abre_hueco(busca(k, p.split('^')[1]), 1.15)
        if k + 1 < nf: f = pl[-1].split('^')[0][-1]; abre_hueco(ini[k + 1], {'!': 1.75, '~': 3.75}.get(f, 0.5 if 2 <= k < TIRA - 1 else 0.75))
    mas = 0.0; H = {i: h for _, h, i in cortes}; W = []
    for i, p in enumerate(pal): mas += H.get(i, 0); W.append([p[0], p[1], p[2] + mas, p[3] + mas])
    E0 = 1.0; W = [[k, s, a + E0, b + E0] for k, s, a, b in W]  # un segundo de libro a solas antes de hablar
    planos, paginas, gestos, son, sellos = [], [], [], [], []; r = lambda t: round(t * FPS) / FPS; t0 = [0 if k == 0 else W[ini[k]][2] - 0.14 for k in range(nf)]; finvoz = W[-1][3]; dur = r(finvoz + 5.2); t0.append(dur); tarjeta = t0[nf - 1] + 0.1
    for k, (pl, _) in enumerate(G):
        fin = W[(ini[k + 1] if k + 1 < nf else len(W)) - 1][3]; d = [t0[k]]
        for p in pl[1:]:
            if '^' in p: i = busca(k, p.split('^')[1]); d.append(W[i - 1][3] + 0.12 if '*' in p else W[i][2] - 0.1)
            else: d.append(fin + 0.35)
        d = [r(q) for q in d] + [r(t0[k + 1])]
        for q, p in enumerate(pl):
            a, b = d[q], d[q + 1]; assert b - a > 0.3, (p, a, b); m = re.match(r'(?:(\w+):)?(\w+)(?:\.(\w+))?([@!*#~=]?)', p); caso, pg, ge, f = m[1], m[2], m[3], m[4]
            if pg == 'tapa': planos.append({'desde': a, 'hasta': b, 'k': 0, 'foco': 'tapa', 'corte': True, 'caso': 'sanroque', **({'zoom': 0.72, 'empuje': 0.42} if k == 0 else {})}); paginas.append({'t': a, 'de': 0, 'a': 0, 'dura': 0}); continue
            C = V.CASO[caso]; i = next(i for i, P in enumerate(C['pliegos']) if P['id'] == pg); g = next((x for x in C['pliegos'][i]['gestos'] if x['id'] == ge), None); assert g or not ge, p
            planos.append({'desde': a, 'hasta': b, 'k': i, 'foco': [-2.45, 0.05, 0.62] if f == '#' else g['foco'] if g else None, 'susto': f in ('!', '~') and bool(f), 'corte': f != '@', 'caso': caso, 'sube': V.SUBE.get((caso, ge), 0), **({'zoom': 0.62} if f == '#' else {'zoom': 0.74} if f == '!' else {})})
            paginas.append({'t': a, 'de': 0, 'a': 1, 'dura': 1.9} if f == '@' else {'t': a, 'de': i + 1, 'a': i + 1, 'dura': 0})
            if f == '@': son.append({'t': a + 0.05, 'nombre': 'roce', 'args': [1.1, 1800]})
            if not g: continue
            e = {'caso': caso, 'k': i, 'id': ge, 'hasta': b, 'llano': f in ('', '#', '=')}
            if f == '#': e.update(t=1e6, asoma=a)
            elif f == '=': e.update(t=a - 5, ya=True, asoma=a)
            elif f == '!': golpe = fin + 0.15; e['t'] = golpe - ACECHO; son += V.susto(e['t'], g)
            elif f == '*': e['t'] = a + 0.12 - ACECHO; son += V.susto(e['t'], g)[2:]
            elif f == '~': e.update(t=a + 0.15, mudo=True, asoma=a, hasta=min(b, a + 0.15 + ACECHO + 1.55)); son += V.susto(e['t'], g)
            else:
                e['t'] = a + 0.12; son.append({'t': e['t'], 'nombre': 'roce', 'args': [0.32, 3400]})
                if g['susto'] == 'chorro': son.append({'t': e['t'] + 0.3, 'nombre': 'chorro', 'args': []})
                if g['susto'] == 'turba': son.append({'t': e['t'], 'nombre': 'turba', 'args': [min(2.9, b - a)]})
            gestos.append(e)
        if k == 1: sellos.append({'a': t0[k] + 1.0, 'b': t0[k + 1] - 0.25, 'grande': 'Crímenes de Cartagena', 'chico': 'Doce casos reales', 'rojo': True})
        elif 2 <= k < TIRA: C = V.CASO[pl[0].split(':')[0]]; sellos.append({'a': t0[k] + 0.04, 'b': min(t0[k + 1], fin + (-0.9 if '!' in pl[-1] else 0.2)) , 'grande': C['fecha'][:4], 'chico': C['titulo']})
    S.GUION['trailer'] = {'frases': [{'cruda': f, 'planos': []} for f in textos], 'gancho': ['', '']}; viejo = S.voz; S.voz = lambda m: (wav, {'pal': [[k, s, a - S.ENTRA, b - S.ENTRA] for k, s, a, b in W], 'dur': finvoz}); grupos = S.monta('trailer')[2]['grupos']; S.voz = viejo
    voces = []; x = V.voz16(wav); a = 0; t = E0
    for c, h in sorted((c, h) for c, h, _ in cortes) + [(len(x) / SR, 0)]: b = int(c * SR); voces.append((x[a:b], t)); t += (b - a) / SR + h; a = b
    o = {'caso': 'sanroque', 'fps': FPS, 'dur': dur, 'tira': TIRA, 'finVoz': finvoz, 'tarjeta': tarjeta, 'planos': planos, 'paginas': paginas, 'gestos': gestos, 'grupos': [q for q in grupos if q['a'] < tarjeta and not re.fullmatch(r'\d{4}\.', q['p'][0]['s'])], 'parpadeos': [1.55, 1.95], 'rotulo': {'tipo': 'trailer', 'sellos': sellos}, **({'ancho': 1080, 'alto': 1920, 'bitrate': 14_000_000, 'ppu': 640} if alta else {'ancho': 3840, 'alto': 2160, 'bitrate': 26_000_000})}
    return o, voces, son, W, t0, v
def musica(o, t0, voces):
    """Propia, por código: caja de música rota, tictac, cuerda grave que se va cargando caso a caso, subida, silencio antes del susto y cierre."""
    dur, T = o['dur'], o['tira']; n = int(dur * SR); y = np.zeros((n + SR * 6, 2)); rnd = np.random.default_rng(5); tt = lambda s: np.arange(int(s * SR)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def pon(t, x, g, pan=0.0):
        i = int(t * SR)
        if 0 <= i < n: y[i:i + len(x), 0] += x * g * (1 - pan) ** 0.5; y[i:i + len(x), 1] += x * g * (1 + pan) ** 0.5
    def caja(m, s=2.4): t = tt(s); f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 0.9 * t)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(2 * np.pi * hz(m) * 2.76 * t) * np.exp(-t * 9) + 0.12 * np.sin(2 * np.pi * hz(m) * 5.4 * t) * np.exp(-t * 18)) * np.exp(-t * 2.3) * np.minimum(1, t * 500)
    def golpe(): t = tt(1.7); return np.sin(2 * np.pi * (34 * t + 3.2 * (1 - np.exp(-t * 16)))) * np.exp(-t * 2.6) + 0.12 * np.convolve(rnd.normal(size=len(t)), np.ones(40) / 6, 'same') * np.exp(-t * 7)
    def tic(a): t = tt(0.06); return (np.sin(2 * np.pi * a * t) * 0.7 + 0.3 * rnd.normal(size=len(t))) * np.exp(-t * 110)
    def arco(m, s, br): t = tt(s); x = sum(np.sin(2 * np.pi * hz(m) * k * t + k) / k ** (2.2 - br) for k in range(1, 11)); return x * np.minimum(1, t * 45) * np.exp(-t * 3.4) * np.minimum(1, (s - t) * 60)
    def manto(ms, s): t = tt(s); return sum(np.sin(2 * np.pi * hz(m) * t * (1 + d) + 1.5 * np.sin(2 * np.pi * 5.1 * t + m)) for m in ms for d in (0, 0.004)) / len(ms) * np.sin(np.pi * t / s) ** 0.5
    nana = [74, 77, 81, 80, 77, 74, 73, 69]
    for i, m in enumerate(nana[:7]): pon(0.35 + i * 0.52, caja(m), 0.055, (-0.3, 0.3)[i % 2])
    for k in range(1, T + 1): pon(t0[k], golpe(), 0.17)
    for a in o['mudas']:  # el susto manda: golpe, cuerdas a gritos y silencio alrededor
        q = tt(1.5); grito = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 7 * q + f)) * (1 - 0.05 * q)) / SR) for f in (587, 622, 831, 880, 1175, 1245)) / 6; pon(a + ACECHO, grito * np.minimum(1, q * 90) * np.exp(-q * 2.4), 0.6); pon(a + ACECHO, golpe(), 0.75)
    calla = t0[T + 1]; beat = 0.5; t = t0[2]; j = 0; baja = [38, 38, 41, 38, 39, 38, 36, 37]
    while t < calla - 0.1:
        nivel = sum(t >= q for q in t0[2:T + 1]) * 6 / (T - 1); quieto = any(a <= t < a + ACECHO + 1.5 for a in o['mudas'])
        if not quieto:
            pon(t, tic(2300 if j % 2 else 1700), 0.10, 0.45)
            if nivel >= 2: pon(t, arco(baja[j // 2 % 8], 0.48, 0.12 * nivel), 0.035 + 0.008 * nivel, -0.2)
            if nivel >= 3: pon(t + beat / 2, arco(baja[j // 2 % 8] + 12, 0.24, 0.1 * nivel), 0.02 + 0.006 * nivel, 0.25)
        t += beat; j += 1
    acordes = [(50, 57), (50, 53, 57), (50, 53, 56), (50, 56, 59), (49, 50, 56)]
    for k in range(2, T + 1):
        ac = acordes[(k - 2) % 5] if k < T else (50, 53, 57, 62); pon(t0[k], manto(ac, t0[k + 1] - t0[k] + 0.3), 0.022)
    s = t0[T + 1] - t0[T]; q = tt(s); f = 110 * 2 ** (1.6 * (q / s) ** 1.6); pon(t0[T], (np.sin(2 * np.pi * np.cumsum(f) / SR) + np.sin(2 * np.pi * np.cumsum(f * 1.06) / SR)) * (q / s) ** 2.4 * np.minimum(1, (s - q) * 30), 0.075); pon(t0[T], np.diff(rnd.normal(size=len(q)), prepend=0) * (q / s) ** 3 * np.minimum(1, (s - q) * 30), 0.045)
    for i, m in enumerate(nana[:4] + [73, 74]): pon(o['tarjeta'] + 0.5 + i * 0.62, caja(m - (12 if i == 5 else 0), 3), 0.06, (-0.3, 0.3)[i % 2])
    pon(o['tarjeta'], golpe(), 0.2); pon(o['tarjeta'], manto((38, 50, 57), 5), 0.03)
    for d, g in ((0.043, 0.24), (0.089, 0.2), (0.171, 0.15), (0.293, 0.1)): k = int(d * SR); y[k:, ::-1] += y[:-k] * g
    y = y[:n]; env = np.zeros(n)
    for x, a in voces: i = int(a * SR); z = np.abs(x[:n - i]); env[i:i + len(z)] = np.maximum(env[i:i + len(z)], z)
    k = int(0.18 * SR); env = np.convolve(env[::48], np.ones(k // 48) / (k // 48), 'same'); env = np.interp(np.arange(n), np.arange(len(env)) * 48, env); return y * (1 - 0.45 * np.clip(env / 0.05, 0, 1))[:, None] * np.clip((dur - np.arange(n) / SR) / 1.2, 0, 1)[:, None]
def haz(nav, alta):
    ini = time.time(); o, voces, son, W, t0, v = montaje(alta); o['mudas'] = [q['t'] for q in son if q['nombre'] == 'latido']; nombre = 'trailer-vertical' if alta else 'trailer'; print(f"{nombre}: {o['dur']} s, voz x{v['ritmo']:.2f} acierto {v['acierto']:.2f} {v['raros']}", [round(t, 1) for t in t0], flush=True); fotos = {}
    if V.LAMINA or V.op('--fotos'):
        q = [float(z) for z in V.op('--fotos').split(',')] if V.op('--fotos') else [p['desde'] + (p['hasta'] - p['desde']) * 0.8 for p in o['planos']] + [o['dur'] - 1.5]; ctx, g = V.pagina(nav, o, None, fotos); g.evaluate('(o) => graba(o)', {**o, 'fotos': [round(z * FPS) / FPS for z in q], **({} if alta else {'ancho': 1920, 'alto': 1080})}); ctx.close(); V.lamina(fotos, o, V.TALLER / f'{nombre}.jpg'); return
    SALE.mkdir(parents=True, exist_ok=True); f = SALE / f'{nombre}.mp4'; crudo, wav = V.TALLER / f'{nombre}.h264', V.TALLER / f'{nombre}.wav'; fondo = V.cama; V.cama = lambda d, s, fv: fondo(d, s, fv) * 0.7 + musica(o, t0, voces)[:int(d * SR)]
    with open(crudo, 'wb') as fv: ctx, g = V.pagina(nav, o, fv, fotos); V.mezcla(g, o, voces, son, wav); r = g.evaluate('(o) => graba(o)', o); ctx.close()
    V.cama = fondo; I, _ = V.nivel(wav); sp.run(['ffmpeg', '-v', 'error', '-y', '-r', str(FPS), '-i', str(crudo), '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-bsf:v', 'h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1', '-af', f'volume={-14 - I + 0.4:.2f}dB,alimiter=limit=0.8:attack=2:release=60:level=false', '-ar', '48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', '-metadata', 'title=Crímenes de Cartagena · Tráiler', '-metadata:s:a:0', 'language=spa', str(f)], check=True)
    if not alta: V.subtitulos([([p for p in W if p[0] == k], 0) for k in range(len(t0) - 1)], SALE / 'trailer.es.srt')
    crudo.unlink(); print(f"  {r['cuadros']} cuadros, {f.stat().st_size / 1e6:.0f} MB, volumen {V.nivel(f)}, {time.time() - ini:.0f} s de trabajo", flush=True)
def extras(nav):
    from PIL import Image
    import io
    SALE.mkdir(parents=True, exist_ok=True)
    for nombre, tam, final in (('miniatura', (1920, 1080), (1280, 720)), ('portada', (1080, 1920), (1080, 1920))):
        fotos = {}; ancha = nombre == 'miniatura'; o = {'caso': 'piedra' if ancha else 'sanroque', 'ancho': tam[0], 'alto': tam[1], 'fps': FPS, 'dur': 5, 'finVoz': 9, 'tarjeta': 9, 'parpadeos': [9], 'grupos': [], 'fotos': [3.0], 'paginas': [{'t': 0, 'de': 2, 'a': 2, 'dura': 0} if ancha else {'t': 0, 'de': 0, 'a': 0, 'dura': 0}]}
        if ancha: g = next(x for x in V.CASO['piedra']['pliegos'][1]['gestos'] if x['id'] == 'manos'); o.update(planos=[{'desde': 0, 'hasta': 5, 'k': 1, 'foco': g['foco'], 'corte': True, 'lado': -0.95, 'zoom': 0.7}], gestos=[{'k': 1, 'id': 'manos', 't': 1.2, 'hasta': 1.2 + ACECHO + 1.55, 'mudo': True}], rotulo={'tipo': 'mini', 'mini': ['No tires de', 'esta lengüeta'], 'fecha': 'Tráiler'})
        else: o.update(ppu=640, planos=[{'desde': 0, 'hasta': 5, 'k': 0, 'foco': 'tapa', 'corte': True, 'zoom': 0.95}], gestos=[], rotulo={'tipo': 'trailer', 'sellos': [{'a': 0, 'b': 9, 'grande': '¿Te atreves?', 'chico': 'Doce casos reales', 'rojo': True}]})
        ctx, g = V.pagina(nav, o, None, fotos); g.evaluate('(o) => graba(o)', o); ctx.close(); Image.open(io.BytesIO(next(iter(fotos.values())))).convert('RGB').resize(final, Image.LANCZOS).save(SALE / f'{nombre}.jpg', quality=92); print(nombre, flush=True)
    AVISO = 'Aviso: habla de hechos violentos reales y tiene sobresaltos con ruidos fuertes. No muestra heridas ni cuerpos.'; NOTA = 'Libro desplegable hecho por código, con ilustraciones generadas con Gemini: las figuras no retratan a nadie. Dentro, el botón «Qué es real» separa lo documentado, lo dudoso y lo imaginado, y cita las fuentes. Narración con voz sintética (Cora, ElevenLabs). Música creada por código; sonidos de ElevenLabs y por código.'
    CASOS = '\n'.join(f"{C['fecha']} · {C['titulo']}" for C in V.CASO.values()); TX = 'Un libro desplegable en 3D que se abre a la luz de una vela. Tira de las lengüetas, levanta las solapas y lee lo que encontraron los forenses. Y donde ponga «no tirar», no tires.'; TAGS = '#Cartagena #CrímenesDeCartagena #CrónicaNegra #HistoriaDeEspaña #RegiónDeMurcia #LibroPopUp'; ET = 'ETIQUETAS\ncrímenes de Cartagena, Cartagena, historia de Cartagena, crónica negra, historia negra, true crime español, sucesos históricos, libro pop-up, Región de Murcia, tráiler'
    (SALE / 'youtube.txt').write_text(f'''TÍTULO
Crímenes de Cartagena: el libro que no deberías abrir | Tráiler

DESCRIPCIÓN
{TX}

Ábrelo gratis en el navegador:
{V.WEB}

Los doce casos:
{CASOS}

{AVISO}

{NOTA}

{TAGS}

{ET}

AL SUBIRLO
Vídeo: trailer.mp4 · Miniatura: miniatura.jpg · Subtítulos: trailer.es.srt · Público: «No, no está creado para niños».
''', 'utf8', newline='\n')
    (SALE / 'vertical-youtube.txt').write_text(f'''TÍTULO
No tires de esta lengüeta 📖 Crímenes de Cartagena

DESCRIPCIÓN
{TX}

Gratis, en el navegador: {V.WEB}

{AVISO}

{NOTA}

#Shorts {TAGS}

{ET}

AL SUBIRLO
Vídeo: trailer-vertical.mp4 · Vídeo relacionado: trailer.mp4 · Público: «No, no está creado para niños».
''', 'utf8', newline='\n')
    (SALE / 'vertical-instagram.txt').write_text(f'''TEXTO
Donde ponga «no tirar», no tires. 📖

{TX}

Doce casos reales de Cartagena y su comarca. El libro es gratis y va en el navegador: enlace en la bio.
🔊 Con sonido. Tiene sobresaltos y habla de hechos violentos reales.

{NOTA}

{TAGS} #Reels

AL SUBIRLO
Vídeo: trailer-vertical.mp4 · Portada: portada.jpg · Enlace para la bio: {V.WEB} · Texto alternativo: Un libro antiguo de cuero con un ojo en la cerradura se abre a la luz de una vela y levanta escenas de papel.
''', 'utf8', newline='\n'); print('textos')
if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        if 'extras' in QUE: nav = p.chromium.launch(**S.CHROME); extras(nav); nav.close()
        for q in [a for a in QUE if a in ('ancho', 'alto')] + [None] * ('extras' in QUE) or ['ancho', 'alto']:
            if not q: continue
            nav = p.chromium.launch(**S.CHROME); haz(nav, q == 'alto'); nav.close()
