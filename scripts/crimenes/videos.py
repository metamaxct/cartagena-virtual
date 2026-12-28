"""Vídeos del libro «Crímenes de Cartagena»: uno largo (16:9, 4K) y un short (9:16) por caso, dibujados cuadro a cuadro desde el propio libro.
Uso, con el servidor en marcha (python scripts/serve.py 8796):
  python scripts/crimenes/videos.py largo aljorra [piedra…]   # maquetas/crimenes/N-<caso>/<caso>.mp4, .es.srt, capitulos.json
  python scripts/crimenes/videos.py short aljorra             # <caso>-short.mp4 y portada.jpg
  python scripts/crimenes/videos.py mini                      # miniatura.jpg de los largos
  python scripts/crimenes/videos.py textos                    # youtube.txt, short-youtube.txt y short-instagram.txt
  --lamina: solo fotogramas en una lámina, para revisar · --fotos 12.3,12.5 · --supuesto: sin la toma del short, con tiempos calculados
La voz de los largos sale de raw/cora/crimenes/<caso>/; la de los shorts, de raw/cora/crimenes-shorts/<caso>.mp3; sus guiones, de guiones.txt."""
import base64, io, json, os, re, subprocess as sp, sys, tempfile, time
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[2]; os.chdir(RAIZ); AQUI = Path(__file__).parent; SALE = RAIZ / 'maquetas/crimenes'; TALLER = Path(tempfile.gettempdir()) / 'crimenes-video'; TALLER.mkdir(exist_ok=True)
arg = sys.argv[1:]; modo = arg[0]; op = lambda n: arg[arg.index(n) + 1] if n in arg else None; LAMINA, SUPUESTO = '--lamina' in arg, '--supuesto' in arg
sys.argv = sys.argv[:1]; sys.path.insert(0, str(RAIZ / 'scripts/shorts')); import shorts as S  # de aquí salen el recorte de la toma y los subtítulos por palabras
SR, FPS, ACECHO, WEB = 48000, 30, 1.05, 'https://metamaxct.github.io/cartagena-virtual/crimenes.html'
S.W, S.H = 1080, 1920
CASOS = S.node("import {CASOS} from './src/crimenes/casos/todos.js'; console.log(JSON.stringify(CASOS.map(c=>({id:c.id,titulo:c.titulo,fecha:c.fecha,lugar:c.lugar,lema:c.lema,pliegos:c.pliegos.map(f=>{const P=f();return {id:P.id,titulo:P.titulo,es:P.es,gestos:P.gestos.map(g=>({id:g.id,titulo:g.titulo,es:g.es,foco:g.foco,mudo:!!g.mudo,susto:g.susto||null,antes:g.antes||null}))}})}))))")
for c in CASOS: c['lugar'] = c.get('lugar') or {'pan': 'Campo de Cartagena', 'copas': 'Mazarrón', 'portman': 'La Unión'}.get(c['id'])
CASO = {c['id']: c for c in CASOS}; quienes = [a for a in arg[1:] if a in CASO] or list(CASO); PUESTO = 'sanroque piedra habaneros chipe aljorra romero borja sanjulian descargador pan copas portman'.split(); carpeta = lambda c: SALE / f'{PUESTO.index(c) + 1}-{c}'  # el número de carpeta es el orden de publicación, no el del libro
# Años en cifra en los subtítulos; Cora los dice con letra
CIFRAS = [('mil setecientos sesenta y cinco', '1765'), ('mil setecientos sesenta y seis', '1766'), ('mil setecientos setenta y uno', '1771'), ('mil ochocientos ochenta y seis', '1886'), ('mil ochocientos ocho', '1808'), ('mil novecientos dieciséis', '1916'), ('mil ochocientos ochenta y nueve', '1889'), ('mil ochocientos noventa y uno', '1891'), ('mil ochocientos noventa', '1890'), ('mil novecientos veintiséis', '1926'), ('mil novecientos veintisiete', '1927'), ('mil novecientos treinta y seis', '1936'), ('mil novecientos dieciocho', '1918'), ('mil novecientos cuarenta y ocho', '1948'), ('mil novecientos treinta y cinco', '1935'), ('mil novecientos cincuenta y seis', '1956'), ('mil novecientos ochenta y seis', '1986'), ('mil novecientos noventa', '1990'), ('dos mil veintiséis', '2026')]
SUBE = {('pan', 'dentro'): 0.42, ('portman', 'chorro'): 0.2}  # en vertical, piezas altas que taparía el rótulo: la cámara mira más arriba y ellas bajan
AYUDA = {'copas': '¿Un mal momento? Llama al 024: gratis, a cualquier hora'}  # sale en la tarjeta final
def cruda(t):
    t = t.replace('*', '')
    return re.sub('(' + '|'.join(a for a, _ in CIFRAS) + r')([.,]?)', lambda m: '{%s%s|%s}' % (dict(CIFRAS)[m[1]], m[2], m[1]), t)  # las más largas van antes en la lista
