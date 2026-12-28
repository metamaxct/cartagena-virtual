"""Vídeos del teatro de sombras: el largo (16:9, 4K) y el short (9:16), dibujados cuadro a cuadro con la propia obra.
Uso, con el servidor en marcha (python scripts/serve.py 8796):
  python scripts/sombras/videos.py sirio largo | short | mini | textos      # maquetas/sombras/1-sirio/; también animas, mina, gines, hospital, teatro, arsenal, sol, fiebre, baron, tetuan, mancha y castillitos
  --otro: el largo con el otro final (para revisarlo)
  --audio: rehace solo el sonido y se lo cambia al vídeo que ya hay, sin tocar la imagen (guarda la pista vieja en anterior/)
  --lamina [cada cuántos segundos]: solo fotogramas en una lámina · --fotos 12.3,14: esos segundos
Todo lo propio de cada historia está en guion/<historia>.json (textos, frases y planos del short) y montaje/<historia>.js (cómo se rueda cada plano).
El largo usa la voz de la obra (raw/cora/<historia>/); el short, su propia toma (raw/cora/sombras-shorts/<historia>.mp3)."""
import base64, io, json, re, subprocess as sp, sys, time
from pathlib import Path
ID, *QUE = sys.argv[1:]; modo = QUE[0]; op = lambda n, d=None: (QUE[QUE.index(n) + 1] if QUE.index(n) + 1 < len(QUE) else d) if n in QUE else None
RAIZ = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RAIZ / 'scripts/crimenes')); sys.argv = ['videos.py', 'sombras']; import videos as V, numpy as np
S, SR, FPS, SALE, TALLER = V.S, V.SR, V.FPS, RAIZ / 'maquetas/sombras' / json.loads((Path(__file__).with_name('guion') / f'{ID}.json').read_text('utf8'))['video']['carpeta'], V.TALLER / 'sombras' / ID; TALLER.mkdir(parents=True, exist_ok=True); S.MAXVOZ = 60; PAGINA = 'sombras.html' + ('' if ID == 'sirio' else f'?h={ID}'); WEB = 'https://metamaxct.github.io/cartagena-virtual/' + f'historias/{ID}.html'
G = json.loads((RAIZ / f'scripts/sombras/guion/{ID}.json').read_text('utf8')); C = G['video']; GANCHO, TITULO, FECHA, ENTRADA, COLA = C['gancho'], C['titulo'], C['fecha'], 5.4, 8.0; CORTO = list(zip(C.get('planos', []), G['corto']))
SONIDOS = re.findall(r'^export const (\w+)', (RAIZ / 'src/sombras/sonido.js').read_text('utf8'), re.M); VOCES = RAIZ / f'raw/cora/{ID}'
MUDO = "const r=(n)=>(...a)=>window.anota?.(n,a);export const enciende=()=>{},calla=()=>{};" + ''.join(f"export const {n}=r('{n}');" for n in SONIDOS if n != 'calla')
def abre(nav, w, h, crudo, fotos, trozos):
    ctx = nav.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, service_workers='block'); g = ctx.new_page(); g.set_default_timeout(0); g.on('pageerror', lambda e: print('  ERROR', e, flush=True)); g.on('console', lambda c: print('  ', c.text, flush=True) if c.type == 'error' else None)
    g.route(re.compile(r'/sonido\.js$'), lambda r: r.fulfill(content_type='text/javascript', body=MUDO)); g.expose_function('escribe', lambda s: crudo.write(base64.b64decode(s)) and None); g.expose_function('foto', lambda n, s: fotos.__setitem__(n, base64.b64decode(s))); g.expose_function('trozo', lambda s: trozos.append(np.frombuffer(base64.b64decode(s), '<f4').reshape(-1, 2)))
    g.goto('http://localhost:8796/' + PAGINA); g.wait_for_function('window.sombras'); g.evaluate("()=>document.fonts.ready.then(()=>true)"); g.evaluate((Path(__file__).with_name('montaje') / f'{ID}.js').read_text('utf8') + ';0'); g.evaluate((Path(__file__).with_name('graba.js')).read_text('utf8')); return ctx, g
