"""Shorts verticales (YouTube e Instagram) de las maquetas y vídeo de la colección, con la voz de Cora.
Uso, con el servidor en marcha (python scripts/serve.py 8796):
  python scripts/shorts/shorts.py arsenal teatro      # maquetas/shorts/NN-<maqueta>/<maqueta>-short.mp4 y portada.jpg
  python scripts/shorts/shorts.py arsenal --lamina    # solo fotogramas sueltos en una lámina, para revisar
  python scripts/shorts/shorts.py coleccion [--ancho] # todas en un minuto; --ancho, en 16:9
Los guiones están en guiones.txt; las tomas de Cora, en raw/cora/shorts/<maqueta>.mp3. Necesita Chrome, Playwright, ffmpeg y faster-whisper."""
import base64, difflib, json, os, re, subprocess as sp, sys, tempfile, time, unicodedata
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[2]; SALE = RAIZ / 'maquetas' / 'shorts'; TALLER = Path(tempfile.gettempdir()) / 'maquetas-shorts'; TOMAS = RAIZ / 'raw' / 'cora' / 'shorts'; sys.path.insert(0, str(RAIZ / 'scripts')); from sin_cora import SIN_CORA
FPS, ENTRA, COLA, MAXVOZ = 30, 0.2, 2.6, 43.0; SR = 48000
arg = sys.argv[1:]; LAMINA, APAISADO = '--lamina' in arg, '--ancho' in arg; W, H = (1920, 1080) if APAISADO else (1080, 1920)
node = lambda c: json.loads(sp.run(['node', '--input-type=module', '-e', c], cwd=RAIZ, stdout=sp.PIPE, check=True).stdout)
CAT = {d['id']: (i + 1, d) for i, d in enumerate(node("import {catalogo as c, ordenVideo as o} from './src/diorama/catalogo.js'; console.log(JSON.stringify(o.map(id=>c.find(d=>d.id===id))))"))}
GUION = {s['id']: s for s in node("import {shorts} from './scripts/shorts/lee.mjs'; console.log(JSON.stringify(shorts()))")}
llano = lambda s: re.sub(r'[^a-z0-9 ]', '', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c)))
def carpeta(m): return SALE / ('00-coleccion' if m == 'coleccion' else f'{CAT[m][0]:02d}-{m}')
def lee(f, sr=SR): return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], stdout=sp.PIPE, check=True).stdout, np.float32)

_w = None
def oye(x16):
    global _w
    if _w is None:
        sys.path.insert(0, str(Path.home() / 'Desktop/claude/herramientas')); import transcribir; transcribir.preparar_cuda()
        from faster_whisper import WhisperModel
        _w = WhisperModel('large-v3-turbo', device='cuda', compute_type='float16')
    return [(p.word.strip(), p.start, p.end) for s in _w.transcribe(x16, language='es', word_timestamps=True, condition_on_previous_text=False)[0] for p in s.words]