_w = None
def oye(x16):
    global _w
    if _w is None: from faster_whisper import WhisperModel; _w = WhisperModel('mobiuslabsgmbh/faster-whisper-large-v3-turbo', local_files_only=True, device='cpu', compute_type='int8', cpu_threads=5)
    return [(p.word.strip(), p.start, p.end) for s in _w.transcribe(x16, language='es', word_timestamps=True, condition_on_previous_text=False)[0] for p in s.words]
S.oye = oye; original = S.voz
def toma(clave, frases, donde):
    """Toma recortada y minuto de cada palabra. Se rehace si cambian el texto o la grabación."""
    S.TALLER, S.TOMAS = TALLER / 'voz', donde; (S.TALLER / clave).parent.mkdir(parents=True, exist_ok=True); S.GUION[clave] = {'frases': [{'cruda': f, 'planos': []} for f in frases]}
    h = S.TALLER / f'{clave}.txt'; js = S.TALLER / f'{clave}.json'; todo = '\n'.join(frases)
    if js.exists() and (not h.exists() or h.read_text('utf8') != todo): js.unlink()
    # la fecha de los guiones de las maquetas no cuenta aquí
    if js.exists() and js.stat().st_mtime > (donde / f'{clave}.mp3').stat().st_mtime: return S.TALLER / f'{clave}.wav', json.loads(js.read_text('utf8'))
    r = original(clave); h.write_text(todo, 'utf8'); return r
def voz16(wav):
    x = S.lee(wav); a = np.abs(x) > 0.02; return x * (0.115 / max(1e-4, np.sqrt(np.mean(x[a] ** 2))))  # todas las tomas, al mismo nivel