def corto():
    textos = [f for _, f in CORTO]; wav, v = V.toma(ID, textos, RAIZ / 'raw/cora/sombras-shorts'); S.GUION[ID] = {'frases': [{'cruda': f, 'planos': []} for f in textos], 'gancho': GANCHO}; viejo = S.voz; S.voz = lambda m: (wav, v); o = S.monta(ID)[2]; S.voz = viejo
    P = v['pal']; E = S.ENTRA; planos = []
    def di(k, w, n=0):
        L = [p[2] for p in P if p[0] == k and (not w or S.llano(p[1]) == S.llano(w))]
        if len(L) <= n: raise SystemExit(f'no se oye «{w}» en la frase {k}: ' + ' '.join(p[1] for p in P if p[0] == k))
        return L[n] + E
    for k, (pl, _) in enumerate(CORTO):  # plano^palabra con la que entra; con «!» entra justo en ella
        for p in pl.split(): n, _, w = p.partition('^'); planos.append({'plano': n.rstrip('!'), 't': 0 if not planos else round((di(k, w) - (0 if n.endswith('!') else 0.14)) * FPS) / FPS})
    for n, M in C.get('marcas', {}).items():  # instantes que necesita un plano: [frase, palabra, cuál, desvío]
        p = next(q for q in planos if q['plano'] == n)
        for m, q in M.items(): z = [float(round(di(k, w, c) + d - p['t'], 3)) for k, w, c, d in q]; p[m] = z if len(z) > 1 else z[0]
    print(f"voz {v['dur']:.1f} s x{v['ritmo']:.2f} acierto {v['acierto']:.2f} {v['raros']}", planos, flush=True)
    return {'tipo': 'corto', 'ancho': 1080, 'alto': 1920, 'fps': FPS, 'bitrate': 16_000_000, 'dur': round((o['finVoz'] + 4.0) * FPS) / FPS, 'finVoz': o['finVoz'], 'finGancho': o['finGancho'], 'gancho': GANCHO, 'titulo': TITULO, 'fecha': FECHA, 'cierre': C['cierre'], 'grupos': o['grupos'], 'planos': planos, 'portada': C.get('portada', 2.6)}, [(V.voz16(wav), E)], v
