"""Graba los vídeos de YouTube de «Cartagena en miniatura»: el recorrido guiado de cada maqueta con la voz de Cora y su sonido ambiente.
Uso, con el servidor en marcha (python scripts/serve.py 8796):
  python scripts/videos-maquetas.py teatro foro            # deja maquetas/NN-<maqueta>/<maqueta>.mp4, .srt y capitulos.json
  python scripts/videos-maquetas.py teatro --fotos 0,30,90 # solo fotogramas sueltos, para revisar
  python scripts/videos-maquetas.py teatro --tramo -4,6    # solo un trozo, sin sonido
Necesita las tomas originales en raw/cora/relaxed/<maqueta>/, Google Chrome, Playwright y ffmpeg."""
import base64, importlib.util, json, subprocess as sp, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[1]; SALE = RAIZ / 'maquetas'; TALLER = Path(tempfile.gettempdir()) / 'maquetas-video'
FPS, ANCHO, ALTO, ENTRADA, COLA, BITRATE = 30, 3840, 2160, 4.0, 9.0, 34_000_000
SIN_CORA = {'marmenor', 'socorro', 'sanpedro', 'resucitado'}  # narradas aún con la voz de ordenador; quítala de aquí al grabarla con Cora
pie = lambda m: ['metamaxct.github.io/cartagena-virtual', 'Recreación digital interpretativa · Narración: ' + ('voz sintética' if m in SIN_CORA else 'Cora (ElevenLabs)')]
arg = sys.argv[1:]; opcion = lambda n: arg[arg.index(n) + 1] if n in arg else None
fotos, tramo = opcion('--fotos'), opcion('--tramo'); base = opcion('--base') or 'http://localhost:8796/'
node = lambda c: json.loads(sp.run(['node', '--input-type=module', '-e', c], cwd=RAIZ, stdout=sp.PIPE, check=True).stdout)
catalogo = node("import {catalogo as c, ordenVideo as o} from './src/diorama/catalogo.js'; console.log(JSON.stringify(o.map(id=>c.find(d=>d.id===id))))"); ficha = {d['id']: (i + 1, d) for i, d in enumerate(catalogo)}
nombres = [a for i, a in enumerate(arg) if a in ficha and not (i and arg[i - 1].startswith('--'))] or list(ficha)

def voz(m):
    """La misma narración del juego, montada otra vez desde las tomas originales a 44,1 kHz."""
    if m in SIN_CORA: v = RAIZ / 'assets' / 'dioramas' / 'voz'; return v / f'{m}-es.mp3', json.loads((v / f'{m}-es.json').read_text('utf8'))  # sin tomas: la pista del juego
    d = TALLER / 'voz'; j = d / f'{m}-es.json'; d.mkdir(parents=True, exist_ok=True); tomas = RAIZ / 'raw' / 'cora' / 'relaxed' / m
    if not j.exists() or j.stat().st_mtime < max(p.stat().st_mtime for p in tomas.glob('*.mp3')):
        prog = ("import importlib.util,sys;s=importlib.util.spec_from_file_location('v','scripts/recorridos-voz.py');v=importlib.util.module_from_spec(s);s.loader.exec_module(v);v.SR=44100;"
                "r=v.sp.run;v.sp.run=lambda a,**k:r(['256k' if x=='64k' else x for x in a],**k);v.main()")
        sp.run([sys.executable, '-X', 'utf8', '-c', prog, m, 'es', '--grabado', str(tomas), '--salida', str(d)], cwd=RAIZ, check=True)
    return d / f'{m}-es.mp3', json.loads(j.read_text('utf8'))