# ---------- línea de tiempo ----------
def largo(cid):
    C = CASO[cid]; ENTRADA = 4.4; t = ENTRADA; planos = [{'desde': 0, 'foco': 'tapa', 'k': 0}]; paginas, gestos, voces, son, rot, caps, srt = [], [], [], [], [], [[0, C['titulo']]], []
    raw = RAIZ / 'raw/cora/crimenes'
    def habla(clave, texto, a):
        wav, v = toma(f'{cid}/{clave}', [cruda(texto)], raw); voces.append((wav, a)); srt.append((v['pal'], a)); return a + v['dur']
    for k, P in enumerate(C['pliegos']):
        paginas.append({'t': t, 'de': k, 'a': k + 1, 'dura': 1.9}); planos.append({'desde': t, 'foco': None, 'k': k}); son.append({'t': t + 0.05, 'nombre': 'roce', 'args': [0.8, 1900]}); rot.append({'t': t + 1.2, 's': P['titulo']})
        if k: caps.append([round(t, 2), P['titulo']])
        t = habla(P['id'], P['es'], t + 1.0) + 0.5; nuevos = []
        for g in P['gestos']:
            if g['mudo']:  # «No tirar»: salta, la vela se ahoga y, a oscuras, queda la frase escrita
                planos.append({'desde': t, 'foco': g['foco'], 'k': k, 'susto': True}); a = t + 0.5; fin = a + ACECHO + 1.55; lee = max(2.4, 0.065 * len(g['es'])); gestos.append({'k': k, 'id': g['id'], 't': a, 'hasta': fin, 'mudo': True}); son += susto(a, g); rot.append({'t': fin + 0.1, 's': g['es'], 'frase': lee}); t = fin + lee + 0.6; planos.append({'desde': fin, 'foco': None, 'k': k}); continue
            planos.append({'desde': t, 'foco': g['foco'], 'k': k, 'susto': bool(g['susto'])}); a = t + (0.35 if g['susto'] else 0.25); nuevos.append({'k': k, 'id': g['id'], 't': a})
            if g['susto']: son += susto(a, g); t = habla(f"{P['id']}-{g['id']}", g['es'], a + ACECHO + 0.85) + 0.55
            else: son.append({'t': a, 'nombre': 'roce', 'args': [0.32, 3400]}); t = habla(f"{P['id']}-{g['id']}", g['es'], a + 0.3) + 0.55
        for n in nuevos: n['cierra'] = t; n['hasta'] = t + 0.45
        gestos += nuevos; t += 0.45
    n = len(C['pliegos']); fin = t + 0.6; paginas.append({'t': t, 'de': n, 'a': 0, 'dura': 1.9 + 0.35 * (n - 1)}); planos.append({'desde': t, 'foco': 'tapa', 'k': 0}); son.append({'t': t + 0.05, 'nombre': 'roce', 'args': [1.2, 1700]}); dur = round(fin + 8.0, 2)
    for p, q in zip(planos, planos[1:] + [{'desde': dur}]): p['hasta'] = q['desde']; p['corte'] = False
    caps.append([round(fin, 2), 'Ábrelo tú']); return {'caso': cid, 'ancho': 3840, 'alto': 2160, 'bitrate': 26_000_000, 'fps': FPS, 'dur': dur, 'entrada': ENTRADA, 'finVoz': fin, 'planos': planos, 'paginas': paginas, 'gestos': gestos, 'rotulo': {'tipo': 'largo', 'titulo': C['titulo'], 'lugar': C.get('lugar'), 'fecha': C['fecha'], 'paginas': rot, 'ayuda': AYUDA.get(cid)}}, voces, son, caps, srt
def susto(a, g): return [{'t': a, 'nombre': g['antes'] or 'cruje', 'args': [] if g['antes'] else [ACECHO]}, {'t': a, 'nombre': 'latido', 'args': [2, 0.5]}, {'t': a + ACECHO, 'nombre': g['susto'] if isinstance(g['susto'], str) else 'golpe', 'args': [], 'fuerte': True}] + ([{'t': a + ACECHO, 'nombre': 'golpe', 'args': [], 'fuerte': True}] if g['susto'] == 'turba' else [])  # la turba entra creciendo: el golpe marca el instante

def guiones():
    G = {}
    for l in (AQUI / 'guiones.txt').read_text('utf8').splitlines():
        if not l.strip() or l.startswith('# '): continue
        if l.startswith('## '): i, a, b, ti, tx, tg = [z.strip() for z in l[3:].split('|')]; G[i] = {'gancho': [a, b], 'titulo': ti, 'texto': tx, 'tags': tg.split(), 'frases': []}; act = G[i]; continue
        p, tx = l.split('|', 1); act['frases'].append((p.split(), tx.strip()))
    return G
