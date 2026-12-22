# Diorama del Palacio Consistorial

[diorama.html#palacio](../diorama.html#palacio) es una maqueta animada del Ayuntamiento de Cartagena un anochecer hacia 1908. Se abre desde **Cuatro Cartagenas → Portuaria → Diorama animado: Palacio Consistorial, 1908**. El manejo es el del [Teatro](diorama-teatro.md#manejo).

- **Vistas**: conjunto, plaza, pórtico, reloj, cúpulas, escalera, galería, despacho, paseo y muelle.
- **Quitar tejados** levanta cúpulas y tejados y deja ver el desván y el hueco de la escalera. De cerca, la cámara entra en el vestíbulo, la galería y el despacho.
- **Sonido** (o **M**) activa las campanas, el gentío, los cascos, el motor, el mar, las gaviotas, la sirena de un vapor, el acordeón, la pluma del alcalde, los pasos de la escalera y la brisa. Empieza apagado.
- El reloj avanza un minuto por segundo desde las 18:40, y la campana da las horas que marca. El coche de caballos para ante la escalinata y el farolero recorre los faroles.

## Qué está documentado

| Elemento | Dato | Fuente |
| --- | --- | --- |
| Autor y fechas | Tomás Rico Valarino; obras de 1900 a 1907 | [Región de Murcia Digital](https://www.regmurcia.com/servlet/s.Sl?sit=c,522,m,168&r=CeAP-616-PORTADA_CENTRO_AMPLIADO) e [Hispanopedia](https://es.hispanopedia.com/wiki/Palacio_consistorial_de_Cartagena) |
| Planta | Triángulo con un cuerpo central de 20 m en la plaza | [OpenStreetMap](https://www.openstreetmap.org/way/48609517), regularizado menos de 0,3 m |
| Fachadas | Mármol blanco sobre granito gris; cuatro cúpulas de zinc | Fuentes citadas y [fotografías de Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Exterior_of_the_Palacio_consistorial_de_Cartagena) |
| Reloj | Instalado en octubre de 1907; campana de horas de 1605, de 927 kg | [Ayuntamiento de Cartagena](https://www.cartagena.es/detalle_noticias.asp?id=63401) |
| Interior | Escalera imperial de mármol, columnillas de fundición, dos grandes lámparas y vidriera con el escudo | [Fotografías del interior](https://commons.wikimedia.org/wiki/Category:Interior_of_the_Palacio_consistorial_de_Cartagena) |

Las fotografías solo se han mirado; no se ha copiado ninguna imagen.

## Qué es interpretación

- Las alturas salen de una foto frontal a escala del cuerpo central. Son aproximadas.
- Las fachadas siguen el edificio actual, restaurado entre 1995 y 2006. El número de ventanas hacia el puerto es aproximado.
- Las medidas y el sitio de la caja de escalera son supuestos. No se conoce su relación con los tres ventanales de poniente.
- La entrada del vértice era la de la Alcaldía. Poner el despacho tras los ventanales de la torre es una propuesta.
- Las dos cúpulas gemelas están movidas menos de 3 m para que asienten sobre las esquinas.
- La trasera del frontis, la azotea, las chimeneas, el desván, las puertas y buena parte de los adornos son propuestas. El escudo es una versión libre.
- El muelle está mucho más cerca que en la realidad. El pavimento y las farolas siguen los actuales.
- El tono de las campanas y el toque de los cuartos son supuestos.
- Son inventados las personas, los carruajes, los barcos, el quiosco, las palmeras, los muebles, los cuadros y el vals del acordeón.

## Cómo está hecho

`node scripts/escultura/hacer.mjs palacio-adornos` y `node scripts/escultura/hacer.mjs palacio-figuras` tallan los adornos y las figuras en `assets/dioramas`. `palacio.js` monta las partes (`palacio-envolvente`, `-plaza-fachada`, `-costados`, `-cupulas`, `-escalera`, `-despacho`, `-plaza` y `-gente`) con las medidas comunes de `palacio-datos.js`. Los recorridos están en `palacio-paseos.js`, y una prueba comprueba que nadie atraviese agua, muros, calzada ni mobiliario.
