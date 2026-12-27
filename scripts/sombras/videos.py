"""Vídeos del teatro de sombras: el largo (16:9, 4K) y el short (9:16), dibujados cuadro a cuadro con la propia obra.
Uso, con el servidor en marcha (python scripts/serve.py 8796):
  python scripts/sombras/videos.py largo | short | mini | textos      # maquetas/sombras/1-sirio/
  --lamina [cada cuántos segundos]: solo fotogramas en una lámina · --fotos 12.3,14: esos segundos
El largo usa la voz de la obra (raw/cora/sirio); el short, su propia toma (raw/cora/sombras-shorts/sirio.mp3) y el guion CORTO de aquí abajo."""
import base64, io, json, re, subprocess as sp, sys, time
from pathlib import Path
QUE = sys.argv[1:]; modo = QUE[0]; op = lambda n, d=None: (QUE[QUE.index(n) + 1] if QUE.index(n) + 1 < len(QUE) else d) if n in QUE else None
RAIZ = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RAIZ / 'scripts/crimenes')); sys.argv = ['videos.py', 'sombras']; import videos as V, numpy as np
S, SR, FPS, SALE, TALLER = V.S, V.SR, V.FPS, RAIZ / 'maquetas/sombras/1-sirio', V.TALLER / 'sombras'; TALLER.mkdir(exist_ok=True); S.MAXVOZ = 60; WEB = 'https://metamaxct.github.io/cartagena-virtual/sombras.html'
GANCHO, TITULO, FECHA, ENTRADA, COLA = ['Mira debajo', 'de ese barco'], 'La mano de la Hormiga', 'El naufragio del Sirio, 1906', 5.4, 8.0
CORTO = [  # plano^palabra con la que entra | frase
    ('debajo', 'Baja la luz. Mira lo que hay debajo de ese barco.'),
    ('cruza', 'Es el Sirio. Cuatro de agosto de {1906.|mil novecientos seis} Cientos de emigrantes, y el mar como un plato.'),
    ('choca roca^ayudante', 'Chocó frente a Cabo de Palos. El farero y su ayudante subieron a unas cien personas a su roca.'),
    ('viejo ruina^y', 'En esa misma roca, años antes, el mar se había llevado el faro. Y a la familia del farero.'),
    ('noche', 'El barco tardó días en hundirse. Imagina que una noche suena un golpe en el casco. Otro. Otro. Cuatro.'),
    ('mano', 'Una mujer y tres niños.'), ('', '¿Sigues alumbrando, o apagas?')]
MUDO = "const r=(n)=>(...a)=>window.anota?.(n,a);export const enciende=()=>{},calla=()=>{};" + ''.join(f"export const {n}=r('{n}');" for n in 'ambiente casco puerta crece fosforo ola cruje'.split())
def abre(nav, w, h, crudo, fotos, trozos):
    ctx = nav.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, service_workers='block'); g = ctx.new_page(); g.set_default_timeout(0); g.on('pageerror', lambda e: print('  ERROR', e, flush=True)); g.on('console', lambda c: print('  ', c.text, flush=True) if c.type == 'error' else None)
    g.route(re.compile(r'/sonido\.js$'), lambda r: r.fulfill(content_type='text/javascript', body=MUDO)); g.expose_function('escribe', lambda s: crudo.write(base64.b64decode(s)) and None); g.expose_function('foto', lambda n, s: fotos.__setitem__(n, base64.b64decode(s))); g.expose_function('trozo', lambda s: trozos.append(np.frombuffer(base64.b64decode(s), '<f4').reshape(-1, 2)))
    g.goto('http://localhost:8796/sombras.html'); g.wait_for_function('window.sombras'); g.evaluate("()=>document.fonts.ready.then(()=>true)"); g.evaluate((Path(__file__).with_name('graba.js')).read_text('utf8')); return ctx, g
def corto():
    textos = [f for _, f in CORTO]; wav, v = V.toma('sirio', textos, RAIZ / 'raw/cora/sombras-shorts'); S.GUION['sirio'] = {'frases': [{'cruda': f, 'planos': []} for f in textos], 'gancho': GANCHO}; viejo = S.voz; S.voz = lambda m: (wav, v); o = S.monta('sirio')[2]; S.voz = viejo
    P = v['pal']; E = S.ENTRA; di = lambda k, w, n=0: [p[2] for p in P if p[0] == k and S.llano(p[1]) == w][n] + E; planos = []
    for k, (pl, _) in enumerate(CORTO):
        for i, p in enumerate(pl.split()): n, _, w = p.partition('^'); planos.append({'plano': n, 't': 0 if not planos else round(((di(k, w) if w else next(q[2] for q in P if q[0] == k) + E) - (0 if n == 'choca' else 0.14)) * FPS) / FPS})
    N = next(p for p in planos if p['plano'] == 'noche'); N['golpes'] = [float(round(z - N['t'], 3)) for z in (di(4, 'golpe'), di(4, 'otro') - 0.34, di(4, 'otro', 1) - 0.34, di(4, 'cuatro') - 0.34)]; M = planos[-1]; M['crece'] = float(next(q[2] for q in P if q[0] == 6) + E - 0.3 - M['t'])
    print(f"voz {v['dur']:.1f} s x{v['ritmo']:.2f} acierto {v['acierto']:.2f} {v['raros']}", planos, flush=True)
    return {'tipo': 'corto', 'ancho': 1080, 'alto': 1920, 'fps': FPS, 'bitrate': 16_000_000, 'dur': round((o['finVoz'] + 4.0) * FPS) / FPS, 'finVoz': o['finVoz'], 'finGancho': o['finGancho'], 'gancho': GANCHO, 'titulo': TITULO, 'fecha': FECHA, 'grupos': o['grupos'], 'planos': planos, 'portada': 2.6}, [(V.voz16(wav), E)], v