def suena(g, trozos, r, voces, f, musica=0):
    """Voz al frente y la banda de la obra debajo: se aparta mientras Cora habla"""
    n = int(r['dur'] * SR); trozos.clear(); g.evaluate('([l,d])=>banda(l,d)', [r['ruidos'], r['dur']]); y = np.concatenate(trozos)[:n].astype('f8'); y = np.pad(y, ((0, n - len(y)), (0, 0))) + musica; hab = np.zeros((n, 1))
    for x, t in voces: a = int(t * SR); x = x[:max(0, n - a)]; hab[a:a + len(x), 0] += x
    k = int(0.3 * 1000); env = np.abs(hab[: n // 48 * 48, 0]).reshape(-1, 48).max(1); env = np.convolve(env, np.ones(k) / k, 'same'); env = np.interp(np.arange(n), np.arange(len(env)) * 48, env); t = np.arange(n) / SR
    y *= (1 - 0.5 * np.clip(env / 0.05, 0, 1))[:, None]; m = np.abs(hab[:, 0]) > 0.02; m[:9] = True; db = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9); print(f'  voz {db(hab[m, 0]):.1f} dB sobre una banda de {db(y[m].mean(1)):.1f} dB; la banda llega a {np.abs(y).max():.2f}', flush=True)
    z = (y * 0.9 + hab) * (np.clip(t / 0.5, 0, 1) * np.clip((r['dur'] - t) / 1.2, 0, 1))[:, None]; sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', str(f)], input=z.astype('<f4').tobytes(), check=True)
def cambia(f, wav, I, dur):
    """pone el sonido nuevo a un vídeo ya hecho; la pista vieja queda en anterior/"""
    largo = lambda q: float(sp.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', str(q)], capture_output=True, text=True, check=True).stdout); assert abs(largo(f) - dur) < 0.05, f'{f.name}: dura {largo(f)} y la obra {dur}'
    ant = f.parent / 'anterior' / f'{f.stem}-sonido.m4a'; ant.parent.mkdir(exist_ok=True); nuevo = f.with_name(f.stem + '-nuevo.mp4')
    if not ant.exists(): sp.run(['ffmpeg', '-v', 'error', '-i', str(f), '-map', '0:a', '-c', 'copy', str(ant)], check=True)
    sp.run(['ffmpeg', '-v', 'error', '-y', '-i', str(f), '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', f'volume={-14 - I + 0.4:.2f}dB,aresample=192000,alimiter=limit=0.8:attack=2:release=60:level=false,aresample=48000', '-ar', '48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', '-metadata:s:a:0', 'language=spa', str(nuevo)], check=True); nuevo.replace(f)
def haz(nav):
    ini = time.time(); largo = modo == 'largo'; fotos, trozos = {}, []; SALE.mkdir(parents=True, exist_ok=True)
    if modo == 'mini':
        from PIL import Image; ctx, g = abre(nav, 1920, 1080, None, fotos, trozos); g.evaluate('(o)=>graba(o)', {'tipo': 'mini', 'ancho': 1920, 'alto': 1080, 'fps': FPS, 'mini': C['mini'], 'sello': C['sello']}); ctx.close(); Image.open(io.BytesIO(fotos['mini'])).convert('RGB').resize((1280, 720), Image.LANCZOS).save(SALE / 'miniatura.jpg', quality=92); print('miniatura'); return
    o, voces, v = ({'tipo': 'largo', 'ancho': 3840, 'alto': 2160, 'fps': FPS, 'bitrate': 30_000_000, 'entrada': ENTRADA, 'cola': COLA, 'titulo': TITULO, 'sub': C['sub'], 'cierre': C['cierre'], 'elige': {'si': 'no', 'no': 'si'}[C.get('elige', 'si')] if '--otro' in QUE else C.get('elige', 'si'), 'aire': C.get('aire', [1, 1, 0])}, None, None) if largo else corto(); ver = '--lamina' in QUE or '--fotos' in QUE
    if ver: o['fotos'] = [round(float(z) * FPS) / FPS for z in op('--fotos').split(',')] if '--fotos' in QUE else float(op('--lamina', None) or (6 if largo else 1)); o.update({'ancho': 1280, 'alto': 720} if largo else {})
    solo = '--audio' in QUE; crudo, wav = TALLER / f'{modo}.h264', TALLER / f'{modo}.wav'
    if solo: o['fotos'] = []; o.update({'ancho': 1280, 'alto': 720} if largo else {'ancho': 540, 'alto': 960})
    with open(crudo, 'wb') as fv: ctx, g = abre(nav, o['ancho'], o['alto'], fv, fotos, trozos); r = g.evaluate('(o)=>graba(o)', o)
    if largo: voces = [(V.voz16(VOCES / f"{q['id']}.mp3"), q['t']) for q in r['voces'] if (VOCES / f"{q['id']}.mp3").exists()]
    print(modo, f"{r['dur']:.1f} s, {r['cuadros']} cuadros en {r['seg']} s", [(q['id'], round(q['t'], 1)) for q in r['voces']] if largo else '', r['caps'], flush=True); suena(g, trozos, r, voces, wav); ctx.close()
    if ver: V.lamina(fotos, o, TALLER / (modo + ('-otro' if '--otro' in QUE else '') + '.jpg')); return
    f = SALE / (f'{ID}.mp4' if largo else f'{ID}-short.mp4'); I, _ = V.nivel(wav)
    if solo: cambia(f, wav, I, r['dur']); assert not largo or json.loads((SALE / 'capitulos.json').read_text('utf8')) == r['caps'], 'los capítulos no coinciden'; crudo.unlink(); print(f'  {f.name}: sonido cambiado, volumen {V.nivel(f)}, {time.time() - ini:.0f} s de trabajo', flush=True); return
    sp.run(['ffmpeg', '-v', 'error', '-y', '-r', str(FPS), '-i', str(crudo), '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-bsf:v', 'h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1', '-af', f'volume={-14 - I + 0.4:.2f}dB,aresample=192000,alimiter=limit=0.8:attack=2:release=60:level=false,aresample=48000', '-ar', '48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', '-metadata', f'title={TITULO} · {FECHA}', '-metadata:s:a:0', 'language=spa', str(f)], check=True)
    if largo:
        VOZ = S.node("import {VOZ} from './src/sombras/" + ('voz.js' if ID == 'sirio' else f'voz/{ID}.js') + "'; console.log(JSON.stringify(VOZ))"); out = []
        for q in r['voces']:
            z = VOZ[q['id']]
            for i, (a, s) in enumerate(z['r']): b = z['r'][i + 1][0] if i + 1 < len(z['r']) else z['d'] + 0.4; c = min((k for k, l in enumerate(s) if l == ' '), key=lambda k: abs(k - len(s) / 2)) if len(s) > 42 else 0; out.append((q['t'] + a, q['t'] + b - 0.04, s[:c] + '\n' + s[c + 1:] if c else s))
        (SALE / f'{ID}.es.srt').write_text('\n'.join(f'{i + 1}\n{V.hora(a)} --> {V.hora(b)}\n{s}\n' for i, (a, b, s) in enumerate(out)), 'utf8', newline='\n'); (SALE / 'capitulos.json').write_text(json.dumps(r['caps']), 'utf8')
    else: (SALE / 'portada.jpg').write_bytes(fotos['portada'])
    crudo.unlink(); print(f'  {f.name}: {f.stat().st_size / 1e6:.0f} MB, volumen {V.nivel(f)}, {time.time() - ini:.0f} s de trabajo', flush=True)
def textos():
    caps = json.loads((SALE / 'capitulos.json').read_text('utf8')); lista = '\n'.join(['0:00 ' + TITULO] + [f'{int(t) // 60}:{int(t) % 60:02d} {C["capitulos"][i]}' for t, i in caps][1:])
    NOTA = C['nota'] + ' En la página, el botón «Qué es real» lo separa y cita las fuentes.\n\nTeatro de sombras hecho por código. Manos y recortes generados con Gemini: no retratan a nadie. Narración con voz sintética (Cora, ElevenLabs). Sonidos creados por código y con grabaciones libres (CC0) de BigSoundBank y PDSounds.'; NOTA = NOTA.replace('por código y con', 'por código, generados con ElevenLabs y con') if ID in ('sol', 'fiebre', 'baron', 'tetuan', 'mancha', 'castillitos') else NOTA
    AVISO, TX, TAGS, ET = C['aviso'], C['texto'], C['tags'], 'ETIQUETAS\n' + C['etiquetas']; pon = lambda f, s: (SALE / f).write_text(s, 'utf8', newline='\n')
    pon('youtube.txt', f"""TÍTULO
{C['yt']}

DESCRIPCIÓN
{TX}

Este es uno de los dos finales. {C['otro']} Gratis, en el navegador:
{WEB}

{lista}

{AVISO}

{NOTA}

{TAGS}

{ET}

AL SUBIRLO
Vídeo: {ID}.mp4 · Miniatura: miniatura.jpg · Subtítulos: {ID}.es.srt · Público: «No, no está creado para niños».
""")
    pon('short-youtube.txt', f"""TÍTULO
{C['corto']}

DESCRIPCIÓN
{TX}

La historia entera, con la luz en tu mano y dos finales, gratis en el navegador: {WEB}

{AVISO}

{NOTA}

#Shorts {TAGS}

{ET}, shorts

AL SUBIRLO
Vídeo: {ID}-short.mp4 · Vídeo relacionado: {ID}.mp4 · Público: «No, no está creado para niños» · Los enlaces de la descripción de un Short no se pueden pulsar: por eso la dirección sale también al final.
""")
    pon('short-instagram.txt', f"""TEXTO
{C['ig'][0]}

{TX}

🕯️ {C['ig'][1]} La historia entera tiene dos finales y es gratis: enlace en la bio.
🔊 Mejor con sonido y a oscuras.

{NOTA}

{TAGS} #Reels

AL SUBIRLO
Vídeo: {ID}-short.mp4 · Portada: portada.jpg · Enlace para la bio: {WEB} · Texto alternativo: {C['alt']}
"""); print('textos')
if __name__ == '__main__':
    if modo == 'textos': textos(); sys.exit()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p: nav = p.chromium.launch(**S.CHROME); haz(nav); nav.close()
