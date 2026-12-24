# Diorama de la batería de Castillitos

[diorama.html#castillitos](../diorama.html#castillitos) es una maqueta en corte de la batería de Castillitos, en Cabo Tiñoso, durante un ejercicio de tiro de junio de 1977. Se abre desde **Cartagena en miniatura → Siglo XX**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Quitar el carapacho** deja ver la culata, la teja de carga y a los sirvientes.
- **Vistas**: la batería, la fachada, la boca del túnel, los túneles, las máquinas, el pañol, las pólvoras, la sala de carga, el pozo, el viaje del proyectil (la cámara lo sigue), el cañón, dentro del carapacho, la boca, el puesto de observación y el acantilado.
- **Sonido** (o **M**) activa motores, grúa, vagonetas, pieza, disparo con eco, voces, mar, gaviotas y viento. Empieza apagado.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Cañón | Vickers 381 mm/45, modelo 1926, Sheffield; tubo de 17,671 m y 86.332 kg sin cierre | [AFORCA](https://aforca.org/catalogo-de-fortificaciones/baterias/vickers-de-381/), [NavWeaps](https://navweaps.com/Weapons/WNSpain_15-45_mkB.php) |
| Munición | Proyectil de 885 kg, carga de 196 kg en saquetes, unos 35 km, unos dos disparos por minuto | NavWeaps |
| Túneles | Entrada con quiebro, máquinas, pasillo, proyectiles y pólvora en lados opuestos, carga, cargador giratorio; 11 m hasta la explanada | [AFORCA](https://aforca.org/catalogo-de-fortificaciones/baterias/castillitos/) |
| Traslado | Muelle en La Azohía y carretera de 9 km | [Turismo de Cartagena](https://turismo.cartagena.es/detalle_arquitectura_defensiva.asp?id=17) |
| Raíles | Tramos de vía que se quitaban por detrás y se ponían por delante | [Castillos de España](https://www.castillosdeespaña.es/es/content/castillitos-bateria-de) |
| Interior | Motor de 125 CV con bombas y otro de 25 CV; corrales, carriles y estanterías | [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Interior_of_the_Bater%C3%ADa_de_Castillitos), solo para mirar |
| Último fuego real | 1977; dos fuentes dan el 1 de junio | Turismo de Cartagena, [Portal de Cartagena](https://portaldecartagena.blogspot.com/2008/05/batera-de-castillitos.html) |

## Qué es interpretación o invención

El disparo de 1937 se cuenta de dos maneras (a un submarino o al crucero Canarias); la ficha y el recorrido dan las dos. Las medidas de las salas son aproximadas. La fachada está acortada y pegada al cañón, su escudo va en blanco y los artilleros no llevan insignias. El peñasco, el camión y el mobiliario son inventados.

## Cómo está hecho

- La gente sale de `castillitos.bin.gz` (`node scripts/escultura/hacer.mjs castillitos`).
- `castillitos-datos.js` tiene medidas, monte, vistas y `ciclo(t)`, que manda sobre todo lo que se mueve: 90 segundos del pañol al disparo. `-obra.js`, construcción; `-escena.js`, movimiento y gente; `-sonido.js` y `-ficha.js`, lo demás.
- Una vista con `ancla` puede seguir también en altura: `ancla()` devuelve `[x, z, y]`.
- Pruebas: `node --test tests/diorama-castillitos.test.mjs`.
