"""Rueda los planos del juego para el tráiler promocional, cuadro a cuadro y conduciendo de verdad.
  python scripts/promo/juego.py ancho|alto [plano ...] [--lamina] [--copia CARPETA] [--taller CARPETA]
--copia: carpeta con la versión publicada (git archive HEAD | tar -x), para no rodar código a medias. Los planos están en planos.json."""
import argparse, base64, functools, io, json, subprocess as sp, sys, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright
AQUI = Path(__file__).resolve().parent; RAIZ = AQUI.parents[1]; sys.path.insert(0, str(RAIZ / 'scripts')); import serve
CHROME = {'channel': 'chrome', 'headless': True, 'args': ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']}
p = argparse.ArgumentParser(); p.add_argument('formato', choices=['ancho', 'alto']); p.add_argument('planos', nargs='*'); p.add_argument('--lamina', action='store_true'); p.add_argument('--rafaga', help='desde,hasta'); p.add_argument('--copia', type=Path, default=RAIZ); p.add_argument('--taller', type=Path, default=RAIZ / 'raw/taller-promo'); a = p.parse_args()
class H(serve.Handler):
    def log_message(self, *x): pass
P = json.loads((AQUI / 'planos.json').read_text('utf8')); a.taller.mkdir(parents=True, exist_ok=True); alto = a.formato == 'alto'
# el rayo es el del juego, pero cae cuando y donde lo pide el plano (rayo: [segundo, metros, rumbo])
TORMENTA = (a.copia / 'src/tormenta.js').read_text('utf8'); GANCHO = 'if (level > 0.6) {'; assert TORMENTA.count(GANCHO) == 1
TORMENTA = TORMENTA.replace(GANCHO, 'if (window.sinRayos) next = 9; if (window.rayo) { const [d, r] = window.rayo; window.rayo = null; strike(eye, far, d, r); } ' + GANCHO)
W, Hh = (540, 960) if alto and a.lamina else (1080, 1920) if alto else (960, 540) if a.lamina else (3840, 2160)
srv = serve.LocalServer(('127.0.0.1', 0), functools.partial(H, directory=str(a.copia))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    nav = pw.chromium.launch(**CHROME); g = nav.new_page(viewport={'width': W, 'height': Hh}, service_workers='block'); g.set_default_timeout(0); fallos = []; g.on('pageerror', lambda e: (fallos.append(str(e)), print('  ERROR', e, flush=True)))
    dest = {}; g.expose_function('escribe', lambda s: dest['f'].write(base64.b64decode(s)) and None); g.expose_function('foto', lambda t, s: dest['fotos'].append((t, base64.b64decode(s))))
    g.add_init_script("localStorage.setItem('silencio','si');localStorage.setItem('cartagena-ciudad-viva','si')"); t0 = time.time(); g.route('**/src/tormenta.js*', lambda r: r.fulfill(content_type='text/javascript', body=TORMENTA)); g.goto(f'http://127.0.0.1:{srv.server_port}/', wait_until='commit'); g.wait_for_function('!!window.__debug?.film', timeout=240000)
    g.evaluate((AQUI / 'juego.js').read_text('utf8') + ';0'); print('listo', g.evaluate('prepara()'), g.evaluate("(()=>{const c=document.createElement('canvas').getContext('webgl2');return c.getParameter(c.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})()"), '%.0f s' % (time.time() - t0), flush=True)
    for n in a.planos or P:
        o = {**P[n]}; t0 = time.time(); dest['fotos'] = []
        if a.lamina:
            if a.rafaga: u, v = map(float, a.rafaga.split(',')); o['fotos'] = [u + (v - u) * i / 11 for i in range(12)]
            else: o['fotos'] = [o['dur'] * k for k in (.03, .22, .4, .6, .78, .97)]
        sal = a.taller / f'{n}-{a.formato}.h264'
        if not a.lamina: dest['f'] = open(sal, 'wb')
        try: r = g.evaluate('(o) => toma(o)', o)
        except Exception as e: print(n, 'FALLA', str(e)[:300], flush=True); continue
        print(n, '%.0f s' % (time.time() - t0), r['puesto'], r['info'], flush=True)
        if a.lamina:
            from PIL import Image; F = [Image.open(io.BytesIO(b)) for _, b in dest['fotos']]; w, h = (270, 480) if alto else (640, 360); c = 6 if alto else 3; L = Image.new('RGB', (w * c, h * -(-len(F) // c)))
            for i, f in enumerate(F): L.paste(f.resize((w, h)), (i % c * w, i // c * h))
            L.save(a.taller / f'{n}-{a.formato}.jpg', quality=88)
        else:
            dest['f'].close(); sp.run(['ffmpeg', '-v', 'error', '-y', '-r', '30', '-i', str(sal), '-c', 'copy', '-bsf:v', 'h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1', str(sal.with_suffix('.mp4'))], check=True); sal.unlink()
    nav.close(); srv.shutdown()
    if fallos: sys.exit('errores en la página: ' + '; '.join(fallos[:3]))