def corto(cid):
    C, g = CASO[cid], guiones()[cid]; textos = [re.sub(r'\[[^\]]*\]\s*', '', f) for _, f in g['frases']]; clave = cid
    if SUPUESTO:
        pal, z = [], 0.0
        for k, f in enumerate(textos):
            for w in re.findall(r'\{[^}]*\}\S*|\S+', f): m = re.match(r'\{([^|]*)\|([^}]*)\}(.*)', w); s = m[1] + m[3] if m else w; d = 0.09 + 0.062 * len(m[2] if m else w); pal.append([k, s, z, z + d]); z += d + (0.35 if s[-1] in '.?:' else 0)
        wav, v = None, {'pal': pal, 'dur': z, 'ritmo': 1, 'raros': [], 'acierto': 1}
    else: wav, v = toma(clave, textos, RAIZ / 'raw/cora/crimenes-shorts')
    # Hueco tras cada frase con susto, para que Cora no pise el golpe
    cortes_voz, pal, mas = [], [], 0.0; ult = {k: max(p[3] for p in v['pal'] if p[0] == k) for k in range(len(textos))}
    for k, (pl, _) in enumerate(g['frases']):
        pal += [[a, s, x + mas, y + mas] for a, s, x, y in v['pal'] if a == k]
        if pl[-1].endswith('!'): sig = min((p[2] for p in v['pal'] if p[0] == k + 1), default=v['dur']); hueco = max(0, 1.15 - (sig - ult[k])); cortes_voz.append(((ult[k] + sig) / 2, hueco)); mas += hueco
    v = {**v, 'pal': pal, 'dur': v['dur'] + mas}; ENTRA = S.ENTRA
    S.GUION[clave] = {'frases': [{'cruda': f, 'planos': []} for f in textos], 'gancho': g['gancho']}; S.voz = lambda m: (wav, v); _, _, o = S.monta(clave)
    nf = len(textos); t0 = [next(p[2] for p in pal if p[0] == k) + ENTRA for k in range(nf)]; planos, paginas, gestos, son = [], [], [], []; portada = None
    for k, (pl, _) in enumerate(g['frases']):
        a = 0 if k == 0 else t0[k] - 0.12; b = t0[k + 1] - 0.12 if k + 1 < nf else o['dur']; h = b if k + 1 < nf else o['finVoz']
        for q, p in enumerate(pl):
            d, e = round((a + (h - a) * q / len(pl)) * FPS) / FPS, round((a + (h - a) * (q + 1) / len(pl) if q + 1 < len(pl) else b) * FPS) / FPS; m = re.match(r'(\w+)(?:\.(\w+))?([!=]?)$', p); i = next(i for i, P in enumerate(C['pliegos']) if P['id'] == m[1]); P = C['pliegos'][i]; G = next((x for x in P['gestos'] if x['id'] == m[2]), None); assert G or not m[2], p
            assert m[3] != '!' or G['susto'], p; planos.append({'desde': d, 'hasta': e, 'k': i, 'foco': G['foco'] if G else None, 'susto': m[3] == '!', 'corte': True, 'sube': SUBE.get((cid, m[2]), 0)}); paginas.append({'t': d, 'de': i + 1, 'a': i + 1, 'dura': 0})
            if not G: continue
            if m[3] == '!': golpe = max(p[3] for p in pal if p[0] == k) + ENTRA + 0.12; x = golpe - ACECHO; son += susto(x, G); portada = portada or golpe + 0.5
            else:
                x = d - 5 if m[3] else d + 0.15
                if not m[3]: son.append({'t': x, 'nombre': 'roce', 'args': [0.32, 3400]})
            gestos.append({'k': i, 'id': G['id'], 't': x, 'hasta': e, 'ya': m[3] != '!' and bool(m[3]), 'llano': m[3] != '!'})
    o = {k: o[k] for k in ('grupos', 'dur', 'finVoz', 'finGancho')}; o['finGancho'] = max(2.6, min(4.4, next(p['hasta'] for p in planos)))
    return {**o, 'caso': cid, 'ancho': 1080, 'alto': 1920, 'bitrate': 14_000_000, 'fps': FPS, 'planos': planos, 'paginas': paginas, 'gestos': gestos, 'portada': portada or 1.5, 'ppu': 640, 'rotulo': {'tipo': 'corto', 'gancho': g['gancho'], 'titulo': C['titulo'], 'fecha': C['fecha'], 'ayuda': AYUDA.get(cid)}}, wav, cortes_voz, son, v

