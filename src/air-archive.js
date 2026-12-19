// Centro en metros locales y semiancho del recorte. Misma proyección que scripts/ortho.mjs.
const views = [
  ["per01", "Plaza de San Francisco · Máiquez", 51, -190, 165, "AMS_1956-1957", "Busca la plaza arbolada y sigue el trazado de las calles que desembocan en ella."],
  ["per02", "Escultura de Carmen Conde", -311, -377, 165, "AMS_1956-1957", "La calle del Carmen comunica el casco antiguo con el ensanche. Sigue su eje entre las manzanas."],
  ["per03", "Museo Carmen Conde y Antonio Oliver", 544, -1018, 165, "AMS_1956-1957", "Compara la manzana del Centro Cultural Ramón Alonso Luzzy con las parcelas del antiguo ensanche."],
  ["per04", "Archivo Municipal · Parque de Artillería", -68, -468, 165, "AMS_1956-1957", "Fíjate en el contorno del antiguo parque y en la forma de sus patios."],
  ["ley04", "Monumento a Santiago · Santa Lucía", 1003, 294, 165, "AMS_1956-1957", "Sigue la línea del muelle de Santa Lucía junto al monumento a Santiago."],
  ["ley05", "El Pinacho de Santa Lucía", 958, 94, 165, "AMS_1956-1957", "Localiza el encuentro de las calles del barrio y compara el borde portuario."],
  ["teatro", "Teatro Romano", 70.6, 41.5, 165, "AMS_1956-1957", "El arco de las gradas ocupa hoy el lugar de varias manzanas. Busca primero la ladera del castillo y sigue su borde hasta encontrar el semicírculo."],
  ["palacio", "Palacio Consistorial", -80.3, 120.2, 165, "AMS_1956-1957", "La plaza une la calle Mayor con el puerto. Usa la planta triangular del Ayuntamiento como referencia y compara los tejados que rodean el acceso al teatro."],
  ["cavite", "Monumento a los Héroes de Cavite", -71.2, 198.6, 165, "PNOA2007", "Busca el paseo arbolado delante del puerto. La estatua queda entre las copas. El espacio que separa el monumento de los amarres ayuda a situarlo."],
  ["museonaval", "Museo Naval (submarino Peral original)", -196.6, 241.9, 165, "PNOA2007", "El antiguo cuartel se reconoce por su patio. Compara su cubierta y los edificios junto al muelle. Parte del recinto naval aparece difuminada en la ortofoto actual."],
  ["peral", "Submarino Peral (monumento de la rotonda)", 630, -776.1, 300, "AMS_1956-1957", "Localiza el cruce al este del paseo de Alfonso Trece. La rotonda y los edificios que la rodean permiten situar la réplica del submarino, muy pequeña a esta escala."],
  ["arqua", "Museo de Arqueología Subacuática", 371.05999999999995, 240.42, 300, "AMS_1956-1957", "La lámina de agua ha dejado sitio a nuevos muelles. Busca los volúmenes del museo y comprueba cuánto se ha desplazado la línea de atraque."],
  ["castillo", "Castillo de la Concepción", 261.4, -15.8, 165, "AMS_1956-1957", "Sigue los caminos que suben por la colina de la Concepción. La sombra de los árboles cubre hoy buena parte de la ladera entre el castillo y la ciudad."],
  ["anfiteatro", "Anfiteatro Romano y plaza de toros", 460.30000000000007, -76.12857142857142, 165, "AMS_1956-1957", "El círculo de la plaza de toros sirve de referencia en las dos vistas. Sobre esa misma pendiente se extendía el anfiteatro romano."],
  ["caridad", "Basílica de la Caridad", 117.35, -339.8, 165, "AMS_1956-1957", "Entre las cubiertas del casco antiguo, busca la forma redonda de la cúpula. Las calles estrechas de alrededor ayudan a entender por qué sorprende tanto su tamaño desde dentro."],
  ["aguirre", "Palacio de Aguirre", 371.0111111111112, -335.81111111111113, 165, "AMS_1956-1957", "El palacio ocupa la esquina de la plaza de la Merced. La copa de los árboles y las zonas abiertas cambian más que la alineación de las calles."],
  ["granhotel", "Gran Hotel", -126.1, -165.1909090909091, 165, "AMS_1956-1957", "Sigue la calle Jara hasta la esquina del hotel. Desde arriba se aprecia el poco espacio que tuvo el arquitecto para hacer girar la fachada."],
  ["punica", "Muralla Púnica", 558.9625, -453.08750000000003, 165, "AMS_1956-1957", "La muralla defendía el paso entre dos cerros. Compara las construcciones a ambos lados de ese corredor. Los restos excavados se conservan bajo cubierta."],
  ["ciega", "Torre Ciega", 1292.3, -1637.3999999999999, 300, "AMS_1956-1957", "La tumba romana estaba junto a una antigua vía de entrada. Busca las grandes naves y los cruces que han transformado el paisaje a su alrededor."],
  ["augusteum", "Augusteum", 162.6, -237.8, 165, "AMS_1956-1957", "El Augusteum se visita bajo la ciudad actual. Busca la manzana de la calle Caballero y compara cómo se han unido o dividido las cubiertas desde mediados del siglo veinte."],
  ["fortuna", "Casa de la Fortuna", 250.9, -247.1, 165, "AMS_1956-1957", "En la plaza del Risueño se superponen dos ciudades. Desde el aire se ven los tejados modernos. Debajo se conservan las habitaciones y una calle de época romana."],
  ["refugio", "Museo-Refugio de la Guerra Civil", 370.4, -17.4, 165, "AMS_1956-1957", "La calle Gisbert abre un paso entre laderas. Los refugios se excavaron dentro de la roca. Fíjate en las sombras que delatan el desnivel."],
  ["molinete", "Museo Foro Romano Molinete", 68.5, -310, 165, "AMS_1956-1957", "En la falda del Molinete, varias calles y viviendas de la foto antigua han dejado paso al parque arqueológico. Localiza la cubierta que protege el barrio del Foro."],
  ["moros", "Castillo de los Moros", 1032, -146, 300, "AMS_1956-1957", "La silueta del castillo sigue la cresta del cerro de los Moros. Compara los caminos del monte con las manzanas regulares que llegan hasta su pie."],
  ["despenaperros", "Fuerte de Despeñaperros", 545, -323, 165, "AMS_1956-1957", "Desde el alto de Despeñaperros se domina la entrada oriental. Fíjate en los cambios de uso del suelo alrededor de los antiguos edificios militares."],
  ["sanjose", "Fortaleza de San José", 540, -543, 300, "AMS_1956-1957", "En el cerro de San José, identifica la pendiente entre la trama del centro y los accesos del este. Compara las conexiones viarias en torno a la colina."],
  ["galeras", "Castillo de Galeras", -814, 1148, 300, "AMS_1956-1957", "La cima de Galeras queda al oeste de la dársena. Sigue las curvas del camino de subida y busca el contorno de la fortificación en la cresta."],
  ["navidad", "Fuerte de Navidad", -62.6, 1565.4, 300, "SIGPAC", "La pequeña fortaleza ocupa la orilla occidental de la bocana. Sigue la costa desde el dique hasta el edificio y compara los accesos al fuerte."],
  ["atalaya", "Castillo de la Atalaya", -2065, -274, 300, "AMS_1956-1957", "La planta del castillo se recorta contra las laderas. Intenta distinguir el camino de subida de los surcos naturales que bajan del monte."],
  ["sanjulian", "Mirador del Castillo de San Julián", 1579, 1949, 300, "SIGPAC", "El mirador de San Julián domina la vertiente costera. Compara los recodos de la subida y las manchas de vegetación que cubren la roca."],
  ["roldan", "Batería del Roldán", -4834.3, 1378, 300, "AMS_1956-1957", "La batería se emplazó en lo alto del Roldán. Las sombras del relieve ayudan a reconocer la cresta y los senderos que llegan hasta ella."],
  ["sanleandro", "Batería de San Leandro", 890, 1365, 300, "SIGPAC", "La batería se encuentra donde la ladera toca el agua. Sigue el contorno de la orilla y busca el encuentro de la roca con el dique de la Curra."],
  ["fajardo", "Baterías y cuartel de Fajardo", -437.3, 1751.1, 300, "SIGPAC", "En Fajardo, los edificios se distribuyen en terrazas. Sigue la línea de costa y distingue las plataformas horizontales de los caminos que enlazan los distintos niveles."],
  ["podadera", "Batería de la Podadera", -364.9, 1969, 300, "SIGPAC", "La punta de la Podadera se adentra en el mar. Compara la forma de la roca y las huellas de las construcciones que ocupan la parte alta."],
  ["zulo", "El Zulo", -106.2, 265, 165, "PNOA2007", "El Zulo está en la explanada, cerca de la línea de agua. Toma como referencia el borde del muelle y los árboles. La escultura apenas ocupa unos píxeles desde esta altura."],
  ["estacion", "Estación de ferrocarril", 847, -557, 300, "AMS_1956-1957", "El abanico de vías señala la cabecera de la estación. Compara la superficie dedicada al ferrocarril con las manzanas que han crecido al otro lado de la avenida."],
  ["farocurra", "Faro de la Curra", 140, 1213, 300, "AMS_1956-1957", "El dique de la Curra avanza desde el este. Busca el extremo que sostiene el faro y compara la anchura del espigón y la forma de su remate."],
  ["faronavidad", "Faro de Navidad", 67, 1712, 300, "SIGPAC", "El faro de Navidad remata el brazo occidental de la entrada al puerto. La roca y el trazado del dique dibujan dos líneas muy distintas sobre el agua."],
  ["decumano", "Decumano de la plaza de los Tres Reyes", -104, -188, 165, "AMS_1956-1957", "Busca la pequeña apertura de la plaza de los Tres Reyes. El pavimento romano queda por debajo de las calles que se ven en las dos imágenes."],
  ["decumanoMerced", "Decumano Máximo de la plaza de la Merced", 317, -325, 165, "AMS_1956-1957", "La plaza de la Merced se reconoce por su espacio abierto. Compara los árboles y las zonas de paso bajo las que se conserva el trazado del decumano."],
  ["moreno", "Casa Moreno", 194.5, -269.8, 165, "AMS_1956-1957", "La Casa Moreno se integra en una manzana del centro. Sigue las medianeras y compara las cubiertas. La fachada que da a la calle se aprecia mejor al volver al juego."],
  ["punica2", "Plata y poder", 0, -240, 165, "AMS_1956-1957", "La riqueza minera llegaba al corazón de la ciudad. Compara la densidad de viviendas del casco antiguo con los espacios abiertos hacia la ladera del Molinete."],
  ["punica3", "La laguna de Escipión", 249, -497, 300, "AMS_1956-1957", "La laguna que cruzaron los soldados de Escipión había desaparecido mucho antes de estas fotografías. Compara las calles que hoy conducen hacia el antiguo borde de la ciudad."],
  ["pasion1", "La salida de Santa María", -91, -98, 165, "AMS_1956-1957", "Localiza la calle del Aire junto a Santa María. Desde el aire se entiende lo ajustado del giro que hacen los pasos al salir del templo."],
  ["pasion2", "La madrugada marraja", 320, -286, 165, "AMS_1956-1957", "La plaza de la Merced abre un claro entre calles estrechas. Observa cómo cambia el espacio disponible para la procesión al entrar en la plaza."],
  ["pasion3", "La mañana de Pascua", -75, 149, 165, "AMS_1956-1957", "La plaza del Ayuntamiento abre el casco antiguo hacia el mar. Compara sus accesos y busca por dónde puede entrar una procesión desde la calle Mayor."],
  ["industria1", "El reloj del Arsenal", -305, -34, 300, "PNOA2007", "El reloj señala la entrada del Arsenal desde la ciudad. Sigue el muro a lo largo de la calle Real. Parte del recinto aparece difuminada en la imagen actual."],
  ["industria2", "La idea de Peral", -281, 220, 300, "PNOA2007", "El entorno de la dársena explica la relación entre los talleres y el mar. Usa el borde del muelle como referencia. El interior del recinto aparece difuminado en la imagen actual."],
  ["industria3", "El precio del mineral", 12183, 1312, 300, "AMS_1956-1957", "Las terrazas de la sierra minera se distinguen por sus cortes y colores. Compara cómo han cambiado los caminos y las superficies removidas."],
  ["baterias1", "Castillitos", -11898, 6584, 300, "SIGPAC", "En Cabo Tiñoso la carretera serpentea hasta la batería de Castillitos. Busca las plataformas de las piezas y la fuerte caída de la costa hacia el mar."],
  ["baterias3", "Cenizas", 14348, 2255, 300, "SIGPAC", "La batería de Cenizas está en una cresta. Fíjate en los claros donde se instalaron las piezas y en el camino que atraviesa la vegetación."],
  ["memoria3", "El frente marítimo", -183, 307, 300, "PNOA2007", "La zona de paseo separa la ciudad de los amarres. Compara los salientes del muelle y las zonas peatonales junto al agua. El recinto naval contiguo aparece difuminado."],
  ["cine2", "Una catedral de película", 28, 110, 165, "AMS_1956-1957", "La antigua catedral está junto a las gradas del teatro. Compara las cubiertas de las viviendas que rodeaban sus ruinas con el espacio que ocupa hoy el yacimiento."],
];
const credit={
  'AMS_1956-1957':['1956–1957','Vuelo americano B · AMS / IGN'],
  SIGPAC:['1997–2003','SIGPAC · FEGA / IGN'],
  PNOA2007:['2007','PNOA · IGN'],
  'OI.OrthoimageCoverage':['PNOA de máxima actualidad','PNOA · IGN']
};
function aerial(id,title,x,z,radius,layer,era) {
  const scale=111320*Math.cos(37.6*Math.PI/180);
  const box=[37.6-(z+radius)/110574,-.985+(x-radius)/scale,37.6-(z-radius)/110574,-.985+(x+radius)/scale];
  const service=era==='ayer'?'wms/pnoa-historico':'wms-inspire/pnoa-ma';
  const [date,author]=credit[layer];
  const source='https://www.ign.es/'+service+'?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS='+layer+
    '&STYLES=&CRS=EPSG:4258&BBOX='+box.map(n=>n.toFixed(9)).join(',')+'&WIDTH=640&HEIGHT=640&FORMAT=image/jpeg';
  return {file:'air/'+id+'-'+era+'.jpg',date,author,source,license:'CC BY 4.0',
    terms:'https://creativecommons.org/licenses/by/4.0/',alt:title+' · Vista aérea · '+date};
}
export const airArchive=views.map(([id,title,x,z,radius,layer,description])=>({
  id,title,x,z,description,span:radius*2,altitude:135,heading:Math.PI,
  past:aerial(id,title,x,z,radius,layer,'ayer'),
  present:aerial(id,title,x,z,radius,'OI.OrthoimageCoverage','hoy')
})).sort((a,b)=>a.title.localeCompare(b.title,'es'));
