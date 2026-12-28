"""Lo que se ve al compartir un enlace: imagen y texto propios para el menú, el libro, el teatro, el paseo y cada historia y cada caso.
Uso: python scripts/compartir.py · necesita las miniaturas de los vídeos (maquetas/, que no está en git) y node.
WhatsApp y las redes no ejecutan JavaScript: por eso cada historia tiene su página (historias/<id>.html) y cada caso la suya (casos/<id>.html), que llevan a la de verdad."""
import html, json, subprocess, sys
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[1]; WEB = 'https://metamaxct.github.io/cartagena-virtual/'; IMG = R / 'assets/compartir'; IMG.mkdir(exist_ok=True)
DATOS = json.loads(subprocess.run(['node', '--input-type=module', '-e', """
import { readFileSync } from 'node:fs'; import { LISTA } from './src/sombras/lista.js'; import { CASOS } from './src/crimenes/casos/todos.js';
const intro = (id) => readFileSync(`src/sombras/historias/${id}.js`, 'utf8').match(/intro: '([^']+)'/)[1];
console.log(JSON.stringify({ historias: LISTA.map((h) => ({ id: h.id, titulo: h.titulo, lugar: h.lugar, texto: intro(h.id) })), casos: CASOS.map((c) => ({ id: c.id, titulo: c.titulo, fecha: c.fecha })) }));"""], cwd=R, capture_output=True, check=True, encoding='utf8').stdout)
def imagen(origen, nombre):
    x = Image.open(origen).convert('RGB'); w, h = x.size; alto = round(w * 630 / 1200); y = (h - alto) // 2; x.crop((0, y, w, y + alto)).resize((1200, 630), Image.LANCZOS).save(IMG / f'{nombre}.jpg', quality=84, optimize=True, progressive=True)
def cabeza(titulo, texto, ruta, img, alt, sangria='    '):
    q = lambda s: html.escape(s, quote=True)
    return '\n'.join(sangria + s for s in (f'<meta property="og:site_name" content="Cartagena Virtual" />', '<meta property="og:type" content="website" />', '<meta property="og:locale" content="es_ES" />', f'<meta property="og:title" content="{q(titulo)}" />', f'<meta property="og:description" content="{q(texto)}" />', f'<meta property="og:url" content="{WEB}{ruta}" />', f'<meta property="og:image" content="{WEB}assets/compartir/{img}.jpg" />', '<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />', f'<meta property="og:image:alt" content="{q(alt)}" />', '<meta name="twitter:card" content="summary_large_image" />'))
def pagina(carpeta, id, titulo, texto, destino, alt):
    q = html.escape; d = R / carpeta; d.mkdir(exist_ok=True); (d / f'{id}.html').write_text(f"""<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{q(titulo)} · Cartagena Virtual</title>
    <meta name="description" content="{q(texto, quote=True)}" />
{cabeza(titulo, texto, f'{carpeta}/{id}.html', id, alt)}
    <link rel="icon" href="../assets/icon.svg" />
    <script>
      // Esta página solo existe para que el enlace se comparta con su imagen. Pasa el idioma, si viene.
      const u = new URL('../{destino}', location.href);
      for (const [k, v] of new URLSearchParams(location.search)) if (k !== 'h') u.searchParams.set(k, v);
      location.replace(u);
    </script>
    <style>body {{ margin: 0; min-height: 100vh; display: grid; place-content: center; text-align: center; padding: 24px; background: #050608; color: #f3dfb6; font: 20px/1.5 Georgia, serif; }} a {{ color: #ffcf7d; }}</style>
  </head>
  <body><h1>{q(titulo)}</h1><p>{q(texto)}</p><p><a href="../{destino}">Entrar</a></p></body>
</html>
""", 'utf8', newline='\n')
def de(grupo, id): return next((R / 'maquetas' / grupo).glob(f'*-{id}/miniatura.jpg'))
for h in DATOS['historias']:
    imagen(de('sombras', h['id']), h['id']); pagina('historias', h['id'], h['titulo'], h['texto'], 'sombras.html' if h['id'] == 'sirio' else f"sombras.html?h={h['id']}", f"Teatro de sombras. {h['titulo']}, {h['lugar']}.")