def hora(s): ms = round(s * 1000); return '%02d:%02d:%02d,%03d' % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)
def subtitulos(m, tiempos, donde):
    frases = node("import {recorrido as r} from './src/diorama/recorridos/%s.js'; console.log(JSON.stringify(r.flatMap(e=>e.frases.map(f=>f.es))))" % m); out = []; T = tiempos['frases']
    for i, (f, (a, b)) in enumerate(zip(frases, T)):
        # Frases largas: en trozos de dos líneas como mucho, repartidos por su longitud
        trozos, pal = [''], f.split()
        n = max(1, -(-len(f) // 84)); meta = len(f) / n
        for w in pal:
            if len(trozos) < n and len(trozos[-1]) + len(w) / 2 > meta: trozos.append('')
            trozos[-1] = (trozos[-1] + ' ' + w).strip()
        fin = min(b + 0.3, T[i + 1][0] - 0.04 if i + 1 < len(T) else 1e9); L = sum(map(len, trozos)); t = a
        for z in trozos:
            u = t + (fin - a) * len(z) / L; c = min((k for k, l in enumerate(z) if l == ' '), key=lambda k: abs(k - len(z) / 2), default=0) if len(z) > 42 else 0
            out.append(f"{len(out) + 1}\n{hora(t + ENTRADA)} --> {hora(u + ENTRADA)}\n{z[:c] + chr(10) + z[c + 1:] if c else z}\n"); t = u
    donde.write_text('\n'.join(out), encoding='utf8', newline='\n')

TALLER.mkdir(exist_ok=True)
with sync_playwright() as P:
    nav = P.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    for m in nombres:
        num, d = ficha[m]; mp3, tiempos = (None, json.loads((RAIZ / 'assets' / 'dioramas' / 'voz' / f'{m}-es.json').read_text('utf8'))) if fotos else voz(m); ini = time.time(); aparte = '-prueba' if fotos or tramo else ''; crudo, amb = TALLER / f'{m}{aparte}.h264', TALLER / f'{m}{aparte}.f32'
        ctx = nav.new_context(viewport={'width': 2560, 'height': 1440}, device_scale_factor=1.5, service_workers='block'); g = ctx.new_page(); g.set_default_timeout(0)
        g.on('console', lambda c: print('  ', c.text, flush=True) if c.type in ('error', 'log') else None); g.on('pageerror', lambda e: print('  ERROR', e, flush=True))
        with open(crudo, 'wb') as fv, open(amb, 'wb') as fa:
            g.expose_function('escribe', lambda s: fv.write(base64.b64decode(s)) and None); g.expose_function('ambiente', lambda s: fa.write(base64.b64decode(s)) and None)
            g.expose_function('foto', lambda t, s: (TALLER / f'{m}-{t:06.1f}.png').write_bytes(base64.b64decode(s)) and None)
            g.goto(base + 'scripts/videos-maquetas.html'); g.wait_for_function('window.lista')
            o = {'id': m, 'tiempos': tiempos, 'fps': FPS, 'ancho': ANCHO, 'alto': ALTO, 'entrada': ENTRADA, 'cola': COLA, 'bitrate': BITRATE, 'titulo': d['nombre'], 'fecha': d['fecha'][0].upper() + d['fecha'][1:], 'pie': pie(m)}
            if fotos: o['fotos'] = [round(float(x) * FPS) / FPS for x in fotos.split(',')]
            if tramo: o['desde'], o['hasta'] = map(float, tramo.split(','))
            r = g.evaluate('(o) => graba(o)', o)
        ctx.close(); print(m, r['cuadros'], 'cuadros en', r['seg'], 's', flush=True)
        if fotos: continue
        dest = (TALLER if tramo else SALE / f'{num:02d}-{m}'); dest.mkdir(parents=True, exist_ok=True); mp4 = dest / (f'{m}-tramo.mp4' if tramo else f'{m}.mp4')
        color = ['-bsf:v', 'h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1']
        if tramo: sp.run(['ffmpeg', '-v', 'error', '-y', '-r', str(FPS), '-i', str(crudo), '-c', 'copy', *color, str(mp4)], check=True); continue
        # La voz manda; el ambiente ya viene bajo. Dos pasadas de volumen hasta los -14 LUFS de YouTube.
        mezcla = f'[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,adelay={int(ENTRADA * 1000)}:all=1,apad[v];[2:a][v]amix=inputs=2:duration=first:normalize=0'
        entra = ['-r', str(FPS), '-i', str(crudo), '-i', str(mp3), '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', str(amb)]; meta = 'loudnorm=I=-14:TP=-1.5:LRA=11'
        s = sp.run(['ffmpeg', '-hide_banner', *entra, '-filter_complex', f'{mezcla},{meta}:print_format=json[a]', '-map', '[a]', '-f', 'null', '-'], stderr=sp.PIPE, check=True).stderr.decode('utf8', 'replace'); q = json.loads(s[s.rindex('{'):s.rindex('}') + 1])
        fija = f"{meta}:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}:offset={q['target_offset']}:linear=true"
        sp.run(['ffmpeg', '-v', 'error', '-y', *entra, '-filter_complex', f'{mezcla},{fija},aresample=48000[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', *color, '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', '-metadata', f"title={d['nombre']} · Cartagena en miniatura", '-metadata:s:a:0', 'language=spa', str(mp4)], check=True)
        subtitulos(m, tiempos, dest / f'{m}.es.srt'); (dest / 'capitulos.json').write_text(json.dumps([[0 if i == 0 else round(e + ENTRADA, 2), n] for i, (e, n) in enumerate(zip(r['escenas'], r['titulos']))], ensure_ascii=False), 'utf8')
        crudo.unlink(); print('  ', mp4.relative_to(RAIZ), '%.0f MB' % (mp4.stat().st_size / 1e6), '%.0f s en total' % (time.time() - ini), flush=True)
    nav.close()
