"""Escribe maquetas/NN-<maqueta>/youtube.txt: título, descripción con capítulos y etiquetas. Uso: python scripts/videos-textos.py [maqueta…]"""
import json, subprocess as sp, sys
from pathlib import Path
from sin_cora import credito
RAIZ = Path(__file__).resolve().parents[1]
cat = json.loads(sp.run(['node', '--input-type=module', '-e', "import {catalogo as c, ordenVideo as o} from './src/diorama/catalogo.js'; console.log(JSON.stringify(o.map(id=>c.find(d=>d.id===id))))"], cwd=RAIZ, stdout=sp.PIPE, check=True).stdout)
for i, d in enumerate(cat):
    if sys.argv[1:] and d['id'] not in sys.argv[1:]: continue
    c = RAIZ / 'maquetas' / f"{i + 1:02d}-{d['id']}"; f = c / 'capitulos.json'
    if not f.exists(): print('Falta', d['id']); continue
    caps = []; todos = json.loads(f.read_text('utf8')); fin = float(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(c / f"{d['id']}.mp4")]))
    for t, n in todos:  # YouTube pide capítulos de 10 segundos o más
        if not caps or t - caps[-1][0] >= 10.5 and fin - t >= 10.5: caps.append((t, n))
    if len(caps) > 1 and caps[-1][1] != todos[-1][1] and fin - todos[-1][0] >= 10.5: caps[-1] = tuple(todos[-1])  # el cierre no se pierde: cede el anterior
    lista = '\n'.join(f'{int(t) // 60}:{int(t) % 60:02d} {n}' for t, n in caps)
    c.joinpath('youtube.txt').write_text(f"""TÍTULO
{d['nombre']} ({d['fecha']}) · Cartagena en miniatura

DESCRIPCIÓN
{d['texto']} Un paseo guiado por una maqueta digital animada de {'Mazarrón y del laboratorio de Cartagena' if d['id'] == 'pecio' else 'Cartagena'} (España): {d['nombre']}, {d['fecha'].rstrip('.')}.

Explórala tú mismo, gratis y desde el navegador:
https://metamaxct.github.io/cartagena-virtual/diorama.html#{d['id']}

{lista}

Es una recreación interpretativa: la ficha «Qué es real» de cada maqueta separa lo documentado de lo imaginado y cita las fuentes. Imagen 3D, música y sonidos creados por código para este proyecto. {credito(d['id'])}{" Figura de San Pedro generada con Tripo y retocada. Miniatura del vídeo hecha con la propia maqueta." if d['id'] == 'sanpedro' else " Tallas del Nazareno, la Dolorosa y San Juan generadas con Tripo y retocadas. Miniatura del vídeo hecha con la propia maqueta." if d['id'] == 'encuentro' else " Tallas del Cristo del Socorro y de la Soledad generadas con Tripo y retocadas. Miniatura del vídeo hecha con la propia maqueta." if d['id'] == 'socorro' else " Tallas del Resucitado y de la Virgen del Amor Hermoso generadas con Tripo y retocadas. Miniatura del vídeo hecha con la propia maqueta." if d['id'] == 'resucitado' else " Miniatura del vídeo hecha con la propia maqueta." if d['id'] in ('catedral', 'marina', 'sanfrancisco', 'icue', 'campo', 'asamblea', 'salazones', 'excavacion', 'peste', 'aviones', 'refineria', 'alfonsi') else " Fondo de la miniatura del vídeo creado con Gemini."}

ETIQUETAS
Cartagena, historia de Cartagena, {d['nombre']}, maqueta, diorama, recreación 3D, patrimonio, Región de Murcia, historia de España, {'guerra civil española, memoria histórica, ' if d['epoca'] == 'guerra' else 'Jorge Juan, Arsenal de Cartagena, Armada Española, dique seco, navío de línea, ' if d['id'] == 'arsenal' else 'Escipión el Africano, Cartago Nova, Qart Hadasht, segunda guerra púnica, Polibio, Tito Livio, ' if d['id'] == 'escipion' else 'batería de Castillitos, Cabo Tiñoso, cañón Vickers 381, artillería de costa, La Azohía, ' if d['id'] == 'castillitos' else 'anfiteatro romano, Carthago Nova, gladiadores, venatio, arqueología romana, Hispania romana, ' if d['id'] == 'anfiteatro' else 'Casa de la Fortuna, domus romana, Carthago Nova, pintura mural romana, arqueología romana, Hispania romana, ' if d['id'] == 'fortuna' else 'minas romanas, plata romana, sierra minera Cartagena La Unión, minería romana, Carthago Nova, plomo, galena, ' if d['id'] == 'minas' else 'cantón de Cartagena, sublevación cantonal, Primera República, fragata Numancia, sitio de Cartagena 1873, moneda cantonal, castillo de Galeras, ' if d['id'] == 'canton' else 'submarino Peral, Isaac Peral, primer submarino eléctrico, Museo Naval de Cartagena, La Carraca, historia de la navegación submarina, ' if d['id'] == 'peral' else 'El Molinete, café cantante, flamenco, cante de Cartagena, marineros, barrio del Molinete, ' if d['id'] == 'molinete' else 'refugio antiaéreo, calle Gisbert, refugios de Cartagena, bombardeos de Cartagena, ' if d['id'] == 'refugio' else 'estación de tren de Cartagena, ferrocarril MZA, tren de vapor, modernismo Cartagena, Víctor Beltrí, ' if d['id'] == 'estacion' else 'Cabo de Palos, faro de Cabo de Palos, reserva marina, Islas Hormigas, buceo Cabo de Palos, El Naranjito, mero, ' if d['id'] == 'cabo' else 'Mar Menor, balnearios del Mar Menor, salinas de San Pedro del Pinatar, molino de Quintín, vela latina, encañizada, ' if d['id'] == 'marmenor' else 'Semana Santa de Cartagena, Cristo del Socorro, Soledad del Consuelo, Viernes de Dolores, basílica de la Caridad, vía crucis, ' if d['id'] == 'socorro' else 'Semana Santa de Cartagena, San Pedro, californios, Martes Santo, Arsenal de Cartagena, marcha Mektub, Infantería de Marina, ' if d['id'] == 'sanpedro' else 'Semana Santa de Cartagena, Domingo de Resurrección, Resucitado, Virgen del Amor Hermoso, Santa María de Gracia, procesión del Resucitado, ' if d['id'] == 'resucitado' else 'Torre Ciega, Carthago Nova, necrópolis romana, opus reticulatum, funeral romano, Hispania romana, ' if d['id'] == 'ciega' else 'Spania bizantina, Carthago Spartaria, barrio bizantino, Teatro Romano de Cartagena, Justiniano, arqueología, ' if d['id'] == 'bizantina' else 'Catedral Vieja de Cartagena, Santa María la Vieja, Víctor Beltrí, Teatro Romano de Cartagena, Cristo del Socorro, ' if d['id'] == 'catedral' else 'galeras de España, galeotes, corsarios berberiscos, Morato Arráez, conde de Buendía, siglo XVII, ' if d['id'] == 'galeras' else 'Hospital de Marina, UPCT, tercianas, paludismo, Almarjal, Sebastián Feringán, muralla de Carlos III, ' if d['id'] == 'marina' else 'Mazarrón II, barco fenicio, arqueología subacuática, ARQVA, fenicios, Mazarrón, pecio, ' if d['id'] == 'pecio' else 'Santa Lucía, fábrica de vidrio, vidrio soplado, familia Valarino, pescadores, patrimonio industrial, ' if d['id'] == 'lucia' else ''}Cartagena en miniatura
""", 'utf8', newline='\n')
    print(d['id'], len(caps), 'capítulos de', len(todos))