# ---------- sonido ----------
def cama(dur, sustos, finvoz):
    """Fondo propio: habitación en silencio, bajo de cuerda muy grave con una segunda menor que va y viene, y la mecha. Calla mientras algo acecha."""
    n = int(dur * SR); t = np.arange(n) / SR; r = np.random.default_rng(11); s = lambda f, v=0.0: np.sin(2 * np.pi * (f * t + v * np.sin(2 * np.pi * 0.11 * t)))
    x = 0.5 * s(55) + 0.35 * s(55.4, 0.6) + 0.22 * s(82.4) + 0.16 * s(110.3, 0.5) + 0.12 * s(116.5) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 17 - 1.5)) ** 2 + 0.07 * s(164.8) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 23)) ** 2
    x *= 0.75 + 0.25 * np.sin(2 * np.pi * t / 9.5); aire = np.convolve(r.normal(size=n), np.ones(60) / 60, 'same') * 0.35; mecha = np.zeros(n)
    for i in r.integers(0, max(1, n - 900), int(dur * 1.6)): mecha[i:i + 700] += r.normal(size=700) * np.exp(-np.arange(700) / 60) * r.uniform(0.05, 0.28)
    e = np.ones(n)
    for a in sustos: e *= 1 - 0.8 * np.clip((t - a) / 0.25, 0, 1) * np.clip((a + ACECHO + 1.6 - t) / 1.2, 0, 1)
    e *= np.clip(t / 0.8, 0, 1) * np.clip((dur - t) / 1.2, 0, 1) * (1 + 0.9 * np.clip((t - finvoz) / 1.0, 0, 1)); return np.stack([(x * 0.05 + aire * 0.03 + mecha * 0.12) * e, (x * 0.05 + np.roll(aire, 9000) * 0.03 + np.roll(mecha, 40) * 0.08) * e], 1)
def mezcla(g, o, voces, son, destino):
    n = int(o['dur'] * SR); y = cama(o['dur'], [q['t'] for q in son if q['nombre'] == 'latido'], o['finVoz'])[:n]; hechos = {}
    g.expose_function('sonido', lambda i, b: hechos.__setitem__(i, np.frombuffer(base64.b64decode(b), '<f4').reshape(-1, 2)) and None); g.evaluate('(l) => ruidos(l)', son)
    for i, q in enumerate(son):
        x = hechos[i]; a = int(q['t'] * SR); assert np.abs(x).max() > 1e-3, q
        if a < 0: x = x[-a:]; a = 0
        x = x[:max(0, n - a)]; y[a:a + len(x)] += x * (0.95 if q.get('fuerte') else 0.55)
    for x, t in voces: a = int(t * SR); x = x[:max(0, n - a)]; y[a:a + len(x)] += x[:, None]
    sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(destino)], input=y.astype('<f4').tobytes(), check=True)
def nivel(f):
    s = sp.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128=peak=true', '-f', 'null', '-'], stderr=sp.PIPE).stderr.decode('utf8', 'replace').rsplit('Summary', 1)[1]; return float(re.search(r'I:\s+(-?[\d.]+)', s)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', s)[1])
