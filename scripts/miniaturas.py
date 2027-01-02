"""Saca las láminas de la portada de «Cartagena en miniatura» de los propios dioramas.
Uso, con el servidor en marcha: python scripts/miniaturas.py http://localhost:8796/ [diorama…]"""
import base64, io, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[1] / 'assets' / 'dioramas' / 'mini'
# Encuadre de cada lámina: vista del diorama, giro y acercamiento respecto a ella, y segundos de función
VISTAS = {
    'muralla': ('conjunto', 0, 0.72, 4), 'puerto': ('conjunto', 0, 0.7, 6), 'teatro': ('conjunto', 0, 0.8, 5), 'foro': ('conjunto', 0, 0.72, 5),
    'termas': ('conjunto', 0, 0.75, 5), 'alcazaba': ('conjunto', 0, 0.75, 5), 'casas': ('conjunto', 0, 0.75, 5), 'puertas': ('conjunto', 0, 0.7, 5),
    'palacio': ('conjunto', 0, 0.75, 5), 'mayor': ('conjunto', 0, 0.72, 5), 'hotel': ('conjunto', 0, 0.78, 5), 'encuentro': ('encuentro', 0, 1, 28),
    'olite': ('conjunto', 0.0, 0.62, 20), 'arsenal': ('dique', 0.0, 1.05, 8), 'escipion': ('istmo', 0.0, 1.0, 7), 'castillitos': ('conjunto', 0.1, 0.62, 28), 'anfiteatro': ('conjunto', 0.0, 0.7, 20), 'fortuna': ('planta', 0.0, 0.8, 20), 'minas': ('sala', 0.0, 1.0, 35), 'canton': ('numancia', 0.1, 1.05, 30), 'peral': ('corte', 0.0, 1.12, 14), 'molinete': ('cafe', 0.0, 1.0, 14), 'refugio': ('galeria', 0.0, 1.0, 50), 'estacion': ('fachada', 0.0, 1.0, 6), 'cabo': ('conjunto', 0.0, 1.0, 8), 'marmenor': ('balnearios', 0.0, 1.0, 20), 'socorro': ('llegada', 0.0, 0.8, 26), 'sanpedro': ('llegada', 0.0, 0.85, 30), 'resucitado': ('saludo', 0.0, 1.0, 22), 'bombardeo': ('socavon', 0.1, 1.25, 8),
    'campamento': ('escenario', 0, 0.94, 4),
    'batel': ('puerto', 0, 1, 30),
    'museo': ('teatro', 0, 1, 6),
    'ciega': ('torre', 0.0, 1.05, 5), 'bizantina': ('casas', 0.0, 1.0, 5), 'catedral': ('puerto', 0.0, 1.0, 5), 'galeras': ('popas', 0.0, 1.0, 8), 'marina': ('fachada', 0.0, 1.0, 5), 'pecio': ('navega', 0.0, 1.0, 14), 'lucia': ('muelle', 0.0, 1.0, 8),
    'sanfrancisco': ('conjunto', 0.0, 0.62, 5), 'icue': ('conjunto', 0.0, 0.66, 5), 'refineria': ('torres', 0.0, 0.72, 5), 'sangines': ('santisimo', 0.0, 0.72, 62), 'riada': ('iglesia', 0.0, 0.72, 50), 'bahia': ('setenta', 0.0, 0.8, 84), 'victoria': ('mina', 0.0, 0.74, 104), 'aviones': ('cueva', 0.0, 0.72, 5), 'alfonsi': ('conjunto', 0.0, 0.72, 5), 'asamblea': ('incendio', 0.0, 0.72, 5), 'sierra': ('gavia', 0.0, 0.72, 5), 'felipe': ('tapial', 0.0, 0.8, 6), 'darsena': ('pozo', 0.0, 0.8, 6), 'almarjal': ('lavanderas', 0.0, 0.8, 6), 'baluarte': ('conjunto', 0.0, 0.62, 6), 'atalaya': ('conjunto', 0.0, 0.62, 30), 'espias': ('submarino', 0.0, 0.62, 26), 'cavite': ('monumento', 0.0, 0.92, 166), 's80': ('conjunto', 0.0, 1.06, 110), 'velada': ('paso', 0.0, 1.0, 93), 'piedad': ('parada', 0.0, 0.8, 42), 'ramos': ('salida', 0.0, 0.8, 26), 'salazones': ('muelle', 0.0, 0.85, 5), 'excavacion': ('corte', 0.0, 0.72, 5), 'peste': ('carro', 0.0, 0.72, 5), 'campo': ('conjunto', 0.0, 0.66, 5),
}
base = sys.argv[1]
with sync_playwright() as P:
    b = P.chromium.launch(channel='chrome', headless=True, args=['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    for n in sys.argv[2:] or VISTAS:
        v, giro, k, t = VISTAS[n]
        g = b.new_page(viewport={'width': 1300, 'height': 820})
        g.goto(base + 'docs/licencia-inexistente.html')
        g.set_content(f'<base href="{base}"><canvas style="width:1280px;height:800px"></canvas>')
        d = g.evaluate("""async ([n, v, giro, k, t]) => { const V = await import('./src/diorama/visor.js').catch(() => import(document.baseURI + 'src/diorama/visor.js')), A = await V.abrir(document.querySelector('canvas'), n, { nivel: 'alta' });
          const o = A.obra.vistas[v], p = { t: o.t, a: o.a + giro, b: o.b, d: o.d * k }; for (let i = 0; i < t * 30; i++) A.obra.actualiza(1 / 30, A.camara); A.foto(p, { w: 1280, h: 800 }); A.foto(p, { w: 1280, h: 800 }); return document.querySelector('canvas').toDataURL('image/png'); }""", [n, v, giro, k, t])
        im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((640, 400), Image.LANCZOS)
        im.save(RAIZ / f'{n}.jpg', quality=84, optimize=True, progressive=True)
        print(n, (RAIZ / f'{n}.jpg').stat().st_size)
        g.close()
    b.close()
