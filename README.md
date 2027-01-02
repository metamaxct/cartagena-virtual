# Cartagena Virtual

## WebGL 2 e iluminación precalculada

Pulsa **F3** durante la partida para ver el formato y la resolución activos. El motor usa WebGL 2. Carga en paralelo un mapa KTX2 de iluminación indirecta del centro y el frente portuario. El cálculo usa el relieve y los edificios del mapa para estimar la luz del cielo, la oclusión junto a las fachadas y el rebote cálido de los muros. Se aplica a los materiales de detalle de calle y se atenúa en altura. El sol, los faros, los vehículos y las luces nocturnas mantienen sus ciclos.

El navegador elige BC7 o ETC2 según las extensiones de la GPU. Usa 2048 × 2048 en escritorio o 1024 × 1024 en pantallas estrechas, dispositivos con puntero grueso o ahorro de datos. Si falta la extensión, prueba KTX2 RGBA de 1024 × 1024. Si el recurso falla, se puede seguir jugando con iluminación dinámica.

Para recalcular el mapa al cambiar las huellas o alturas, ejecuta `python scripts/bake-light.py` desde la raíz con Node, NumPy, Pillow, SciPy y KTX-Software 4.4.2. Puedes indicar la ruta del ejecutable con `--ktx`. El generador valida cada archivo con la herramienta de Khronos. Las ediciones locales del mapa no regeneran la iluminación automáticamente.

## Estudio de cine

Abre **Dron cinematográfico → Estudio de cine**. Pulsa **Editar** para elegir una plantilla de documental o de short, añadir puntos, ajustar posición, giro, inclinación, campo de visión y segundos hasta el punto siguiente. La hora, el clima, el ritmo y el formato se aplican al proyecto entero. Revisa la trayectoria con el deslizador antes de grabar. La cámara puede atravesar edificios si colocas puntos a ambos lados de una fachada.

- En la ciudad pulsa **Mayús + F8** para empezar una ruta desde la cámara actual y **F8** para añadir vistas. Cada pulsación guarda un punto. Necesitas al menos dos para reproducir. Se conserva un borrador local de hasta 120 puntos. Exporta el anterior con **Guardar JSON** antes de iniciar otro.
- **F9** inicia o detiene la grabación de la partida. En los vuelos automáticos y el estudio usa **Grabar**. El vídeo incluye la imagen 3D sin menús ni sonido, a la resolución de dibujo del navegador. La fluidez depende del equipo. Usa clips cortos porque se guardan en memoria hasta terminar.
- **Guardar JSON** permite editar de nuevo una ruta con **Abrir**. Guarda la trayectoria de cámara y los ajustes de la toma. El tráfico y los personajes se simulan de nuevo en cada reproducción.

### Vídeo MP4 fotograma a fotograma

Requiere Python con Playwright, Chrome y FFmpeg con libx264 disponible en el PATH. Ejecuta desde la raíz en una terminal. Elige un nombre de salida nuevo.

```powershell
python scripts/render-cine.py puerto.mp4 --project "Cartagena-cine.json" --size 2160 --fps 30
python scripts/render-cine.py prueba.mp4 --short --size 720 --seconds 3
```

El primer comando genera 3840 × 2160 o 2160 × 3840 según el proyecto. El segundo usa la plantilla vertical. Si omites el proyecto y la opción `--short`, se usa la toma horizontal del puerto. La captura avanza con un reloj fijo y puede tardar varios segundos por fotograma. El MP4 sale sin audio, listo para montaje.

## Maquetas sin conexión

En **Cartagena en miniatura** filtra por época, baliza, favoritos o búsqueda. Elige el idioma y pulsa **Descargar selección**. Confirma el tamaño estimado y espera al mensaje de disponibilidad. La descarga guarda el visor, las geometrías y las narraciones seleccionadas en este navegador. Abre `miniatura.html` desde el mismo dispositivo. Requiere HTTPS o localhost. **Borrar descargas** elimina los paquetes de maquetas sin borrar favoritos ni progreso. Al cambiar de versión puede ser necesario descargarlos de nuevo.

Para actualizar el inventario tras cambiar recursos o dependencias, ejecuta `node scripts/model-packs.mjs` y actualiza la versión de la caché de maquetas en `sw.js` y `src/miniatura.js`.

## Visitas y misiones

- **Cartagena en miniatura** permite buscar por lugar, época o fecha, guardar favoritas con la estrella y recorrer la línea del tiempo. **Ver en orden** reproduce la selección filtrada. Si el navegador bloquea el audio, pulsa **Continuar**.
- Acércate a una baliza con **Maquetas** y abre una visita. **Volver al juego** recupera tu vehículo y posición. Algunas escenas se vinculan por tema, como el pecio de Mazarrón en el ARQVA.
- El navegador guarda el punto de escucha y las favoritas en este dispositivo. Al terminar la narración, la maqueta cuenta una sola vez en el pasaporte.
- En **Misiones en lancha**, sigue las indicaciones y permanece dos segundos a menos de 10 km/h dentro del círculo. En la escolta espera al crucero. En la búsqueda con sonar usa la distancia y la frecuencia de los pulsos hasta que aparezca el círculo.
- En **Tiempo**, selecciona **Clima cambiante** para recorrer un ciclo de ocho minutos. Puedes volver a un tiempo fijo en cualquier momento.

## Cartagena en miniatura

En cada época puedes alternar entre el corte y la restitución del tramo púnico, el teatro y las termas, Gomera y la alcazaba, o la Casa Cervantes aislada y su calle. Consulta [cómo se han reconstruido estos sectores y qué falta por contrastar](docs/sectores-epocas.md).

Abre `cartagena-en-miniatura.cmd` o entra en **Cartagena en miniatura** desde el menú de inicio. [La portada](miniatura.html) reúne los sesenta y seis dioramas por época. Se pueden ver en español, inglés y francés, y cada uno tiene un [recorrido guiado de unos tres minutos, con voz y subtítulos](docs/recorridos-maquetas.md). Dentro de cada uno, **Todas las maquetas** y las flechas llevan a los demás, y **Menú principal** vuelve al inicio.

Las maquetas de la bahía de las cuatro épocas se conservan en [maquetas-bahia.html](maquetas-bahia.html), fuera de los menús. [El visor](maquetas-bahia.html) se carga por separado y solo mantiene una maqueta a la vez. Pulsa **N ↑** para superponer el contorno actual en planta. Activa **Mismo lugar** en el teatro y cambia a **Andalusí** para comparar la ladera sin mover la cámara. Si cambias a un sector lejano, pulsa **Conjunto** para volver a centrarlo.