for c in DATOS['casos']:
    imagen(de('crimenes', c['id']), c['id']); pagina('casos', c['id'], c['titulo'], f"{c['fecha']}. Un caso real de Cartagena en un libro desplegable en 3D. Se abre, se tocan sus solapas y se escucha.", f"crimenes.html#{c['id']}", f"Crímenes de Cartagena. {c['titulo']}, {c['fecha']}.")
imagen(R / 'maquetas/promo/miniatura.jpg', 'menu'); imagen(R / 'maquetas/crimenes/0-trailer/miniatura.jpg', 'crimenes'); imagen(R / 'maquetas/sombras/0-trailer/miniatura.jpg', 'sombras'); imagen(R / 'maquetas/03-teatro/miniatura.jpg', 'miniatura')
FIJAS = {
 'index.html': ('Cartagena Virtual', 'Conduce, navega y vuela por Cartagena en 3D. Con maquetas narradas, un libro de crímenes históricos y un teatro de sombras. Gratis, en el navegador.', '', 'menu', 'Un coche salta sobre una avenida de Cartagena en el juego.'),
 'crimenes.html': ('Crímenes de Cartagena, libro desplegable', 'Un libro desplegable en 3D con los crímenes históricos de Cartagena. Se abre, se tocan sus solapas y se escucha.', 'crimenes.html', 'crimenes', 'Crímenes de Cartagena: un libro desplegable abierto a la luz de una vela.'),
 'sombras.html': ('Teatro de sombras: historias de miedo de Cartagena', 'Historias de miedo de Cartagena contadas con sombras. La luz la llevas tú.', 'sombras.html', 'sombras', 'Teatro de sombras: la sombra de una mano sobre la verja de un cementerio.'),
 'miniatura.html': ('Cartagena en miniatura', 'Dioramas animados de Cartagena, de la muralla púnica a la Semana Santa de hoy.', 'miniatura.html', 'miniatura', 'Maqueta del Teatro Romano de Cartagena.'),
 'paseo.html': ('Paseo del misterio por Cartagena', 'Un recorrido a pie por Cartagena: cada crimen y cada historia de miedo se abre en el sitio donde ocurre.', 'paseo.html', 'sombras', 'Teatro de sombras: la sombra de una mano sobre la verja de un cementerio.'),
}
for f, (titulo, texto, ruta, img, alt) in FIJAS.items():
    p = R / f; crudo = p.read_bytes().decode('utf8'); fin = '\r\n' if '\r\n' in crudo else '\n'; L = [l for l in crudo.replace('\r\n', '\n').split('\n') if 'property="og:' not in l and 'name="twitter:card"' not in l and 'name="description"' not in l]
    i = next(i for i, l in enumerate(L) if '<title>' in l); s = L[i][:len(L[i]) - len(L[i].lstrip())]; L[i + 1:i + 1] = [f'{s}<meta name="description" content="{html.escape(texto, quote=True)}" />', *cabeza(titulo, texto, ruta, img, alt, s).split('\n')]; p.write_bytes(fin.join(L).encode('utf8'))
paginas = ['', 'miniatura.html', 'crimenes.html', 'sombras.html', 'paseo.html', 'gps.html', *(f"sombras.html?h={h['id']}" for h in DATOS['historias'] if h['id'] != 'sirio')]
(R / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{WEB}{p}</loc></url>\n' for p in paginas) + '</urlset>\n', 'utf8', newline='\n')
print(len(DATOS['historias']), 'historias,', len(DATOS['casos']), 'casos,', round(sum(f.stat().st_size for f in IMG.iterdir()) / 1e6, 1), 'MB de imágenes')