hora = lambda s: '%02d:%02d:%02d,%03d' % (s // 3600, s // 60 % 60, s % 60, round(s * 1000) % 1000)
def subtitulos(srt, donde):
    out = []
    for i, (pal, a) in enumerate(srt):
        act = []
        def suelta():
            if not act: return
            z = ' '.join(p[1] for p in act); c = min((k for k, l in enumerate(z) if l == ' '), key=lambda k: abs(k - len(z) / 2), default=0) if len(z) > 42 else 0; out.append([act[0][2] + a - 0.05, act[-1][3] + a + 0.35, z[:c] + '\n' + z[c + 1:] if c else z]); act.clear()
        for p in pal:
            if act and (len(' '.join(q[1] for q in act)) + len(p[1]) > 80 or re.search(r'[.?!]$', act[-1][1]) and len(' '.join(q[1] for q in act)) > 28): suelta()
            act.append(p)
        suelta()
    for q, z in zip(out, out[1:]): q[1] = min(q[1], z[0] - 0.04)
    donde.write_text('\n'.join(f'{i + 1}\n{hora(a)} --> {hora(b)}\n{s}\n' for i, (a, b, s) in enumerate(out)), 'utf8', newline='\n')

# ---------- grabación ----------
def pagina(nav, o, crudo=None, fotos=None):
    ctx = nav.new_context(viewport={'width': 640, 'height': 360}, service_workers='block'); g = ctx.new_page(); g.set_default_timeout(0); g.on('pageerror', lambda e: print('  ERROR', e, flush=True)); g.on('console', lambda c: print('  ', c.text, flush=True) if c.type == 'error' else None)
    g.expose_function('escribe', lambda s: crudo.write(base64.b64decode(s)) and None); g.expose_function('foto', lambda n, s: fotos.__setitem__(n, base64.b64decode(s))); g.goto('http://localhost:8796/scripts/crimenes/video.html'); g.wait_for_function('window.lista'); return ctx, g
def lamina(fotos, o, f):
    from PIL import Image
    alta = o['alto'] > o['ancho']; w, h, n = (225, 400, 9) if alta else (480, 270, 5); L = Image.new('RGB', (w * n, h * -(-len(fotos) // n)))
    for i, (_, b) in enumerate(sorted(fotos.items())): L.paste(Image.open(io.BytesIO(b)).convert('RGB').resize((w, h), Image.LANCZOS), (i % n * w, i // n * h))
    L.save(f, quality=88); print('  ', f, len(fotos), flush=True)
def haz(nav, cid):
    ini = time.time(); es = modo == 'largo'
    if es: o, voces, son, caps, srt = largo(cid); voces = [(voz16(w), t) for w, t in voces]
    else:
        o, wav, huecos, son, v = corto(cid); voces = []
        if wav:
            x = voz16(wav); a = 0; t = S.ENTRA
            for c, h in huecos + [(len(x) / SR, 0)]: b = int(c * SR); voces.append((x[a:b], t)); t += (b - a) / SR + h; a = b
        print(f"{cid}: voz {v['dur']:.1f} s x{v['ritmo']:.2f} acierto {v['acierto']:.2f} {v['raros']}", flush=True)
    fotos = {}
    if LAMINA or op('--fotos'):
        q = [float(z) for z in op('--fotos').split(',')] if op('--fotos') else sorted({p['desde'] + (p['hasta'] - p['desde']) * 0.88 for p in o['planos']} | {2.0, o['dur'] - 1.5}); ctx, g = pagina(nav, o, None, fotos); g.evaluate('(o) => graba(o)', {**o, 'portada': None, 'fotos': [round(z * FPS) / FPS for z in q], **({'ancho': 1920, 'alto': 1080} if es else {})}); ctx.close(); lamina(fotos, o, TALLER / f'{modo}-{cid}.jpg'); print('  ', f"{o['dur']} s", flush=True); return
    d = carpeta(cid); d.mkdir(parents=True, exist_ok=True); f = d / (f'{cid}.mp4' if es else f'{cid}-short.mp4'); crudo, son_ = TALLER / f'{modo}-{cid}.h264', TALLER / f'{modo}-{cid}.wav'
    with open(crudo, 'wb') as fv: ctx, g = pagina(nav, o, fv, fotos); mezcla(g, o, voces, son, son_); r = g.evaluate('(o) => graba(o)', o); ctx.close()
    I, _ = nivel(son_); color = 'h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1'
    sp.run(['ffmpeg', '-v', 'error', '-y', '-r', str(FPS), '-i', str(crudo), '-i', str(son_), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-bsf:v', color, '-af', f'volume={-14 - I + 0.4:.2f}dB,alimiter=limit=0.8:attack=2:release=60:level=false', '-ar', '48000', '-c:a', 'aac', '-b:a', '320k' if es else '256k', '-movflags', '+faststart', '-metadata', f"title={CASO[cid]['titulo']} · Crímenes de Cartagena", '-metadata:s:a:0', 'language=spa', str(f)], check=True)
    if es: subtitulos(srt, d / f'{cid}.es.srt'); (d / 'capitulos.json').write_text(json.dumps(caps, ensure_ascii=False), 'utf8')
    else: (d / 'portada.jpg').write_bytes(fotos['portada'])
    crudo.unlink(); son_.unlink(); print(f"{cid} {modo}: {o['dur']} s, {r['cuadros']} cuadros, {f.stat().st_size / 1e6:.0f} MB, volumen {nivel(f)}, {time.time() - ini:.0f} s de trabajo", flush=True)

# Miniaturas: página, piezas abiertas, foco y rótulo
MINI = {'sanroque': (1, ['cuartos'], [0.2, 0.5, -0.3], ['Las llaves,', 'puestas']), 'piedra': (0, ['puerta'], [0.5, 0.6, 0.2], ['Un olor que', 'no se iba']), 'habaneros': (1, ['disparo'], [0.4, 0.6, 0], ['Un disparo,', 'dos versiones']), 'chipe': (1, ['multitud'], [0, 0.5, 0.1], ['Todos contra', 'un hombre']), 'aljorra': (1, ['bajo'], [0.6, 0.35, 0.2], ['Debajo de', 'la cama']), 'romero': (2, ['jaula'], [0.4, 0.7, 0.1], ['Pena de', 'la vida']), 'borja': (2, ['llama'], [0.4, 0.75, 0], ['Nadie abrió', 'la puerta']), 'sanjulian': (1, ['fuego'], [0.4, 0.7, 0], ['¿Quién', 'disparó?']), 'descargador': (2, ['nombres'], [0, 0.65, -0.2], ['Siete', 'lámparas']), 'pan': (1, ['boticario', 'dentro'], [0.3, 0.6, 0], ['Estaba en', 'la harina']), 'copas': (2, ['copas'], [0.3, 0.6, 0], ['Las tres', 'copas']), 'portman': (1, ['chorro'], [0.4, 0.6, 0], ['La víctima', 'fue el mar'])}
def mini(nav, cid):
    k, ab, foco, tx = MINI[cid]; fotos = {}; o = {'caso': cid, 'ancho': 1920, 'alto': 1080, 'fps': FPS, 'dur': 3, 'fotos': [2.0], 'planos': [{'desde': 0, 'hasta': 3, 'k': k, 'foco': foco, 'corte': True, 'lado': -0.85, 'zoom': 0.9}], 'paginas': [{'t': 0, 'de': k + 1, 'a': k + 1, 'dura': 0}], 'gestos': [{'k': k, 'id': g, 't': -9, 'hasta': 99, 'ya': True} for g in ab], 'rotulo': {'tipo': 'mini', 'mini': tx, 'fecha': CASO[cid]['fecha'].replace(' y ', '-').replace('-1949', '-49')}}
    ctx, g = pagina(nav, o, None, fotos); g.evaluate('(o) => graba(o)', o); ctx.close(); from PIL import Image
    d = carpeta(cid); d.mkdir(parents=True, exist_ok=True); Image.open(io.BytesIO(next(iter(fotos.values())))).convert('RGB').resize((1280, 720), Image.LANCZOS).save(d / 'miniatura.jpg', quality=92); print('miniatura', cid, flush=True)

if __name__ == '__main__':
    if modo == 'textos': import textos_crimenes  # noqa
    elif modo == 'voz':
        for c in quienes: largo(c); print(c, flush=True)
    else:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            for c in quienes: nav = p.chromium.launch(**S.CHROME); (mini if modo == 'mini' else haz)(nav, c); nav.close()