def suena(g, trozos, r, voces, f):
    """Voz al frente y la banda de la obra debajo: se aparta mientras Cora habla"""
    n = int(r['dur'] * SR); trozos.clear(); g.evaluate('([l,d])=>banda(l,d)', [r['ruidos'], r['dur']]); y = np.concatenate(trozos)[:n].astype('f8'); y = np.pad(y, ((0, n - len(y)), (0, 0))); hab = np.zeros((n, 1))
    for x, t in voces: a = int(t * SR); x = x[:max(0, n - a)]; hab[a:a + len(x), 0] += x
    k = int(0.3 * 1000); env = np.abs(hab[: n // 48 * 48, 0]).reshape(-1, 48).max(1); env = np.convolve(env, np.ones(k) / k, 'same'); env = np.interp(np.arange(n), np.arange(len(env)) * 48, env); t = np.arange(n) / SR
    y *= (1 - 0.5 * np.clip(env / 0.05, 0, 1))[:, None]; m = np.abs(hab[:, 0]) > 0.02; db = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9); print(f'  voz {db(hab[m, 0]):.1f} dB sobre una banda de {db(y[m].mean(1)):.1f} dB; la banda llega a {np.abs(y).max():.2f}', flush=True)
    z = (y * 0.9 + hab) * (np.clip(t / 0.5, 0, 1) * np.clip((r['dur'] - t) / 1.2, 0, 1))[:, None]; sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', str(f)], input=z.astype('<f4').tobytes(), check=True)
def haz(nav):
    ini = time.time(); largo = modo == 'largo'; fotos, trozos = {}, []; SALE.mkdir(parents=True, exist_ok=True)
    if modo == 'mini':
        from PIL import Image; ctx, g = abre(nav, 1920, 1080, None, fotos, trozos); g.evaluate('(o)=>graba(o)', {'tipo': 'mini', 'ancho': 1920, 'alto': 1080, 'fps': FPS, 'mini': ['Algo subió', 'del mar'], 'sello': 'Cabo de Palos'}); ctx.close(); Image.open(io.BytesIO(fotos['mini'])).convert('RGB').resize((1280, 720), Image.LANCZOS).save(SALE / 'miniatura.jpg', quality=92); print('miniatura'); return
    o, voces, v = ({'tipo': 'largo', 'ancho': 3840, 'alto': 2160, 'fps': FPS, 'bitrate': 30_000_000, 'entrada': ENTRADA, 'cola': COLA}, None, None) if largo else corto(); ver = '--lamina' in QUE or '--fotos' in QUE
    if ver: o['fotos'] = [round(float(z) * FPS) / FPS for z in op('--fotos').split(',')] if '--fotos' in QUE else float(op('--lamina', None) or (6 if largo else 1)); o.update({'ancho': 1280, 'alto': 720} if largo else {})
    crudo, wav = TALLER / f'{modo}.h264', TALLER / f'{modo}.wav'
    with open(crudo, 'wb') as fv: ctx, g = abre(nav, o['ancho'], o['alto'], fv, fotos, trozos); r = g.evaluate('(o)=>graba(o)', o)
    if largo: voces = [(V.voz16(RAIZ / f"raw/cora/sirio/{q['id']}.mp3"), q['t']) for q in r['voces']]
    print(modo, f"{r['dur']:.1f} s, {r['cuadros']} cuadros en {r['seg']} s", [(q['id'], round(q['t'], 1)) for q in r['voces']] if largo else '', r['caps'], flush=True); suena(g, trozos, r, voces, wav); ctx.close()
    if ver: V.lamina(fotos, o, TALLER / f'{modo}.jpg'); return
    f = SALE / ('sirio.mp4' if largo else 'sirio-short.mp4'); I, _ = V.nivel(wav)
    sp.run(['ffmpeg', '-v', 'error', '-y', '-r', str(FPS), '-i', str(crudo), '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-bsf:v', 'h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1', '-af', f'volume={-14 - I + 0.4:.2f}dB,alimiter=limit=0.8:attack=2:release=60:level=false', '-ar', '48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', '-metadata', f'title={TITULO} · {FECHA}', '-metadata:s:a:0', 'language=spa', str(f)], check=True)
    if largo:
        VOZ = S.node("import {VOZ} from './src/sombras/voz.js'; console.log(JSON.stringify(VOZ))"); out = []
        for q in r['voces']:
            z = VOZ[q['id']]
            for i, (a, s) in enumerate(z['r']): b = z['r'][i + 1][0] if i + 1 < len(z['r']) else z['d'] + 0.4; c = min((k for k, l in enumerate(s) if l == ' '), key=lambda k: abs(k - len(s) / 2)) if len(s) > 42 else 0; out.append((q['t'] + a, q['t'] + b - 0.04, s[:c] + '\n' + s[c + 1:] if c else s))
        (SALE / 'sirio.es.srt').write_text('\n'.join(f'{i + 1}\n{V.hora(a)} --> {V.hora(b)}\n{s}\n' for i, (a, b, s) in enumerate(out)), 'utf8', newline='\n'); (SALE / 'capitulos.json').write_text(json.dumps(r['caps']), 'utf8')
    else: (SALE / 'portada.jpg').write_bytes(fotos['portada'])
    crudo.unlink(); print(f'  {f.name}: {f.stat().st_size / 1e6:.0f} MB, volumen {V.nivel(f)}, {time.time() - ini:.0f} s de trabajo', flush=True)
def textos():
    caps = json.loads((SALE / 'capitulos.json').read_text('utf8')); N = ['El faro viejo', 'Las cuatro de la tarde', 'Cien en la roca', 'Nueve noches', 'El último crujido']; lista = '\n'.join(['0:00 La mano de la Hormiga'] + [f'{int(t) // 60}:{int(t) % 60:02d} {N[i]}' for t, i in caps][1:])
    NOTA = 'Qué es real: el naufragio del Sirio frente a Cabo de Palos (4 de agosto de 1906), el rescate del Joven Miguel, los náufragos que acogió el farero de la Hormiga y el temporal que destruyó el faro anterior (que murió la familia del farero lo cuenta una sola fuente). La fecha en que se hundió no está clara: unas fuentes dicen el 13 de agosto y otras, el 21. La mano, los golpes, el zapato y lo que «cuentan» son un cuento nuestro: no conocemos ninguna leyenda sobre esto. En la página, el botón «Qué es real» lo separa y cita las fuentes.\n\nTeatro de sombras hecho por código. Manos y recortes generados con Gemini: no retratan a nadie. Narración con voz sintética (Cora, ElevenLabs). Sonidos creados por código.'
    AVISO = 'Aviso: historia de miedo sobre un naufragio real. No muestra heridas ni cuerpos.'; TX = 'Agosto de 1906. Un barco lleno de emigrantes choca contra un bajo frente a Cabo de Palos y tarda días en hundirse. Una noche, alguien golpea el casco. Cuatro veces.'
    TAGS = '#Cartagena #CaboDePalos #Sirio #HistoriasDeMiedo #TeatroDeSombras #RegiónDeMurcia'; ET = 'ETIQUETAS\nSirio, naufragio del Sirio, Cabo de Palos, islas Hormigas, Cartagena, historias de miedo, cuento de terror, teatro de sombras, sombras chinas, leyendas, faro, Región de Murcia, naufragios'
    pon = lambda f, s: (SALE / f).write_text(s, 'utf8', newline='\n')
    pon('youtube.txt', f"""TÍTULO
La mano de la Hormiga: una historia de miedo sobre el naufragio del Sirio

DESCRIPCIÓN
{TX}

Este es uno de los dos finales. En la página la luz la llevas tú, y puedes apagarla. Gratis, en el navegador:
{WEB}

{lista}

{AVISO}

{NOTA}

{TAGS}

{ET}

AL SUBIRLO
Vídeo: sirio.mp4 · Miniatura: miniatura.jpg · Subtítulos: sirio.es.srt · Público: «No, no está creado para niños».
""")
    pon('short-youtube.txt', f"""TÍTULO
Mira debajo de ese barco 🖐️ El Sirio, 1906

DESCRIPCIÓN
{TX}

La historia entera, con la luz en tu mano y dos finales, gratis en el navegador: {WEB}

{AVISO}

{NOTA}

#Shorts {TAGS}

{ET}, shorts

AL SUBIRLO
Vídeo: sirio-short.mp4 · Vídeo relacionado: sirio.mp4 · Público: «No, no está creado para niños» · Los enlaces de la descripción de un Short no se pueden pulsar: por eso la dirección sale también al final.
""")
    pon('short-instagram.txt', f"""TEXTO
Mira debajo de ese barco. 🖐️

{TX}

🕯️ ¿Seguirías alumbrando, o apagarías? La historia entera tiene dos finales y es gratis: enlace en la bio.
🔊 Mejor con sonido y a oscuras.

{NOTA}

{TAGS} #Reels

AL SUBIRLO
Vídeo: sirio-short.mp4 · Portada: portada.jpg · Enlace para la bio: {WEB} · Texto alternativo: Teatro de sombras. Una mano enorme sube del mar junto a un barco encallado, a la luz de una llama.
"""); print('textos')
if __name__ == '__main__':
    if modo == 'textos': textos(); sys.exit()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p: nav = p.chromium.launch(**S.CHROME); haz(nav); nav.close()
