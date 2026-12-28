"""Títulos, descripciones y etiquetas de los vídeos del libro de crímenes. Lo llama videos.py textos."""
import __main__ as V, json
T = {  # título del largo y su entradilla: solo datos que ya cuenta el libro
    'sanroque': ('El crimen de la calle de San Roque (Cartagena, 1889)', 'Una vecina oye un quejido a las diez y media de la mañana. Una hora después encuentra la puerta entreabierta y las llaves puestas. El crimen de los Olivares, el juicio y un indulto en el último momento.'),
    'piedra': ('El prestamista de la calle de la Piedra (Cartagena, 1926)', 'Los vecinos del Molinete notan un olor que no se va y culpan a la basura. Diez de octubre de 1926: echan abajo la puerta de Julio Castillo.'),
    'habaneros': ('Un disparo en Los Habaneros (Cartagena, 1927)', 'Una casa de viajeros en las Puertas de San José, un capitán retirado, una criada y una pistola en la mesilla. El periódico publicó dos versiones de lo que pasó.'),
    'chipe': ('La muerte de El Chipé (Cartagena, 1936)', 'Domingo, 19 de julio de 1936. La guerra acaba de empezar. El Chipé apuñala a dos jóvenes, lo detienen y una multitud rodea la comisaría.'),
    'aljorra': ('Dos mayos en La Aljorra: los crímenes de 1948 y 1949', 'Una puerta abierta, un hacha y alguien escondido debajo de la cama. El doble crimen de José y Ginesa, contado según la confesión que publicó la prensa. Y un año después, otra muerte en la misma calle.'),
    'romero': ('La cabeza de Francisco Romero, bandolero (Cartagena, 1771)', 'Un jefe de bandoleros de Algezares, siete muertes y más de cuatro años de cárcel. Lo ahorcan en Cartagena, y la sentencia todavía no ha terminado.'),
    'borja': ('La muerte del general Borja (Cartagena, 1808)', 'España se levanta contra Napoleón y en Cartagena una multitud busca a un general acusado de afrancesado. Dos versiones, y las dos acaban delante de las puertas cerradas del Arsenal.'),
    'sanjulian': ('El fuerte de San Julián: una voz gritó fuego (Cartagena, 1886)', 'Un grupo republicano toma el fuerte de madrugada. Por la noche, el gobernador militar cae herido ante la puerta. Uno solo acabó en el patíbulo, y nadie probó que disparara él.'),
    'descargador': ('Los tiros de El Descargador (La Unión, 7 de marzo de 1916)', 'Los mineros están en huelga. De vuelta de una asamblea ven humo en una fundición y se paran ante la puerta. Siete muertos, dieciséis heridos y ningún responsable.'),
    'pan': ('El pan envenenado (Campo de Cartagena, 1935)', 'En las casas más pobres la gente enferma y nadie sabe de qué. Estaba en la harina: en once días, más de cinco mil enfermos.'),
    'copas': ('El misterio de las tres copas (Mazarrón, 1956)', 'Tres hermanos de Haro bajan de un tren en Cartagena. En la playa de Nares encuentran a dos. De Marina no se supo más.'),
    'portman': ('Portmán: la bahía que enterró una mina (1957-1990)', 'Los romanos lo llamaban el puerto grande. Durante treinta y tres años, una empresa minera vertió allí sus residuos, con permiso. Hoy sigue enterrado.')}