def voz(m):
    """Recorta la toma, la ajusta si se pasa de largo y dice cuándo suena cada palabra del guion."""
    f = (RAIZ / 'raw/provisional/shorts' if m in SIN_CORA else TOMAS) / f'{m}.mp3'; TALLER.mkdir(exist_ok=True); wav, js = TALLER / f'{m}.wav', TALLER / f'{m}.json'
    if js.exists() and js.stat().st_mtime > max(f.stat().st_mtime, (Path(__file__).parent / 'guiones.txt').stat().st_mtime): return wav, json.loads(js.read_text('utf8'))
    x = lee(f); i = np.flatnonzero(np.abs(x) > 0.012); x = x[max(0, i[0] - 1200):i[-1] + 4800]; tope = 56.4 if m == 'coleccion' else MAXVOZ; ritmo = max(1.0, min(1.12, len(x) / SR / tope))
    sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={ritmo:.4f}', str(wav)], input=x.tobytes(), check=True)
    y = lee(wav); dur = len(y) / SR; o = oye(lee(wav, 16000))
    pal = []  # lo que se escribe y lo que se dice, palabra a palabra
    for k, fr in enumerate(GUION[m]['frases']):
        for w in re.findall(r'\{[^}]*\}\S*|\S+', fr['cruda']):
            z = re.match(r'\{([^|]*)\|([^}]*)\}(.*)', w); pal.append([k, z[1] + z[3], z[2]] if z else [k, w, w])
    a, dueno = [], []
    for i, (_, _, d) in enumerate(pal):
        for t in llano(d).split(): a.append(t); dueno.append(i)
    b = [llano(w) or '-' for w, _, _ in o]; ini, fin = [None] * len(pal), [None] * len(pal); casan = 0
    for i, j, n in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for q in range(n):
            p = dueno[i + q]; casan += 1; ini[p] = o[j + q][1] if ini[p] is None else ini[p]; fin[p] = o[j + q][2]
    raros = [(' '.join(a[i1:i2]), ' '.join(b[j1:j2])) for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if op != 'equal']
    for i in range(len(pal)):
        if ini[i] is None:
            j = next((j for j in range(i, len(pal)) if ini[j] is not None), None); p0 = fin[i - 1] if i else 0; p1 = ini[j] if j is not None else dur; ini[i], fin[i] = p0, p0 + max(0.05, (p1 - p0) / ((j or len(pal)) - i))
        if i: ini[i] = max(ini[i], ini[i - 1] + 0.02)
        fin[i] = max(fin[i], ini[i] + 0.05)
    r = {'dur': dur, 'ritmo': ritmo, 'raros': raros, 'acierto': casan / len(a), 'pal': [[k, s, round(u, 3), round(v, 3)] for (k, s, _), u, v in zip(pal, ini, fin)]}
    js.write_text(json.dumps(r, ensure_ascii=False), 'utf8'); return wav, r