En la época púnica, **Diorama animado: Muralla púnica** abre un [tramo de la muralla](diorama.html#muralla) hacia el 210 a. C., con las casamatas a la vista, la ronda, la puerta, una grúa en marcha y un elefante. [Datos e interpretación](docs/diorama-muralla.md). **Diorama animado: Puerto púnico** enseña la [orilla de Qart Hadasht](diorama.html#puerto) hacia el 215 a. C., con un mercante en descarga, una nave de guerra que ensaya la boga, un casco en construcción y tres almacenes que se abren. [Datos e interpretación](docs/diorama-puerto.md). En la época romana, **Diorama animado: Teatro** abre una [maqueta de detalle](diorama.html#teatro) con la función en marcha y hasta 2.000 espectadores. [Datos, interpretación y manejo](docs/diorama-teatro.md). **Diorama animado: Foro y Augusteum** muestra la [plaza en día de mercado](diorama.html#foro), la ceremonia, la curia en sesión y la sala de los augustales. [Datos e interpretación](docs/diorama-foro.md). **Diorama animado: Termas del Puerto** abre los [baños del Molinete](diorama.html#termas): el patio con el juego de pelota, las salas, el hipocausto y los hornos. [Datos e interpretación](docs/diorama-termas.md). En la época andalusí, **Diorama animado: Alcazaba** muestra la [fortaleza de la Concepción](diorama.html#alcazaba) hacia el 1200, con la puerta en recodo, un muro de tapial en obras, la residencia con su patio, el aljibe, los arqueros y la linterna. [Datos e interpretación](docs/diorama-alcazaba.md). **Diorama animado: Casas con patio** baja al [barrio sobre el teatro](diorama.html#casas): cuatro casas que se destapan, con su telar, su cocina, su pozo y una obra de tapial. [Datos e interpretación](docs/diorama-casas.md). En la época **Portuaria**, **Diorama animado: Puertas del Muelle** enseña la [puerta de la muralla que daba al puerto](diorama.html#puertas) hacia 1899, con el carro de mula bajo los arcos, la dársena de botes, un falucho en descarga, la grúa y el cuerpo de guardia. [Datos e interpretación](docs/diorama-puertas.md). **Diorama animado: Palacio Consistorial, 1908** abre el [Ayuntamiento al anochecer](diorama.html#palacio), hacia 1908, con la plaza, la escalera imperial, el despacho y el reloj. [Datos e interpretación](docs/diorama-palacio.md). **Diorama animado: Calle Mayor, 1916** recorre un [tramo de la calle](diorama.html#mayor) con la Casa Cervantes, el Casino y la Casa Llagostera, cinco comercios abiertos, un organillo y las casas de enfrente, que aparecen al bajar a la acera. [Datos e interpretación](docs/diorama-mayor.md). **Diorama animado: Gran Hotel** levanta la [esquina con su cúpula](diorama.html#hotel) en 1916, con la plazuela en marcha y las habitaciones a la vista por detrás. [Datos e interpretación](docs/diorama-hotel.md).

**Guerra Civil** abre dos maquetas. [El bombardeo de las cuatro horas](diorama.html#bombardeo) muestra la plaza del Risueño a oscuras entre dos oleadas, el 25 de noviembre de 1936, con un sótano convertido en refugio. [Datos e interpretación](docs/diorama-bombardeo.md). [El hundimiento del Castillo de Olite](diorama.html#olite) enseña el barco que llegaba el 7 de marzo de 1939 y, con **Ver el rescate**, el pecio, las barcas, la isla y el muelle. [Datos e interpretación](docs/diorama-olite.md). No hay explosiones con personas, muertos ni sangre.

**Contemporánea · fiestas del Carmen** abre [la Velada Marítima](diorama.html#velada), la noche del 25 de julio de 1972: las carrozas flotantes ante el muelle, la escora de la «Río Tajo» y el rescate. No se ven víctimas ni el vuelco. [Datos e interpretación](docs/diorama-velada.md).

**Dos plazas y un campo**: [la plaza de San Francisco](diorama.html#sanfrancisco) hoy, con el foro, el convento y el jardín que tuvo antes ([datos](docs/diorama-sanfrancisco.md)), [la plaza del Icue](diorama.html#icue) con el Palacio Pedreño por dentro, la muralla, 1905 y 1969 ([datos](docs/diorama-icue.md)) y [el Campo de Cartagena](diorama.html#campo) hacia 1900, con un molino de harina y otro de agua que se abren ([datos](docs/diorama-campo.md)).

**Los vacíos de la historia**, en maquetas nuevas: [la Cartagena de Alfonso X](diorama.html#alfonsi) hacia 1275, con la torre del castillo en obras y las tres naos de Algeciras ([datos](docs/diorama-alfonsi.md)); [la Cartagena industrial](diorama.html#refineria), en Escombreras, hacia 1960 ([datos](docs/diorama-refineria.md)); [la Cueva Victoria](diorama.html#victoria), cubil de hienas gigantes hace unos 900.000 años, mina en 1891 y excavación hoy ([datos](docs/diorama-victoria.md)); [la bahía de Portmán](diorama.html#bahia), en La Unión, a escala y en cinco fechas: el puerto de 1957 y cómo lo cegaron los estériles de la mina ([datos](docs/diorama-bahia.md)); [La riada de 1919](diorama.html#riada) en la calle del Carmen, de noche, con el tranvía volcado y la iglesia tocando a rebato ([datos](docs/diorama-riada.md)); [San Ginés de la Jara](diorama.html#sangines) en febrero de 1612, cuando el Santísimo pasó de la torre vieja a la iglesia nueva ([datos](docs/diorama-sangines.md)); [los neandertales de la Cueva de los Aviones](diorama.html#aviones), hace unos 115.000 años, con sus conchas y sus pigmentos ([datos](docs/diorama-aviones.md)); [la peste de 1648](diorama.html#peste), con la ciudad cerrada y el hombre que retiró a los muertos ([datos](docs/diorama-peste.md)); [la excavación del Teatro Romano](diorama.html#excavacion), en febrero de 1990, con dos mil años apilados y el dintel que lo delató ([datos](docs/diorama-excavacion.md)); [la fábrica de salazones](diorama.html#salazones) de la bahía de Mazarrón, hacia el año 400 ([datos](docs/diorama-salazones.md)); [la crisis de 1992](diorama.html#asamblea), con la mañana y la tarde del 3 de febrero ante la Asamblea Regional, y el edificio de hoy ([datos](docs/diorama-asamblea.md)); [la sierra minera](diorama.html#sierra) hacia 1880, en corte: el malacate, la fila de niños que pasaba el mineral, el pozo de vapor, la fundición y el tranvía ([datos](docs/diorama-sierra.md)); [la muralla de Felipe II](diorama.html#felipe) en obras, 1576: la muralla vieja con casas pegadas, el muro de tierra apisonada, el baluarte de la Serreta, los molinos del bizcocho y el Almarjal ([datos](docs/diorama-felipe.md)); [la dársena del Arsenal](diorama.html#darsena) en tres momentos: el hoyo achicado con bombas hacia 1754, el muelle terminado con un navío en 1782 y el mismo sitio hoy ([datos](docs/diorama-darsena.md)); [la desecación del Almarjal](diorama.html#almarjal) en tres momentos: el pantano de las fiebres en 1887, el relleno hacia 1900 y las calles del Ensanche hacia 1928 ([datos](docs/diorama-almarjal.md)); [la muralla de Carlos III](diorama.html#baluarte), un baluarte en obras hacia 1775, terminado hacia 1790 y hoy, con un corte que enseña de qué está hecho ([datos](docs/diorama-baluarte.md)); [la Atalaya y el Jardín Botánico](diorama.html#atalaya), el jardín de plantas de América y su destrucción en 1808, el castillo por dentro y la ciudad sitiada por los franceses en 1823 ([datos](docs/diorama-atalaya.md)); [espías en el puerto](diorama.html#espias), el submarino U-35 en Cartagena en 1916, el despacho del consulado alemán por dentro y las cajas de explosivos de Cala Salitrona ([datos](docs/diorama-espias.md)); [los héroes de Cavite](diorama.html#cavite), la inauguración del monumento el 9 de noviembre de 1923 con los reyes, el embajador de Estados Unidos y el acorazado Jaime I ([datos](docs/diorama-cavite.md)); [el submarino S-80 Plus](diorama.html#s80), por fuera en el varadero y abierto de punta a punta bajo el agua, con su dotación ([datos](docs/diorama-s80.md)).

**Siete maquetas más** completan la línea del tiempo: [la Torre Ciega](diorama.html#ciega) y su necrópolis ([datos](docs/diorama-ciega.md)), [el barrio bizantino](diorama.html#bizantina) sobre las gradas del Teatro ([datos](docs/diorama-bizantina.md)), [la Catedral Vieja](diorama.html#catedral) en 1910, en 1939 y hoy ([datos](docs/diorama-catedral.md)), [las galeras del rey](diorama.html#galeras) en 1601 ([datos](docs/diorama-galeras.md)), [el Hospital de Marina](diorama.html#marina) en 1785 ([datos](docs/diorama-marina.md)), [el barco fenicio Mazarrón II](diorama.html#pecio) y su laboratorio ([datos](docs/diorama-pecio.md)) y [Santa Lucía](diorama.html#lucia) hacia 1900, con la fábrica de vidrio y el barrio de pescadores ([datos](docs/diorama-lucia.md)).

**Hoy · Domingo de Ramos** abre [La procesión de los niños](diorama.html#ramos): el trono de la Entrada en Jerusalén sale de Santa María de Gracia detrás de los niños, con palmas, ramas de olivo y personajes bíblicos. [Datos e interpretación](docs/diorama-ramos.md).

**Hoy · Lunes Santo** abre [La procesión de las promesas](diorama.html#piedad): la Virgen de la Piedad se para casi a medianoche ante la Caridad, seguida por las velas de las promesas. [Datos e interpretación](docs/diorama-piedad.md).

**Hoy · Semana Santa** abre [El Encuentro](diorama.html#encuentro), en la madrugada del Viernes Santo de 2026, con tres tronos a hombros ante el Palacio de Aguirre, más de dos mil personas en la plaza y luz de fotografía nocturna. [Datos e interpretación](docs/diorama-encuentro.md).

**Hoy · Fiestas** abre el [campamento de Carthagineses y Romanos](diorama.html#campamento) en la última noche de 2026, con el Fuego Sagrado, dos desfiles, veinticuatro casetas y el castillo de fuegos. [Datos e interpretación](docs/diorama-campamento.md).

**Hoy · El puerto** abre [El Batel y el puerto](diorama.html#batel) en un atardecer de verano: el auditorio a tamaño real con la sala por dentro y un concierto, veleros, remeros, el paseo y un crucero. [Datos e interpretación](docs/diorama-batel.md).

**Hoy · El Teatro Romano** abre [el Teatro y su museo](diorama.html#museo) una mañana de visita: el museo de Rafael Moneo en sección, el corredor bajo Santa María la Vieja y la gente en las gradas. [Datos e interpretación](docs/diorama-museo.md).

Pulsa **Bahía** y cambia de época para seguir la evolución del litoral. **Costa histórica** alterna la interpretación con la costa del juego. En **Andalusí**, pulsa **Muros excavados** para pasar del ensayo de casas completas a los trazos identificables en la lámina arqueológica. El relieve y los contornos azules proceden del mapa contemporáneo. Las cuatro maquetas son interpretaciones parciales. Consulta el [registro del litoral y de Gomera](docs/litoral-epocas.md), el [atlas](docs/atlas-cartagena.html), los [criterios de reconstrucción](docs/cuatro-cartagenas.md) y las [referencias de 1899](docs/planos-1899.md). Regenera el recorte con `python scripts/epocas-base.py` y comprueba el visor con `python scripts/check-cuatro-epocas.py`.

## Versión 4.0 · Inicio y visitas

En **Rutas** y **Documentales** puedes abrir [Sabores de Cartagena](?ruta=gastronomica), [La Revolución Cantonal](?ruta=cantonal) y [Voces del Cantón](?ruta=voces-canton). Estas tres incorporaciones tienen locución y texto en español en todos los ajustes de idioma. La edición documental alterna [25 fotografías gastronómicas en diez capítulos](docs/sabores.md) con las ilustraciones y dedica diez capítulos al Cantón. Pulsa **Comparar** para ver la lámina junto al documento y **Montaje** para recuperar la secuencia. Las paradas gastronómicas relacionan el paseo con la cocina de la comarca. Son puntos de escucha, sin recomendaciones de establecimientos. Los tres monólogos también aparecen en **Guías históricos**.

Elige una de las seis experiencias o pulsa **Primera visita** para recorrer seis puntos en tres minutos. Las narraciones del vuelo usan el idioma del menú de salida y respetan el sonido elegido al iniciar el recorrido. Desde **Viajar en el tiempo** puedes abrir ocho épocas, diez guías dramatizados y seis aventuras de tres etapas. Las intervenciones originales en español son recreaciones, con la voz del navegador si está disponible.

- **Compartir y QR** ofrece enlaces a 53 lugares, 104 historias, 17 rutas y siete vehículos. Ejemplos relativos del sitio son `?historia=teatro-romano`, `?leyenda=dona-sol`, `?ruta=misterios` y `?vehiculo=lancha`. El visitante toca el botón destacado para iniciar la experiencia. Los enlaces generados en un servidor local solo sirven donde ese servidor sea accesible.
- **[Estoy en Cartagena](gps.html)** abre una página ligera independiente del motor 3D. Usa la ubicación solo tras consentimiento. Los centros de las ortofotos son aproximados y no indican necesariamente la entrada pública. Puedes consultar los sitios sin GPS. En HTTPS permite descargar la ruta a pie y sus audioguías. Las indicaciones de Google Maps necesitan conexión. En los documentales, guardar multimedia conserva los audios y las imágenes del idioma seleccionado. Esta descarga no incluye el mapa 3D completo.
- **Mi álbum** permite guardar una copia JSON de la partida y los recuerdos de este navegador. Guarda primero tu partida desde Explorar para incluir la posición. Al importar, se combinan los sellos, las historias y las aventuras. Las fotos y la posición se sustituyen si están en la copia. No publiques copias que contengan tus fotos.
- **Móvil y tableta**: al empezar se juega a pantalla completa y solo quedan joystick, dos botones, minimapa, velocidad y el menú **☰**, que
  guarda vehículo, recolocar, volar, cámara, hora, sonido, radio y créditos (`src/movil.js`). En iPhone: Compartir → Añadir a pantalla de inicio.
- **Mandos táctiles** (al empezar y en **☰**): joystick con dos botones, con cuatro, o las flechas de antes; mano de la dirección y sensibilidad.
  El joystick va a paso de ciudad y el botón de gas corre más. Rozar una pared no detiene el coche (`src/mando.js`, `slideAlong` en `src/world.js`).
- En el juego, las maquetas, el teatro de sombras y los crímenes la pantalla no se apaga mientras se miran; se suelta tras media hora sin tocarla (`src/diorama/pantalla.js`).
- **Accesibilidad** incluye texto grande, alto contraste, inversión de manos y acelerador táctil con una pulsación. Para soltar el acelerador pulsa de nuevo o frena. La tecla **C** alterna también la cámara automática. Usa **J/L** para intermitentes y **K** para emergencia.
- [Auditoría, cobertura y límites](docs/auditoria-4.md). Con Chrome y Playwright para Python instalados, ejecuta `python scripts/check-portal.py` desde la raíz para probar la interfaz con sonido silenciado.


La audioguía tiene 53 balizas y 104 viajes en el tiempo. Activa las balizas y detente en el círculo. Cambia de idioma con **ES / EN / FR** y pulsa **Viajar en el tiempo**. Algunas balizas reúnen varias historias. El Teatro Romano y el Molinete ofrecen tres cada uno. En las trece rutas ilustradas, pulsa **Siguiente parada** cuando quieras continuar.

[Crónicas de Cartagena](docs/cronicas.md) reúne diez rutas con vuelos, imágenes reales y narración en tres idiomas. Abre **Explorar → Rutas y patrimonio → 10 documentales**. En lancha puedes navegar desde Cabo Tiñoso hasta Cabo de Palos.

Conducción libre por Cartagena en el navegador. El mapa incluye los faros de Navidad y La Curra,
Cala Cortina, el escudo del final de la Alameda de San Antón y el Hospital de la Caridad (Los Pinos).

## Ciudad viva, pasaporte y Carthago Nova

Pulsa el ojo o la tecla O y abre **Explorar**. En **Pasaporte** se guardan por separado los 53 sellos, las 104 narraciones terminadas, las respuestas y la parada de la ruta. Los datos se conservan en este navegador. Las últimas 12 fotos se guardan como miniaturas. La descarga original es independiente. Para conseguir el diploma completa lugares e historias. Los retos y las preguntas son opcionales.

En **Rutas y patrimonio → Interiores → Pasear por Carthago Nova** puedes caminar desde el teatro por el pórtico hasta las tiendas. Gira a la izquierda hacia el foro y cruza el decumano. Usa WASD, las flechas o los controles táctiles. Arrastra para mirar y usa los cinco botones para saltar a otra zona. También puedes entrar desde las balizas romanas. Es una interpretación del siglo I con distancias reducidas y trazado aproximado.

La ocupación de bancos y terrazas depende del reloj simulado y del día de la semana local. Busca a los camareros en el centro, las persianas en la galería del muelle y los barcos en la bahía. El viento mueve las copas. La lluvia deja reflejos de cielo y farolas que desaparecen gradualmente. Los reflejos y las habitaciones tras el vidrio son efectos simulados para evitar una segunda pasada de renderizado.

## Novedades de Cartagena Virtual 3.0

Desde el menú principal o **Explorar** (P) puedes abrir estas experiencias.

- **Crear ruta**. Busca balizas y pulsa «Añadir a mi ruta». El plano muestra un orden provisional y líneas orientativas. Al iniciar el GPS con entre 2 y 10 paradas, un trabajador web compara las distancias de los itinerarios por calles respetando sus sentidos. Para listas mayores o si el trabajador no está disponible se usa una aproximación por proximidad. La navegación por cada tramo sigue la red vial. Desde un dron, lancha o tuk-tuk se cambia a coche. La ruta se guarda en el navegador.
- **Mapa turístico → Explorado**. Los tramos próximos al recorrido terrestre aparecen en verde, los pendientes en gris. El porcentaje estima la longitud explorada con celdas de 20 m. Dos calles muy próximas pueden compartir una celda. El vuelo y la navegación marítima no suman calles.
- **Leyendas, misterios y personajes**. Tres rutas con diez paradas cada una. Consulta las [fuentes y créditos de los 30 capítulos](docs/historias.md). Pulsa el título para abrir un capítulo suelto. Elige español, inglés o francés y pulsa «Ver documental» o inicia el GPS y abre «Viajar en el tiempo» al llegar. Cada relato alterna tres ilustraciones con tres fotografías y subtítulos sincronizados. Pulsa «Siguiente parada» para continuar. Puedes retomar una misión pausada desde Misiones y desafíos.
- **Ayer y hoy**. Compara 53 pares de ortofotos del IGN desde el menú, el mapa o una baliza. Pulsa «Superponer» y mueve la barra para descubrir el cambio. Las vistas adicionales de la plaza del Ayuntamiento, la bocana y el Arsenal se conservan en «Otra vista de archivo». Las fechas y créditos aparecen bajo cada vista. La lectura en castellano utiliza la síntesis de voz del navegador cuando está disponible. El botón del mapa sitúa el dron en un encuadre aproximado. Las fotos no se cargan hasta abrir la comparación.

## Jugar

En la versión 4.0, **Explorar libremente** permite elegir vehículo, idioma
del menú y de la audioguía, hora, clima, calidad gráfica y sonido. Usa las flechas
izquierda y derecha o la cruceta del mando para cambiar de vehículo. Pulsa Intro
con el botón de inicio seleccionado o A en el mando para empezar.

En español, **Voz de la guía** permite elegir entre **Original** y **A · Cercana**.
Puedes cambiarla también en **Explorar** durante la visita. El navegador recuerda
tu elección y solo descarga la interpretación que escuchas en cada parada.

Durante el juego, abre **Explorar → Menú principal** para cambiar los ajustes.
Si eliges **Recuperar partida**, prevalecen el vehículo, la posición, la hora y
el clima guardados en ese navegador. La interfaz de conducción sigue en español.

[Jugar a Cartagena Virtual en el navegador](https://metamaxct.github.io/cartagena-virtual/).

Pulsa **F3** durante la partida para ver u ocultar el monitor de rendimiento.
En móvil puedes [abrir el juego con el monitor activado](https://metamaxct.github.io/cartagena-virtual/?fps=1).
Consulta las [mediciones y el recorrido automático de prueba](docs/rendimiento-motor.md).

En Windows, doble clic en `jugar.cmd`: arranca el servidor y abre el juego. A mano, desde esta carpeta:

```
python scripts/serve.py 8794
```

y abrir http://127.0.0.1:8794. No funciona abriendo `index.html` con doble clic.

WASD o flechas para conducir, Espacio freno de mano, C cambia la cámara externa, V alterna
primera y tercera persona, R recoloca el vehículo. En primera persona, F captura una foto.

### Explorar la ciudad

Pulsa **P** o toca **Explorar**. Desde un vehículo terrestre puedes bajar a pie, volver al
vehículo aparcado o activar la vista interior con retrovisor. También puedes viajar a un
monumento y guardar la partida en este navegador. Si guardas a pie, volverás al vehículo.

- En **Fotografía libre**, arrastra para orientar la cámara, usa WASD para desplazarte y
  Q/E para bajar y subir. Ajusta el zoom y pulsa **Guardar foto** para descargar un PNG.
- Freno de mano: Espacio, RB (o A) en el mando o el botón (P) en móvil. En el descapotable y el Tesla, con el
  volante girado, suelta la zaga; al soltarlo y dar gas el coche se endereza (`stepCar`, `src/derrape.js`).
- Temporal con rayos: olas de hasta unos 3 m sobre el nivel medio en mar abierto y de unos 0,3 m en la
  bahía (`src/tormenta.js`, `src/sea.js`). Alturas de juego, no un registro real.
- Elige el tiempo atmosférico y la calidad gráfica. **Automática** adapta la resolución,
  la distancia visible y la densidad de tráfico y peatones, y lleva sombras solares en ordenador
  mientras se mantengan 40 fotogramas por segundo. **Alta** las lleva siempre y más nítidas.
  El color, el oscurecido de esquinas, el relieve cercano y la luz de las farolas (`src/acabado.js`)
  están en todas las calidades.
- Los avisos de conducción cuentan excesos de velocidad, sentidos contrarios y semáforos en rojo.
  Los límites sin datos se estiman por tipo de calle. Las fases de los semáforos son simuladas.
  Los autobuses usan trazados disponibles de las líneas 1 y 12, sin horarios en directo.
- Activa las balizas y el sonido para escuchar la guía. Cada audio se descarga cuando
  se necesita. Los mandos de pantalla completa dependen del dispositivo.

En HTTPS puedes instalar el juego desde el menú de un navegador compatible. Deja terminar
la carga con conexión antes de jugar sin red. Los recursos opcionales que todavía no se hayan
descargado pueden faltar. El navegador puede liberar la caché si se queda sin espacio.

### Vehículos
Con 1–7 (o los botones de abajo) se elige vehículo: coche, tuk-tuk turístico, moto de reparto
(97 km/h), Tesla (180 km/h), bici eléctrica (45 km/h), dron (129,6 km/h) y lancha (120 km/h). La furgoneta
de reparto se ha retirado. El tuk-tuk empieza un circuito turístico automático al seleccionarlo.
Puedes mirar en tercera persona o cambiar a primera persona con V, Y en el mando o el botón de vista.
Durante las paradas se ofrece una locución de unos 20–30 segundos. Elige español, inglés o francés
antes de iniciar la ruta. Los puntos de escucha aparecen señalados en el mapa e incluyen castillos
y fortalezas. Al viajar en coche, moto o dron, acércate a una baliza y detente para oír su historia.
Si te alejas, la narración se interrumpe. Pulsa F o el stick derecho del mando para guardar una foto.
Con mando, X pasa al siguiente vehículo. Son formas propias y sin logotipos.
«Tesla» es una marca registrada de su propietario; este proyecto no tiene relación con ella.

Desde el menú principal y desde **Explorar** (P) se puede elegir entre tres experiencias.

- **Dron cinematográfico** recorre la bahía y el puerto, el casco histórico, los castillos y murallas o el Arsenal y sus muelles. También puede seguir al tráfico. Cada ruta se repite hasta cambiar de recorrido o salir. La cámara no desplaza tu vehículo.
- **Mapa turístico** permite buscar las balizas por nombre o categoría, ampliar el plano, consultar la historia de un lugar y viajar hasta él. Si el vehículo no cabe en la zona de escucha, el juego te acerca en dron.
- **Misiones y desafíos** propone un reparto por el puerto, una búsqueda del tesoro y un recorrido fotográfico. Sigue el indicador de distancia, completa las paradas en orden y usa F o Guardar foto para fotografiar el objetivo. Puedes continuar o cancelar desde el panel de misiones. El progreso se guarda en el navegador.
- **Pruebas contra el reloj**, en el mismo panel (`src/pruebas.js`, trazados en `src/pruebas-datos.js`): cuatro
  eslálones en lancha entre boyas rojas y verdes (en la bahía y fuera, con buen tiempo y con temporal), tres vuelos
  de aros con el dron, dos carreras por calles cortadas contra tres rivales y dos pruebas de bici: resistencia
  (alternar Q y E, LB y RB o los dos pedales en pantalla) y ruta de balizas con tiempo. Fallar una puerta o un aro
  suma 5 s. R (B en el mando) devuelve a la última puerta. Son trazados de juego, no competiciones reales.
- **Salto del Tesla**: E, LB en el mando o ⤴ en móvil. Pasa por encima de varios coches dando una vuelta entera, con
  chorros de gas (`src/salto.js`). El vuelo libre sigue en G.
- Las ruedas giran con la velocidad, también las del tráfico, y con lluvia casi todos los peatones abren el paraguas.

Dron (tecla 6): W/S avanzar y retroceder, A/D girar, Espacio o E subir, Shift o Q bajar, C cámara lejana,
R recoloca. Con mando: stick izquierdo o cruceta, RT sube y LT baja. En pantallas táctiles aparecen los
botones ⇧ y ⇩. Vuela entre 1,5 m sobre el suelo, el mar o la azotea y 150 m. Avanza a 36 m/s,
retrocede a 18 m/s, sube a 12 m/s y baja a 10 m/s. El modo turbo de pruebas (22) alcanza
300 km/h, sube a 12 m/s y baja a 10 m/s. Puede sobrevolar edificios, puentes y el mar. La altitud se ve junto al velocímetro.
Al volver a otro vehículo, este se posa donde cabe.

Lancha (tecla 7). Sale junto al Puerto Deportivo. W o ↑ acelera, S o ↓ frena y da marcha atrás,
A/D o ←/→ giran, y R o «Volver al puerto» recolocan la lancha. Con mando se usan los mismos
controles de conducción. Al cambiar de vehículo vuelves al punto de tierra donde estabas.
Lleva tres fueraborda y alcanza 120 km/h. Con lluvia o temporal, fuera de la bahía salta sobre las olas y
frena al caer (`createBoatRide`, `src/boat.js`). La estela y los rociones siguen el oleaje, la luz y el
viento (`src/estela.js`).

La interfaz arranca simplificada: el nombre de la calle arriba a la izquierda, el minimapa arriba a la
derecha (tócalo para abrir el mapa con destinos), la velocidad abajo a la izquierda y las balizas con su
audioguía. O (o el botón del ojo, arriba) abre la ayuda con el resto: teclas, vehículos, Explorar, vista,
reloj y sonido. Vuelve a pulsarlo para simplificarla de nuevo. El modo de fotografía libre oculta todo.

N abre el mapa (arrastrar, zoom con rueda o pellizco): se busca un monumento, museo, parque o calle, o se
toca un punto de una calle, y «Ir» calcula la ruta. Se pinta con flechas cian sobre la calzada, con una
columna de luz en el destino y también en el minimapa; X la cancela. En el mando, Select abre el mapa y LB
cancela la ruta.

Al acercarte en un vehículo de tierra a la Sala Isaac Peral del Museo Naval, aparece el botón
«Ver el submarino Peral». Puedes volver al vehículo con el mismo botón o con Escape.

Con mando (disposición Xbox/PlayStation): stick izquierdo o cruceta para girar, RT acelera,
LT frena o da marcha atrás, RB (o A) freno de mano, LB salto en el Tesla o cancelar la ruta en los demás,
pulsar el stick izquierdo toca el timbre, Y cámara, B o Start recoloca. El navegador solo
detecta el mando después de pulsar un botón.

Cada vehículo tiene su sonido, generado por el navegador. M o el botón junto al velocímetro lo
quitan; H (pulsar el stick izquierdo en el mando) toca el timbre de la bici. El navegador no deja sonar nada hasta que se
pulsa una tecla o la pantalla: el mando solo no basta.

## Plaza de San Francisco

La plaza conserva los cuatro ficus monumentales, el pino de la esquina de Campos y las
palmeras. Las losas de caliza y las bandas de travertino señalan la huella del Foro y
del Augusteum. Los modelos de Casa Maestre, Casa Gorguera y Almacenes Latorre recogen
sus miradores, balcones y cornisas. El perímetro sigue las huellas y alturas del mapa.

## Calles Honda, Campos y Jara

Las tres calles y el callejón de Bretau tienen pavimento de piedra continuo. Las
fachadas incluyen la Delegación de Hacienda, la Casa de las Flores, la Casa Doggio,
el Palacio de Molina, la Casa Alessón y la sede de los Marrajos. El Gran Hotel conserva
el torreón y tiene modeladas la fachada de Jara, la de la calle del Aire y la marquesina.

Palas enlaza Cuatro Santos con la Casa Tárraga y su reloj en la esquina de Campos.
San Francisco llega hasta San Ginés y recoge el acceso a la Casa Museo Isaac Peral
en Zorrilla. En la explanada de Campos, el toldo verde, las terrazas y las jardineras
se sitúan junto al paso entre Hacienda y los bajos comerciales.

La calle del Duque mantiene la plataforma única desde San Ginés hasta La Merced.
La plaza incluye la Casa de José Lizana, la hornacina de la Casa del Duque de Nájera
y la fuente seca de azulejos al pie de Faquineto. En Duque destacan los miradores
del Edificio Bonet y del Edificio Castelló Gironés.

En San Antonio el Pobre, San Miguel, Aire, Cañón, Santa Florentina, Parque, Serreta
y Arco de la Caridad, las fachadas se dividen por parcelas. En Aire, La Espiga Dorada
tiene escaparates y rótulo propio. En San Miguel se distingue el antiguo colegio y
en Cañón la Casa Galiana. El pavimento de la Cuesta de la Baronesa enlaza con la
plaza Condesa de Peralta y el arranque del Osario. En la Serreta se recrean el
parterre de la plaza y el acceso exterior a la cripta.

## Risueño, plaza del Ayuntamiento y Mandarache

La plaza del Risueño incluye la Inmaculada, la entrada a la Casa de la Fortuna y las fachadas del
entorno. Frente al Palacio Consistorial se han modelado el acceso al Museo del Teatro Romano y
el Gobierno Militar. La rotonda del Mandarache incorpora la vela, el estanque y la plantación de
la plaza Severo Ochoa.

## Datos y pruebas

En Mayor, Puertas de Murcia y Carmen, las fachadas se dividen por parcelas catastrales.
Los portales, miradores, bajos y balcones se trazaron a partir de fotografías. Las manzanas
con edificios de distinta altura tienen azoteas escalonadas. La Casa Llagostera conserva el
alzado modernista y el solar detrás, a la altura del número 23 de la calle Mayor.

La Plaza de España y las dos aceras de la Alameda de San Antón tienen fachadas 3D
basadas en Catastro y fotografías. En la Alameda se han modelado por separado el
antiguo Hospital de la Cruz Roja, la Fábrica de la Luz y El Corte Inglés.

Reina Victoria Eugenia y la salida de Alfonso XIII hacia la A-30 tienen alzados
por parcelas a partir de Catastro y ortofoto. Los modelos del Hospital del Rosell,
Maristas y el Centro Cultural Ramón Alonso Luzzy incluyen sus accesos y fachadas
principales.

- `npm run data`: descarga lo que falte de OpenStreetMap, IGN y Catastro y genera `data/`.
- `npm test`: relieve, colisiones, rutas a los faros, el escudo y Cala Cortina, mando, vehículos, sonido,
  mobiliario, teatro, fachadas, Arsenal, iglesias, remates y monumentos, sin navegador.
- El recuadro del mapa y el origen de coordenadas están en `scripts/config.mjs`. El origen no debe
  cambiar: todo lo colocado a mano depende de él.
- Fachadas: `src/facade-elevations.js` describe los alzados 3D a partir de las fotos de referencia
  de `data/facades.json`. Para comparar un modelo con su referencia, consulta `tools/facade-check.js`.
  `node scripts/photos.mjs` guarda las fotos originales en `raw/photos/` y `tools/rectify.html`
  permite rectificarlas en `assets/facades/` para el trabajo de modelado.

## Editar el mapa

En Windows, abre `editar-mapa.cmd`. Si ya tienes el servidor del juego en marcha, también puedes
abrir `/tools/map-editor.html` en ese servidor. Usa la búsqueda para centrar una calle, un edificio
o un monumento, y la rueda o los botones para acercarte.

- Para modelar varios edificios, pulsa **Área**, arrastra un recuadro y añade un **Encargo** con tus
  indicaciones. Con **Seleccionar**, Mayús + clic permite añadir o quitar un elemento de la selección.
- Para indicar dónde colocar algo nuevo, pulsa **Celdas** y haz clic en las cuadrículas que quieras
  marcar. Puedes añadir un solo encargo para todas ellas, también si están vacías.
- Para girar un monumento compatible, selecciónalo y ajusta el rumbo, o pulsa **Apuntar en el mapa**
  y haz clic en la dirección deseada. Guarda y recarga el juego para ver el giro. Para piezas fijas
  como la rotonda del Peral o los santos en hornacinas, puedes dejar un encargo.
- Selecciona un tramo para editar carriles y sentido. Revisa las flechas antes de aplicar
  un cambio a toda la calle, especialmente si tiene calzadas separadas.
- Puedes resaltar edificios genéricos, cambiar colores y colocar bancos, jardineras, farolas
  y árboles. Con **Editar en 3D**, arrastra el mobiliario para moverlo, o selecciona **Girar**.
  Arrastra los monumentos orientables en horizontal. La flecha apunta hacia su frente.
  Para edificios genéricos elige **Ajustar altura**, arrastra en vertical o escribe los metros.
  La vista simplifica fachadas y representa con marcadores los monumentos sin modelo cargado.
  Gira la cámara arrastrando el fondo, desplázala con el botón derecho y usa la rueda para acercarte.
  **Cancelar** descarta la sesión 3D. **Aplicar al mapa** la incorpora como un solo cambio
  que puedes deshacer o rehacer. Termina con **Guardar cambios** y recarga el juego.
- Con el servidor local, **Guardar cambios** escribe `data/map-edits.json`. Ahí quedan los giros y los encargos agrupados
  con sus identificadores y coordenadas. En Codex, pide que procese los encargos del editor.
  **Copiar para Codex** también permite pegarlos directamente en el chat.
- En GitHub Pages el guardado queda en el navegador. Recarga el juego en ese mismo sitio
  para ver los cambios. Para llevarlos al proyecto, exporta el JSON, impórtalo en el editor
  local y guarda. La publicación en GitHub es un paso separado.

## Modelos 3D de terceros

Los `.glb` van en `assets/models/` y se declaran en `assets/models/manifest.json`:
`[{"id":"cavite|zulo|marinero|conde|alonso","file":"x.glb","title":"…","author":"…","licence":"CC BY 4.0","url":"https://…","turn":0}]`.
El juego los escala, los apoya en el suelo y oculta la versión dibujada. `turn` los gira, en grados.

Los cinco GLB son adaptaciones de baja poligonización y con color por vértice: Héroes de Cavite,
El Zulo, el Marinero de reemplazo, Carmen Conde y el busto de Álvarez Alonso. Conservan la atribución
a los modelos de Sketchfab (CC BY 4.0). La rotonda del submarino Peral se dibuja en `src/peral.js`.

## Arsenal, murallas y monumentos

`scripts/detail.mjs` baja de OpenStreetMap murallas, recinto militar y monumentos a `data/detail.json`.
`src/arsenal.js` dibuja el Arsenal (naves, muro, muelles, barcos, grúas y puerta) y `src/details.js`
la Muralla de Carlos III fuera de él y los monumentos pequeños. Del Arsenal son inventados o
aproximados los barcos y sus numerales, la posición de grúas, contenedores y garitas, y la altura y el
tejado de cada nave: es zona militar y apenas hay fotos del interior.

La Puerta del Arsenal se ajustó con fotos libres de Wikimedia Commons (*Arsenal Gate of Cartagena in
Spain 2016*): arcos altos, cornisa a unos 9 m, torre del reloj más alta y alas laterales bajas y blancas.

`src/plazas-nuevas.js` dibuja la Plaza de la Universidad (solado, parterres, fuente baja, plátanos,
bancos y farolas) y la Plaza Juan XXIII (solado, quioscos rojos, puestos de flores y arbolado). La
disposición es aproximada, orientada por lo que se ve en la calle; no se han copiado imágenes.

`src/harbour.js` coloca veleros, lanchas y yates amarrados a los pantalanes del puerto deportivo y
un transatlántico en el muelle de cruceros Juan Sebastián Elcano. En la cara interior del muelle de
La Curra están amarrados el **Ysabel (A-06)** y **El Camino Español (A-07)**.

`src/port-plaza.js` reconstruye la explanada de El Zulo con su pavimento de piedra, la
Escalinata Real, los obeliscos de Cartago y Roma, las palmeras y el mástil con la bandera
animada frente a la Cervecería de Levante.
La Columna Rostral se apoya en el nuevo pavimento del lado del Arsenal.

`src/waterfront-plan.js` sitúa los pavimentos y el arbolado del frente marítimo con referencias
de PNOA y OpenStreetMap. La piedra enlaza el Ayuntamiento, Héroes de Cavite, El Zulo y el
paseo del muelle. El tramo del ARQUA usa un acabado gris y el de El Batel, tarima.

Las pérgolas de lamas de Cartagenas del Mundo y las velas del Paseo de Alfonso XII están modeladas
en `src/street-objects.js`. El mobiliario cartografiado, incluidos los bancos del ARQUA y de El Batel,
se carga desde `data/street-objects.json`. Las jardineras y los bancos que completan el paseo se han
situado con referencias visuales.

`src/street-plan.js` define los tramos tratados por Mayor, Puertas de Murcia y Carmen hasta
la Alameda de San Antón, por la Cuesta del Batel, Puertas de San José, Capitanes Ripoll y Alfonso XIII
hasta Plaza de España, y por Calle Real y sus enlaces a la misma plaza. El pavimento y el arbolado se
apoyan en la ortofoto y en los datos públicos del mapa.

## Mar y ciclo de luz

El oleaje, la espuma junto a la costa y los reflejos del sol y de la luna se dibujan en una única
malla. El reflejo de la bahía amplía su alcance al ganar altura con el dron. Las calidades
baja y media reutilizan las mallas del relieve y los barcos para reflejar la costa sin dibujar
toda la ciudad dos veces. El relieve visible se carga antes de mostrar la vista nueva y las
calles se siguen cargando por bloques.

Un día de juego dura 16 minutos. Pulsa el reloj del marcador para pasar al amanecer, al
mediodía, al atardecer o a la noche.
Las farolas y las luces de los vehículos se encienden al anochecer. Los faros de la bocana siguen
sus ritmos de destellos, con dos rojos en Navidad y tres verdes en La Curra.

## Capitanes Ripoll

`src/nostromo.js` reconstruye la manzana de Nostromo y cuatro bloques hacia la plaza de Bastarreche.
Las huellas, los patios y las alturas proceden de Catastro INSPIRE. Los balcones, bajos, persianas y
toldos están dibujados a partir de las fachadas de la calle.

## Iglesias y Palacio Consistorial

`src/landmarks.js` modela el Consistorial, la Basílica de la Caridad, Santa María de Gracia, el Carmen,
la catedral vieja en ruinas y San Antonio María Claret, siguiendo las fotos donde las hay. Está sin
comprobar o es inventado: a qué lado da la entrada del Consistorial; la nave y cúpula de Santa María de
Gracia y la nave del Carmen; el sitio del Carmen (no tiene huella en el mapa); los arcos interiores de
la catedral; y Claret entera (no hay foto).

## Carreteras, túneles y sitios de fuera del centro

`scripts/build.mjs` no deja que las calzadas copien el monte: calcula un perfil suave para cada una,
lo guarda (`road.e`) y por él se circula y se pinta la calle, plana a lo ancho. El terreno se rebaja
donde asomaría; donde la calle queda en alto, porque la malla de 5 m no puede dar dos alturas tan
juntas, lleva muro de contención y pretil (`src/bridges.js`). Fuera del casco antiguo, además, se
allana el terreno a su alrededor.

Los puentes (el del Cartagonova sobre la rambla de Benipila, Pío XII, Mompeán y otros) van rectos de un
apoyo a otro, con el cauce debajo, pretiles y pilas. El viaducto de la autovía pasa en alto sobre la
calle Juan Muñoz Delgado, con una altura puesta a mano. Son genéricos: no copian el aspecto de cada puente.
Al faro de Navidad se
va por la Algameca y la carretera del Espalmador, que en OpenStreetMap figura en obras. A Cala Cortina
se va por su túnel (`src/tunnels.js`).

El túnel de la calle Gisbert, junto al puerto, pasa bajo la Muralla del Mar. El relieve del IGN es el
suelo desnudo y no ve ese paso elevado, así que `build.mjs` lo levanta a mano: la calzada baja unos
70 m encajada entre muros, entra por una boca en arco y las calles altas cruzan por encima. La boca
norte queda unos 7 m antes de donde la sitúa OpenStreetMap, para que quepa la calle de arriba. Los
muros y las alturas son aproximados.

Cuatro piezas de OpenStreetMap que caían fuera de lo descargado van copiadas a mano en `build.mjs`:
el puente del Espalmador, las dos calles de bajada a la cala y la playa.

`src/sites.js` modela el estadio Cartagonova y el Fuerte y la Torre de Navidad.

## Fortificaciones

`src/forts.js` dibuja el Castillo de los Moros, Despeñaperros, la Fortaleza de San José, Galeras y la
Torre Ciega. Las alturas son estimadas de fotos. De la Fortaleza de San José no hay foto: es inventada.
También lo son el cierre oeste de Despeñaperros y en qué lado va la puerta de Galeras.

## Iglesias, mercados y otros edificios

`src/civic.js` dibuja Santo Domingo, San Diego, los mercados de Santa Florentina y Gisbert, las casas
Zapata y Llagostera (de esta solo se conserva la fachada) y el CIM. Son inventados el alzado del
mercado de Gisbert (sin foto) y las partes traseras y laterales que no se ven en las fotos.

## Foro, Molinete, Muralla Púnica y Castillo de la Concepción

`src/ancient.js`. Son inventados el exterior del centro de la Muralla Púnica (sin foto) y la planta de
las ruinas bajo la cubierta del Foro; las alturas del castillo y de los muros están puestas a ojo.

## Capitanía, baterías y castillos lejanos

`src/outer.js`: Capitanía General, Gobierno Militar, las baterías de San Fulgencio, General Fajardo y San
Leandro, y las siluetas de la Atalaya y San Julián, fuera del mapa. En Capitanía, Catastro y la ortofoto
definen el ala baja hacia la calle Real y los volúmenes retranqueados. Los interiores de las baterías
y el perfil del monte de la Atalaya son aproximados.

`src/plaza-rey.js` y `src/rey-plan.js` reconstruyen la plaza del Rey con las trece pérgolas y la
araucaria, la plaza del Cuartel del Rey remodelada en 2026 y el jardín que da a la calle Real.

## Tráfico y peatones

`src/traffic.js` y `src/pedestrians.js`: unos coches y peatones que solo existen cerca de ti. Sin
semáforos ni adelantamientos; un coche atascado mucho rato desaparece. A los peatones no se les atropella.

## Recorridos en tuk-tuk y sonido ambiente

Selecciona el tuk-tuk con 2 o pulsa T. La ruta automática hace seis paradas panorámicas
en unos cinco minutos. Pulsa T para pasar a conducción manual o retomar el circuito.
Puedes cambiar de idioma en Explorar o con el selector de la baliza. La guía incluye
35 lugares. Para San Julián se usa un mirador de la carretera de acceso.

### Rutas y patrimonio

En **Explorar → Rutas y patrimonio** puedes empezar una ruta romana,
modernista, militar o marítima desde cualquiera de sus paradas. Son visitas
por libre. El GPS calcula el recorrido terrestre y una flecha dorada en el
minimapa señala la baliza incluso en dron o lancha. Detente para escuchar.
Al acabar la narración se señala el siguiente destino. También puedes
adelantar la parada. Para la bocana del puerto usa la lancha o el dron.

Con **Ver documental** puedes ver una ruta o las 22 visitas seguidas, con vuelos
automáticos entre monumentos, sin cambiar la posición de tu vehículo. El documental
romano incluye también Tres Reyes, el Anfiteatro y Torre Ciega. Usa las flechas de
pantalla para cambiar de parada, **Ver visita** para saltar el vuelo y **Salir**
para volver al juego. Si inicias en silencio, pulsa **Escuchar** para activar la voz.
La bicicleta mueve pedales, piernas y ruedas según la velocidad. En la lancha,
el patrón acompaña los giros del volante y el movimiento del casco.

**Viajar en el tiempo** aparece al detenerte en las ocho balizas romanas, las cuatro de la [ruta modernista](docs/modernismo.md), las cinco de la [ruta militar](docs/ruta-militar.md) o las cinco de la [ruta marítima](docs/ruta-maritima.md).
También puedes elegir un lugar desde **Explorar → Rutas y patrimonio → Rutas**.
Cada viaje incluye tres ilustraciones con sus tres fotografías fechadas, música y 96 segundos
de relato con subtítulos en el idioma y la voz de tu guía. La barra permite adelantar o retroceder.
En las rutas modernista, militar y marítima, **Solo foto** y **Solo lámina** permiten examinar cada imagen por separado. Pulsa **Comparar** para reunirlas.
En la [ruta romana](docs/detalles-romanos.md), pulsa **Explorar en 3D** para entrar en el diorama y **Ver lámina** para recuperar la ilustración.
Usa las flechas o WASD para tomar el control de la cámara. **Volver al presente** o Escape
te devuelve al punto de partida. En el Augusteum y la Casa de la Fortuna, **Entrar**
mantiene la visita a pie por el interior.

Las recreaciones interpretan el aspecto de cada lugar en su época. La distribución
de los puestos, los personajes, la decoración y las partes perdidas son aproximaciones.
Las referencias de cada escena se pueden consultar en estas fichas.

- [Teatro Romano](https://puertodeculturas.cartagena.es/ficha_teatro_romano.asp) y [Anfiteatro](https://puertodeculturas.cartagena.es/ficha_anfiteatro_romano.asp).
- [Augusteum](https://puertodeculturas.cartagena.es/ficha_augusteum.asp) y [Casa de la Fortuna](https://puertodeculturas.cartagena.es/ficha_casa_fortuna.asp).
- [Termas del Molinete y Decumano de los Tres Reyes](https://puertodeculturas.cartagena.es/gestion/documentos/actividades/25492.pdf#page=37).
- [Decumano Máximo de la Merced](https://turismo.cartagena.es/gestion/documentos/70579.pdf#page=6) y [Torre Ciega](https://www.regmurcia.com/servlet/s.Sl?r=CeAP-9441-R_732_DETALLE_REPORTAJES&sit=a%2C75%2Cc%2C522%2Cm%2C1075).

**Interiores** permite recorrer tres recreaciones interpretativas en 3D del
Augusteum, la Casa de la Fortuna y el Museo-Refugio de la Guerra Civil.
Puedes entrar desde la baliza. Usa las flechas, WASD o los botones táctiles.
**Pasaporte** guarda la colección en el navegador.

**Antes y ahora** compara el [antiguo Ayuntamiento hacia 1893](https://commons.wikimedia.org/wiki/File:Cartagena_Old_City_Hall.jpg)
con el Consistorial y la [entrada al puerto del fondo Trutat](https://commons.wikimedia.org/wiki/File:Entr%C3%A9e_du_port,_Carthag%C3%A8ne,_Espagne_(11336449183).jpg)
con una vista de la simulación. Los encuadres son aproximados.

El tráfico cambia con el reloj. Consulta las [líneas urbanas y fuentes](docs/transit.md)
para los recorridos y las franjas de servicio representados.

En español, Cora narra las 53 balizas, las 18 etapas de Aventuras, las 56 vistas de Cartagena ayer y hoy y los documentales generales. También guía, con ElevenLabs, los sesenta y seis recorridos de Cartagena en miniatura; en inglés y francés llevan voz sintética local. Cada una de las diez figuras de Personajes ilustres tiene su propia voz en español de España, tanto en el documental como en la guía en primera persona. Son recreaciones interpretativas. Se conserva la alternativa A · Cercana donde estaba disponible.

Las voces anteriores se generaron localmente con Piper a partir de [SHARVARD](https://datashare.ed.ac.uk/handle/10283/574)
(español, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)),
[LJ Speech](https://keithito.com/LJ-Speech-Dataset/) (inglés) y
[SIWIS](https://datashare.ed.ac.uk/handle/10283/2353) (francés,
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). El audio sintetizado
se ha normalizado y ajustado a la duración de las paradas.

`src/ambient.js` añade rumor de calle y, cerca
del puerto, agua y gaviotas, generados por el navegador. Hay dos paradas del Peral: el Museo Naval (el
original está dentro, en la Sala Isaac Peral) y el monumento de la rotonda de Capitanes Ripoll, donde está
la réplica dibujada en 3D (`src/peral.js`): unos 10 m, gris claro, sobre cuatro pilares en un estanque
rectangular, con las letras CARTAGENA en arco al este. No hay fotos libres de esa réplica: las medidas,
el estanque, los surtidores, las letras (altura y tipografía) y los parterres salen de fotos de prensa del
Ayuntamiento miradas sin descargar, de fotos del original de 2012 y de la ortofoto, y son aproximados.

## Mapa, destinos y ruta

`src/navigation.js` y `src/navmap.js`: unos 180 destinos, grafo de calzadas con sentidos únicos y A*, con
recálculo si te sales de la ruta. Las marcas de la ruta son una sola malla de chevrones recortada a los
próximos 600 m (`setDrawRange`).

## Tejados

Color real de cada azotea y forma de dos y cuatro aguas (solo en 68 edificios con señal clara, casi todos en barrios
de casas bajas) sacados de la ortofoto PNOA del IGN con `node scripts/ortho.mjs core|rest` y `node scripts/roofs.mjs`
(`data/roofs.json`; las imágenes se guardan en `raw/ortho/`, que no se publica). El resto son azoteas con su color
real. `src/roofs.js` dibuja el tejado sobre la cornisa existente (alero de 0,4 m, pendiente del 28 %, cumbrera hasta
3,2 m; constantes elegidas, no medidas). En el casco antiguo los edificios de OpenStreetMap son manzanas enteras con
tejados mezclados, así que quedan planos. Acierto estimado de los de dos aguas: unos 13 de 20 claros, 4 dudosos y 3 falsos.

## Marcas viales y señales

`src/markings.js` y `src/signs.js`: líneas blancas al estilo español (central discontinua en doble sentido,
bordes en vías grandes, flechas en los sentidos únicos y rotondas, cebras, líneas de stop) y unas 255
señales con poste cerca del centro (stop, ceda, dirección prohibida y obligatoria, límites, peatones). Los
datos de OpenStreetMap descargados no traen pasos de peatones ni stops: cebras, stops y señales se colocan
por reglas según el tipo de cruce (`scripts/marks.mjs --download` puede mejorarlo). El tráfico de la IA
circula por su derecha en las calles de doble sentido.

## Edificios históricos y monumentos pequeños

`src/historic.js`: 12 edificios con modelo propio hecho mirando fotos de Commons (Antiguones, Autopsias,
Obras del Puerto, Parque de Artillería, Estación, Guardiamarinas, Portada de Aranguren, Asamblea Regional,
Capitanía Marítima, Cofradía de Pescadores, Real Club de Regatas, Cuartel de la Guardia Civil). Huecos,
alturas y lados sin foto son aproximados o inventados. `src/memorials.js`: 28 estatuas, fuentes, memoriales
y el castillete minero (dibujado según castilletes de la Sierra Minera; no hay foto del de este sitio).
`src/gisbert.js`: el paso elevado de la calle Gisbert (cuerpo cerrado de dos plantas, 5 m de gálibo; medidas
inventadas) y `src/lift-area.js`: el pabellón, la escalera y el muro del ascensor.

## Ampliación: la Ronda, Cabezo Beaza, Tentegorra y el Roldán

El mapa jugable llega ahora por el oeste al parque de los Canales y el monte Roldán, y por el este a Cabezo
Beaza y al Parque Mediterráneo (`data.limits`), con relieve lejano de 10 m (`data.far`). Se puede circular
desde el Paseo de Alfonso XIII por la plaza de Alicante y la A-30 hasta la salida a Cabezo Beaza y
la avenida de Luxemburgo. Busca **Acceso A-30 a Cabezo Beaza** en el mapa del juego o en el editor 2D.
También se puede circular
por la Ronda de La Unión y Jorge Juan hasta el escudo y dar la vuelta a Cartagena. `src/sports.js`: el
polideportivo y el parque de Tentegorra (pabellón, pistas y piscinas de OpenStreetMap; líneas, redes y
gradas inventadas). Desde su portillo, la bici (tecla 5) sube por la Senda del Roldán (4,9 km, pendiente
máxima del 10 %, solo bici) hasta el mirador; su trazado es inventado, no un camino real. Los edificios de la
zona nueva tienen alturas del Catastro pero fachadas dibujadas. «Parque de los Canales» se interpretó como el
parque Rafael de la Cerda, en Tentegorra.

## Limitaciones de esta versión

- En los edificios reconstruidos a partir de fotos, el modelo reproduce el tramo visible en la
  referencia. Los acabados y detalles ocultos son aproximados. El resto usa fachadas genéricas
  salvo donde hay un modelo de edificio completo.
- Monumentos y Teatro Romano modelados de forma aproximada.
- En la zona añadida predominan las fachadas genéricas. Los balcones y cornisas genéricos solo están en el centro
  (probados fuera del centro, subían un 40-57 % los triángulos).
- El tráfico y los semáforos están simulados. Las voces y los sonidos se sintetizan en el navegador.
- Los faros, el escudo, el estadio y el fuerte son aproximados.
- En la bajada a Cala Cortina el cruce bajo la carretera está hecho a nivel.
- La carretera del Espalmador puede estar cerrada al tráfico en la realidad.

## Licencias

Copyright (C) 2026 metamaxct.

El código propio se publica bajo la licencia [GNU Affero General Public License v3.0](LICENSE)
(AGPL-3.0). Puedes usarlo, estudiarlo, modificarlo y redistribuirlo, siempre que mantengas la autoría
y publiques el código fuente de tus cambios con la misma licencia. Esto incluye ofrecer el juego
modificado a otros a través de una web o de un servidor.

Los tres grupos escultóricos de la maqueta de Cavite (`s_cv_heroes`, `s_cv_patria` y `s_cv_glorias`, en
`assets/dioramas/cavite.bin.gz`) derivan de [«HÉROES DE CAVITE»](https://sketchfab.com/3d-models/heroes-de-cavite-cc935e63b0ae48e99b8ea0d4648941f5),
de @lopzles, y se reparten con su licencia, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Los cambios están en `docs/diorama-cavite.md`.

Los datos, las fotografías, los modelos 3D y Three.js son de terceros y conservan su propia
licencia, detallada en [CREDITS.md](CREDITS.md).

## Estatuas y sitios grandes

`src/statues.js` dibuja las estatuas y monumentos con figura propia (por su identificador de OpenStreetMap,
porque hay nombres repetidos) y `src/places.js` la plaza de toros con el anfiteatro, el ascensor panorámico,
ARQUA y El Batel. Las formas salen de fotos públicas miradas como referencia; medidas, alturas, partes
traseras y buena parte de las ruinas son aproximadas o inventadas.

## Comparar rendimiento y calidad de imagen

Con Chrome y Playwright para Python instalados, desde la raíz del proyecto se puede guardar una referencia antes de modificar el motor y repetirla después.

```powershell
python scripts/flight-benchmark.py --suite --max --frames 120 --images raw/antes --out raw/antes.json
python scripts/flight-benchmark.py --suite --max --frames 120 --images raw/despues --out raw/despues.json --compare raw/antes.json
```

La prueba recorre Calle Mayor, Plaza de España, el puerto y Cala Cortina. También prueba vuelo a 300 km/h, noche, lluvia y una ruta automática. Compara el primer fotograma medido de cada escenario y perfil. Si cambia, guarda los resultados de ese perfil y avisa para revisar la imagen. Conviene mantener el mismo equipo, versión de Chrome y carga de trabajo.

El JSON incluye tiempo hasta el arranque en milisegundos, tiempos por fotograma, FPS sin límite de refresco, FPS del 1 % más lento, llamadas de dibujo, triángulos, geometrías, texturas y una estimación del heap de JavaScript cuando el navegador la ofrece. Los contadores de recursos no miden bytes de memoria gráfica. El perfil móvil emula pantalla y controles táctiles y usa la GPU del ordenador. La opción `--live` mide además una partida con el refresco del navegador. La ejecución se realiza sin sonido.

### Mediciones de referencia

Comparación local entre `502bd17` y `c1c5b3e` con los comandos anteriores, en Chrome con una GeForce RTX 5070. Una pasada por versión, con ocho escenarios y 960 fotogramas medidos por perfil.

| Perfil | FPS antes | FPS después | 1 % más lento antes | 1 % más lento después |
| --- | ---: | ---: | ---: | ---: |
| Media | 246,0 | 256,9 | 32,1 | 46,9 |
| Máxima | 107,7 | 114,1 | 20,8 | 21,0 |
| Baja con pantalla móvil emulada | 311,7 | 336,5 | 22,6 | 31,5 |

Estas medias incluyen variaciones entre escenarios. Por ejemplo, en calidad máxima la plaza de España pasó de 106 a 132 FPS y Cala Cortina de 307 a 275. Al revisar las 24 capturas, 21 coincidieron exactamente. Las tres restantes sumaron cinco píxeles RGB distintos.
