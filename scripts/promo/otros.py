"""Planos limpios (sin rótulos ni subtítulos) de las maquetas, el libro de crímenes y el teatro de sombras para el tráiler promocional.
  python scripts/promo/otros.py ancho|alto maquetas|crimenes|sombras [--lamina] --copia CARPETA --taller CARPETA --puerto 8796
Trabaja en una copia (git archive HEAD | tar -x): allí quita los rótulos a las grabadoras y usa los montajes de sus propios tráileres."""
import argparse, base64, functools, io, json, re, shutil, subprocess as sp, sys, threading
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[2]; p = argparse.ArgumentParser(); p.add_argument('formato', choices=['ancho', 'alto']); p.add_argument('que', choices=['maquetas', 'crimenes', 'sombras']); p.add_argument('--lamina', action='store_true'); p.add_argument('--copia', type=Path, required=True); p.add_argument('--taller', type=Path, required=True); p.add_argument('--puerto', type=int, default=8796); p.add_argument('--escenas', type=int, nargs='*', default=[], help='solo la maqueta de Cabo de Palos, para el clip de los idiomas'); a = p.parse_args(); C = a.copia; alto = a.formato == 'alto'; a.taller.mkdir(parents=True, exist_ok=True)
if C.resolve() == RAIZ: sys.exit('La copia no puede ser el proyecto')
def cambia(f, viejo, nuevo):
    q = C / f; s = q.read_text('utf8')
    if nuevo in s: return
    assert s.count(viejo) == 1, (f, viejo, s.count(viejo)); q.write_text(s.replace(viejo, nuevo), 'utf8', newline='\n')
def puerto(f):
    q = C / f; q.write_text(re.sub(r'localhost:\d+', f'localhost:{a.puerto}', q.read_text('utf8')), 'utf8', newline='\n')
cambia('scripts/shorts/graba.html', 'function rotulos(portada) {', 'function rotulos(portada) { return;')
cambia('scripts/crimenes/video.html', 'function trailer() {', 'function trailer() { return;')
cambia('scripts/sombras/graba.js', 'function rotuloTrailer() {', 'function rotuloTrailer() { return;')
sys.path.insert(0, str(C / 'scripts')); import serve
class H(serve.Handler):
    def log_message(self, *x): pass
srv = serve.LocalServer(('127.0.0.1', a.puerto), functools.partial(H, directory=str(C))); threading.Thread(target=srv.serve_forever, daemon=True).start()
if a.que == 'maquetas':
    from playwright.sync_api import sync_playwright
    PLANOS = [('teatro', 0), ('galeras', 5), ('encuentro', 6), ('aviones', 5), ('s80', 3), ('termas', 5), ('cabo', 1), ('cabo', 6), ('cabo', 8)] if not a.escenas else [('cabo', e) for e in a.escenas]; W, Hh = (1080, 1920) if alto else (960, 540) if a.lamina else (3840, 2160)
    if alto and a.lamina: W, Hh = 540, 960
    with sync_playwright() as pw:
        nav = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); L = []
        for m, e in PLANOS:
            ctx = nav.new_context(viewport={'width': W, 'height': Hh}, device_scale_factor=1, service_workers='block'); g = ctx.new_page(); g.set_default_timeout(0); g.on('pageerror', lambda e: print('ERROR', e, flush=True)); sal = a.taller / f'maq-{m}{e if m == "cabo" else ""}-{a.formato}.h264'; f = open(sal, 'wb')
            g.expose_function('escribe', lambda s: f.write(base64.b64decode(s)) and None); g.expose_function('foto', lambda n, s: L.append(base64.b64decode(s)) if 'portada' not in n else None); g.goto(f'http://localhost:{a.puerto}/scripts/shorts/graba.html'); g.wait_for_function('window.lista')
            o = {'id': m, 'tiempos': json.loads((C / 'assets/dioramas/voz' / f'{m}-es.json').read_text('utf8')), 'cortes': [{'e': e, 'n': 0, 'mas': 0, 'tope': 0, 'mueve': None, 'desde': 0, 'hasta': 2.6}], 'fps': 30, 'ancho': W, 'alto': Hh, 'dur': 2.6, 'bitrate': 50_000_000, 'gancho': ['', ''], 'finGancho': 0, 'nombre': '', 'fecha': '', 'grupos': [], 'finVoz': 99, 'conAmbiente': False, 'coleccion': True, **({'fotos': [0.2, 2.2]} if a.lamina else {})}
            print(m, g.evaluate('(o) => graba(o)', o), flush=True); f.close(); ctx.close()
            if a.lamina: sal.unlink()
            else: sp.run(['ffmpeg', '-v', 'error', '-y', '-r', '30', '-i', str(sal), '-c', 'copy', str(sal.with_suffix('.mp4'))], check=True); sal.unlink()
        nav.close()
        if a.lamina:
            from PIL import Image; w, h = (270, 480) if alto else (640, 360); c = 6 if alto else 4; M = Image.new('RGB', (w * c, h * -(-len(L) // c)))
            for i, b in enumerate(L): M.paste(Image.open(io.BytesIO(b)).convert('RGB').resize((w, h)), (i % c * w, i // c * h))
            M.save(a.taller / f'maquetas-{a.formato}.jpg', quality=88)
else:
    voz = 'crimenes-shorts' if a.que == 'crimenes' else 'sombras-shorts'; (C / 'raw/cora' / voz).mkdir(parents=True, exist_ok=True); shutil.copy2(RAIZ / 'raw/cora' / voz / 'trailer.mp3', C / 'raw/cora' / voz / 'trailer.mp3')
    for f in ('scripts/crimenes/videos.py', 'scripts/sombras/videos.py', 'scripts/sombras/trailer.py', 'scripts/crimenes/trailer.py', 'scripts/shorts/shorts.py'): puerto(f)
    sp.run([sys.executable, '-X', 'utf8', '-B', str(C / 'scripts' / a.que / 'trailer.py'), a.formato], check=True, cwd=C); n = 'trailer-vertical.mp4' if alto else 'trailer.mp4'; shutil.copy2(C / 'maquetas' / a.que / '0-trailer' / n, a.taller / f'{a.que}-{a.formato}.mp4')
srv.shutdown()