def monta(m):
    wav, v = voz(m); g = GUION[m]; P = v['pal']; nf = len(g['frases']); t0 = [next(p[2] for p in P if p[0] == k) + ENTRA for k in range(nf)]; finvoz = v['dur'] + ENTRA; dur = round(finvoz + COLA, 2)
    cortes = []
    for k, f in enumerate(g['frases']):
        a, b = (0 if k == 0 else t0[k] - 0.12), (t0[k + 1] - 0.12 if k + 1 < nf else dur); n = len(f['planos'])
        # el último plano se queda bajo el cierre; el reparto de la última frase no cuenta la cola
        hasta = b if k + 1 < nf else finvoz
        t = [a + (hasta - a) * q / n for q in range(n)] + [b]
        for q, p in enumerate(f['planos']):  # ^palabra: el plano entra cuando Cora la dice
            if p['voz']: t[q] = next(w[2] for w in P if w[0] == k and llano(w[1]) == llano(p['voz'])) + ENTRA - 0.12
        cortes += [{**p, 'desde': t[q], 'hasta': t[q + 1]} for q, p in enumerate(f['planos'])]
    for i, c in enumerate(cortes): c['desde'] = round(c['desde'] * FPS) / FPS; c['hasta'] = round(c['hasta'] * FPS) / FPS
    for c in cortes: assert c['hasta'] - c['desde'] > 0.3, f"{m}: el plano {c['m']}:{c['e']} no tiene tiempo; ¿^{c['voz']} sale antes en la frase?"
    juntos = []  # dos frases seguidas con el mismo plano: una sola toma, sin salto
    for c in cortes:
        if juntos and all(juntos[-1][z] == c[z] for z in ('m', 'e', 'n', 'tope', 'mueve')) and not c['mas']: juntos[-1]['hasta'] = c['hasta']
        else: juntos.append(c)
    grupos, act = [], []
    CORTAS = {'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'e', 'o', 'a', 'al', 'en', 'con', 'por', 'para', 'que', 'se', 'su', 'sus', 'lo', 'le', 'no', 'ni', 'sin', 'es', 'más', 'muy', 'casi', 'este', 'esta', 'entre', 'dos', 'como', 'sobre', 'hasta', 'desde', 'cuando', 'si', 'ya'}
    def suelta(todo):
        resto = []
        while not todo and len(act) > 1 and act[-1]['s'].lower() in CORTAS: resto.insert(0, act.pop())  # una palabra de enlace va con la siguiente
        if act: grupos.append({'a': act[0]['a'] - 0.04, 'b': act[-1]['b'], 'p': act[:]})
        act[:] = resto
    for i, (k, s, a, b) in enumerate(P):
        if act:
            if P[i - 1][0] != k or re.search(r'[.?!…:]$', act[-1]['s']) or re.search(r'[,;]$', act[-1]['s']) and sum(len(q['s']) + 1 for q in act) > 9: suelta(True)
            elif sum(len(q['s']) + 1 for q in act) + len(s) > 24: suelta(False)
        act.append({'s': s, 'a': a + ENTRA, 'b': b + ENTRA})
    suelta(True)
    for i, q in enumerate(grupos):
        sig = grupos[i + 1]['a'] if i + 1 < len(grupos) else 1e9; q['b'] = min(q['b'] + 0.45, sig)
        for r, z in zip(q['p'], q['p'][1:]): r['b'] = z['a']
    fin1 = next(p[3] for p in reversed(P) if p[0] == 0) + ENTRA
    return wav, v, {'cortes': juntos, 'grupos': grupos, 'dur': dur, 'finVoz': finvoz, 'finGancho': max(2.6, min(4.2, fin1 + 0.2)), 'gancho': g['gancho'], 'fps': FPS, 'ancho': W, 'alto': H, 'bitrate': 14_000_000, 'coleccion': m == 'coleccion', 'provisional': m in SIN_CORA}

CHROME = {'channel': 'chrome', 'headless': True, 'args': ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']}
def graba(nav, m):
    wav, v, o = monta(m); ini = time.time(); print(f"{m}: voz {v['dur']:.1f} s (x{v['ritmo']:.2f}), vídeo {o['dur']:.1f} s, acierto {v['acierto']:.2f} {v['raros']}", flush=True)
    col = m == 'coleccion'; tandas = [[c] for c in o['cortes']] if col else [o['cortes']]; suf = '-ancho' if APAISADO else ''
    crudo, amb = TALLER / f'{m}{suf}.h264', TALLER / f'{m}{suf}.f32'; fotos = {}
    with open(crudo, 'wb') as fv, open(amb, 'wb') as fa:
        for num, tanda in enumerate(tandas):
            if num and num % 4 == 0: otro = nav.browser_type.launch(**CHROME); nav.close(); nav = otro  # tantas escenas seguidas agotan la memoria de un solo navegador
            for intento in range(3):
                pv, pa = fv.tell(), fa.tell()
                try:
                    d = tanda[0]['m']; ctx = nav.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, service_workers='block'); g = ctx.new_page(); g.set_default_timeout(0)
                    g.on('pageerror', lambda e: print('  ERROR', e, flush=True)); g.expose_function('escribe', lambda s: fv.write(base64.b64decode(s)) and None); g.expose_function('ambiente', lambda s: fa.write(base64.b64decode(s)) and None)
                    g.expose_function('foto', lambda n, s: fotos.__setitem__(n, base64.b64decode(s))); g.goto('http://localhost:8796/scripts/shorts/graba.html'); g.wait_for_function('window.lista')
                    q = {**o, 'id': d, 'cortes': tanda, 'nombre': CAT[d][1]['nombre'], 'fecha': CAT[d][1]['fecha'][0].upper() + CAT[d][1]['fecha'][1:], 'conAmbiente': not col, 'tiempos': json.loads((RAIZ / 'assets/dioramas/voz' / f'{d}-es.json').read_text('utf8'))}
                    if LAMINA: q['fotos'] = sorted({round((c['desde'] + (c['hasta'] - c['desde']) * k) * FPS) / FPS for c in tanda for k in ((0.5,) if col else (0.04, 0.9))} | ({o['dur'] - 0.5} if tanda[-1] is o['cortes'][-1] else set()))
                    r = g.evaluate('(o) => graba(o)', q); ctx.close()
                    break
                except Exception as e:  # la escena se ha caído: navegador nuevo y se repite desde su principio
                    if intento == 2: raise
                    print('  se repite', tanda[0]['m'], str(e).splitlines()[0][:90], flush=True); otro = nav.browser_type.launch(**CHROME)
                    try: nav.close()
                    except Exception: pass
                    nav = otro
                    for f, n in ((fv, pv), (fa, pa)): f.seek(n); f.truncate()
    if LAMINA:
        from PIL import Image; import io
        ims = [Image.open(io.BytesIO(b)) for _, b in (fotos.items() if col else sorted(fotos.items()))]; w, h = (480, 270) if APAISADO else (225, 400); n = 5 if APAISADO else 11; L = Image.new('RGB', (w * n, h * -(-len(ims) // n)))
        for i, im in enumerate(ims): L.paste(im.resize((w, h), Image.LANCZOS), (i % n * w, i // n * h))
        L.save(TALLER / f'{m}{suf}-lamina.jpg', quality=88); crudo.unlink(); amb.unlink(); return nav
    dest = carpeta(m); dest.mkdir(parents=True, exist_ok=True); mp4 = dest / (f"{'cartagena-en-miniatura' if col else m + '-short'}{'-horizontal' if APAISADO else ''}.mp4")
    fondo = ['-i', str(musica(o))] if col else ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', str(amb)]
    mezcla = f'[1:a]pan=stereo|c0=c0|c1=c0,adelay={int(ENTRA * 1000)}:all=1,apad[v];[2:a][v]amix=inputs=2:duration=first:normalize=0'; meta = 'loudnorm=I=-14:TP=-1.5:LRA=11'
    entra = ['-r', str(FPS), '-i', str(crudo), '-i', str(wav), *fondo]
    s = sp.run(['ffmpeg', '-hide_banner', *entra, '-filter_complex', f'{mezcla},{meta}:print_format=json[a]', '-map', '[a]', '-f', 'null', '-'], stderr=sp.PIPE, check=True).stderr.decode('utf8', 'replace'); q = json.loads(s[s.rindex('{'):s.rindex('}') + 1])
    fija = f"{meta}:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}:offset={q['target_offset']}:linear=true"
    sp.run(['ffmpeg', '-v', 'error', '-y', *entra, '-filter_complex', f'{mezcla},{fija},aresample=48000[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-bsf:v', 'h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-metadata', f"title={GUION[m]['titulo']}", str(mp4)], check=True)
    for n, b in fotos.items():
        if n.endswith('portada'): (dest / ('portada-horizontal.jpg' if APAISADO else 'portada.jpg')).write_bytes(b)
    crudo.unlink(); amb.unlink(); print('  ', mp4.relative_to(RAIZ), '%.0f MB, %.0f s' % (mp4.stat().st_size / 1e6, time.time() - ini), flush=True)
    return nav

def musica(o):
    import importlib.util; s = importlib.util.spec_from_file_location('m', Path(__file__).with_name('musica.py')); k = importlib.util.module_from_spec(s); s.loader.exec_module(k); return k.haz(TALLER / 'coleccion-musica.wav', o)

if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    cuales = [a for a in arg if a in GUION] or [m for m in GUION if m != 'coleccion']
    if '--voz' in arg:
        for m in cuales: v = voz(m)[1]; print(m, f"{v['dur']:.1f} x{v['ritmo']:.2f} {v['acierto']:.2f}", v['raros'], flush=True)
        sys.exit()
    with sync_playwright() as p:
        nav = p.chromium.launch(**CHROME)
        for m in cuales: nav = graba(nav, m)
        nav.close()
