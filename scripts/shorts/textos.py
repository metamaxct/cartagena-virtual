"""Escribe youtube.txt e instagram.txt de cada short y de la colección. Uso: python scripts/shorts/textos.py [maqueta…]"""
import json, subprocess as sp, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1])); from sin_cora import credito
RAIZ = Path(__file__).resolve().parents[2]; WEB = 'https://metamaxct.github.io/cartagena-virtual/'
node = lambda c: json.loads(sp.run(['node', '--input-type=module', '-e', c], cwd=RAIZ, stdout=sp.PIPE, check=True).stdout)
CAT = node("import {catalogo as c, ordenVideo as o} from './src/diorama/catalogo.js'; console.log(JSON.stringify(o.map(id=>c.find(d=>d.id===id))))"); G = {s['id']: s for s in node("import {shorts} from './scripts/shorts/lee.mjs'; console.log(JSON.stringify(shorts()))")}
NOTA = 'Recreación digital interpretativa: la ficha «Qué es real» de cada maqueta separa lo documentado de lo imaginado y cita las fuentes. Imagen 3D y sonidos creados por código para este proyecto.'
for i, d in enumerate([None] + CAT):
    m = d['id'] if d else 'coleccion'
    if sys.argv[1:] and m not in sys.argv[1:]: continue
    s = G[m]; c = RAIZ / 'maquetas' / 'shorts' / (f'{i:02d}-{m}'); c.mkdir(parents=True, exist_ok=True)
    enlace = WEB + (f'diorama.html#{m}' if d else 'miniatura.html'); nota = NOTA + ' ' + credito(m) + (' Tallas de Semana Santa generadas con Tripo y retocadas.' if m == 'coleccion' else ' Figura de San Pedro generada con Tripo y retocada.' if m == 'sanpedro' else ' Tallas del Nazareno, la Dolorosa y San Juan generadas con Tripo y retocadas.' if m == 'encuentro' else ' Tallas del Cristo del Socorro y de la Soledad generadas con Tripo y retocadas.' if m == 'socorro' else ' Tallas del Resucitado y de la Virgen del Amor Hermoso generadas con Tripo y retocadas.' if m == 'resucitado' else ' Tallas de la Virgen de la Piedad y el Cristo generadas con Tripo y retocadas.' if m == 'piedad' else ' Tallas de Jesús en la burra y de los hebreos generadas con Tripo y retocadas.' if m == 'ramos' else ''); t = s['tags']
    donde = f"{d['nombre']} · {d['fecha'][0].upper() + d['fecha'][1:]}".rstrip('.') + '.' if d else f'Cartagena en miniatura · {len(CAT)} maquetas.'; fin = s['frases'][-1]['es']; duda = '¿' + fin.split('¿')[-1] if fin.endswith('?') else ''
    yt = ['Shorts', 'Cartagena'] + t; ig = ['Cartagena', 'CartagenaEspaña', 'RegiónDeMurcia', 'CartagenaEnMiniatura'] + t + ['HistoriaDeEspaña', 'Diorama', 'Maqueta', 'Reels']; una = lambda l: ' '.join('#' + x for x in dict.fromkeys(l))
    titulo = s['titulo']; assert len(titulo) <= 90, titulo
    (c / 'youtube.txt').write_text(f"""TÍTULO
{titulo}

DESCRIPCIÓN
{s['texto']}

{donde}
Explórala{'s' if not d else ''} gratis, desde el navegador: {enlace}
{chr(10) + duda + ' Cuéntalo en los comentarios.' + chr(10) if duda else ''}
{nota}

{una(yt)}

ETIQUETAS
Cartagena, historia de Cartagena, {(d['nombre'] + ', ') if d else ''}Cartagena en miniatura, maqueta, diorama, recreación 3D, Región de Murcia, historia de España, shorts

AL SUBIRLO
Vídeo: {'cartagena-en-miniatura.mp4 (vertical) o cartagena-en-miniatura-horizontal.mp4' if not d else m + '-short.mp4'} · {'Vídeo relacionado: el recorrido largo de esta maqueta (maquetas/%02d-%s)' % (i, m) if d else 'En el horizontal, quita #Shorts'} · Los enlaces de la descripción de un Short no se pueden pulsar: por eso la dirección sale también al final del vídeo.
""", 'utf8', newline='\n')
    (c / 'instagram.txt').write_text(f"""TEXTO
{s['frases'][0]['es']}

{s['texto']}

📍 {donde}
{duda + ' Te leo en los comentarios.' + chr(10) if duda else ''}👉 Explórala{'s' if not d else ''} gratis desde el navegador. Enlace en la bio.

{nota}

{una(ig)}

AL SUBIRLO
Portada: portada.jpg · Enlace para la bio: {enlace} · Texto alternativo: Recreación en 3D, a modo de maqueta, de {d['nombre'] + ' (' + d['fecha'].rstrip('.') + ')' + ('' if m in ('marmenor', 'peral', 'pecio', 'campo', 'bahia', 'sangines') else ', en Cartagena') if d else f'la historia de Cartagena en {len(CAT)} escenas'}.
""", 'utf8', newline='\n')
print(len(CAT) + 1, 'carpetas')
