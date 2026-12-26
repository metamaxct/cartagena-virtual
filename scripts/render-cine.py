"""Renderiza una ruta del Estudio de cine a MP4 en una pestaña independiente."""
import argparse
import base64
import functools
import json
import math
from pathlib import Path
import subprocess
import threading
from playwright.sync_api import sync_playwright
import serve


class Handler(serve.Handler):
    def log_message(self, *args):
        pass


def render():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--project', type=Path)
    parser.add_argument('--short', action='store_true', help='Plantilla vertical si no se indica proyecto')
    parser.add_argument('--size', type=int, choices=[720, 1080, 2160], default=2160)
    parser.add_argument('--fps', type=int, choices=[24, 25, 30, 50, 60], default=30)
    parser.add_argument('--seconds', type=float, help='Limitar el metraje de prueba')
    args = parser.parse_args()
    if args.output.exists() or args.output.suffix.lower() != '.mp4':
        parser.error('Elige un archivo MP4 nuevo')
    if args.seconds is not None and not 0 < args.seconds < math.inf:
        parser.error('Duración no válida')
    data = json.loads(args.project.read_text('utf-8-sig')) if args.project else None
    vertical = data['vertical'] if data else args.short
    w, h = args.size * 16 // 9, args.size
    if vertical:
        w, h = h, w
    handler = functools.partial(Handler, directory=str(serve.ROOT))
    with serve.LocalServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--mute-audio'])
        page = browser.new_page(viewport={'width': w, 'height': h}, service_workers='block')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("localStorage.setItem('silencio','si')")
        page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='commit')
        page.wait_for_function('!!window.__debug?.film', timeout=150000)
        duration = page.evaluate("""async ([project,vertical])=>{
            const movie=project??(await import('./src/film-track.js')).template(vertical);
            const d=window.__debug, duration=await d.film.start(movie);
            for(let i=0;i<200;i++){
              d.city.userData.blocks.update(d.camera.position,d.camera.far,Infinity);
              if(!d.film.step(0))break;
              await new Promise(r=>setTimeout(r,25));
            }
            return duration;
        }""", [data, vertical])
        count = math.ceil(min(args.seconds or duration, duration) * args.fps)
        if count <= 0 or errors:
            raise RuntimeError(errors or 'Guarda al menos dos puntos')
        cmd = ['ffmpeg', '-v', 'error', '-n', '-f', 'image2pipe', '-framerate', str(args.fps),
               '-vcodec', 'png', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'fast',
               '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(args.output)]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
            for i in range(count):
                frame = page.evaluate("""dt=>{
                    const d=window.__debug;
                    d.film.step(dt);
                    return d.renderer.domElement.toDataURL('image/png').split(',')[1];
                }""", 1 / args.fps if i else 0)
                if errors or not frame:
                    raise RuntimeError(errors or 'No se pudo leer el fotograma')
                encoder.stdin.write(base64.b64decode(frame))
                if i % args.fps == 0:
                    print(f'{w} × {h} · {i+1}/{count}', flush=True)
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError('No se pudo codificar el MP4')
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    render()