AVISO = 'Aviso: relata hechos violentos reales y tiene sobresaltos con ruidos fuertes. No muestra heridas ni cuerpos.'
NOTA = 'Libro desplegable hecho por código para este proyecto, con ilustraciones generadas con Gemini: las figuras no retratan a nadie. En el libro, el botón «Qué es real» separa lo documentado, lo dudoso y lo imaginado, y cita las fuentes. Narración con voz sintética (Cora, ElevenLabs). Sonidos de ElevenLabs y por código.'
AVISOS = {'copas': 'Aviso: habla de suicidio, sin detalles. Si estás pasando un mal momento, llama al 024: es gratis, confidencial y atiende a cualquier hora.', 'portman': 'Aviso: tiene sobresaltos con ruidos fuertes.', 'pan': 'Aviso: relata un envenenamiento real y tiene algún sobresalto. No muestra víctimas.'}
SON = {'copas': 'Con sonido. Habla de suicidio; si lo necesitas, llama al 024.', 'portman': 'Con sonido. Tiene sobresaltos.', 'pan': 'Con sonido. Cuenta un envenenamiento real y tiene algún sobresalto.'}
G = V.guiones(); una = lambda l: ' '.join('#' + x for x in dict.fromkeys(l))
for c, C in V.CASO.items():
    if c not in T or c not in G: continue  # todavía sin vídeo
    d = V.carpeta(c); d.mkdir(parents=True, exist_ok=True); s = G[c]; ti, tx = T[c]; aviso = AVISOS.get(c, AVISO); con = SON.get(c, 'Con sonido. Tiene sobresaltos y cuenta hechos violentos reales.'); url = V.WEB.replace('crimenes.html', f'casos/{c}.html'); assert len(ti) <= 95 and len(s['titulo']) <= 90; f = d / 'capitulos.json'
    if f.exists():
        caps = [(t, n) for t, n in json.loads(f.read_text('utf8'))]; lista = '\n'.join(f'{int(t) // 60}:{int(t) % 60:02d} {n}' for i, (t, n) in enumerate(caps) if i == 0 or n != 'Ábrelo tú')
        (d / 'youtube.txt').write_text(f"""TÍTULO
{ti}

DESCRIPCIÓN
{tx}

{aviso}

Un caso de «Crímenes de Cartagena», un libro desplegable en 3D que se abre y se toca en el navegador, gratis:
{url}

{lista}

{NOTA}

{una(['Cartagena', 'CrímenesDeCartagena'] + s['tags'])}

ETIQUETAS
crímenes de Cartagena, Cartagena, historia de Cartagena, {C['titulo']}, crónica negra, historia negra, true crime español, sucesos históricos, Región de Murcia, libro pop-up, historia de España

AL SUBIRLO
Vídeo: {c}.mp4 · Miniatura: miniatura.jpg · Subtítulos: {c}.es.srt · Público: «No, no está creado para niños».
""", 'utf8', newline='\n')
    (d / 'short-youtube.txt').write_text(f"""TÍTULO
{s['titulo']}

DESCRIPCIÓN
{s['texto']}

El caso entero, en un libro desplegable en 3D que puedes abrir gratis en el navegador: {url}

{aviso}

{NOTA}

{una(['Shorts', 'Cartagena', 'CrímenesDeCartagena'] + s['tags'])}

ETIQUETAS
crímenes de Cartagena, Cartagena, {C['titulo']}, crónica negra, true crime español, historia de Cartagena, shorts

AL SUBIRLO
Vídeo: {c}-short.mp4 · Vídeo relacionado: {c}.mp4 · Público: «No, no está creado para niños» · Los enlaces de la descripción de un Short no se pueden pulsar: por eso la dirección sale también al final.
""", 'utf8', newline='\n')
    (d / 'short-instagram.txt').write_text(f"""TEXTO
{s['titulo']}

{s['texto']}

📖 Ábrelo tú: el libro desplegable en 3D es gratis y va en el navegador. Enlace en la bio.
🔊 {con}

{NOTA}

{una(['Cartagena', 'CartagenaEspaña', 'RegiónDeMurcia', 'CrímenesDeCartagena'] + s['tags'] + ['CrónicaNegra', 'LibroPopUp', 'HistoriaDeEspaña', 'Reels'])}

AL SUBIRLO
Vídeo: {c}-short.mp4 · Portada: portada.jpg · Enlace para la bio: {url} · Texto alternativo: Libro desplegable de papel, a la luz de una vela, que cuenta «{C['titulo']}» ({C['fecha']}).
""", 'utf8', newline='\n')
    print(c, 'textos')
