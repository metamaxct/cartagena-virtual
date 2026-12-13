# Auditoría vial y de tráfico

## Alcance y datos

Revisión de la red cargada en `data/cartagena.json`, las marcas de OSM de `data/marks.json`, el grafo de navegación, el tráfico y las líneas de autobús. No se editaron los JSON de datos. Las cifras de abajo describen la copia local del mapa, no una descarga en vivo.

En esta copia hay 7.614 vías. El grafo de coches incluye 4.533 tramos en 3.419 nudos; forma 16 componentes, con 4.499 tramos en el mayor y 34 repartidos entre los otros 15. El recuento se comprobó recorriendo las adyacencias del grafo y agrupando todos los nudos alcanzables desde cada componente. El grafo de navegación conserva 15.244 tramos de los 16.692 que prepara antes de descartar la red no conectada de ida y vuelta desde la salida. Los componentes pequeños corresponden a áreas periféricas y segmentos aislados del recorte; la prueba confirma itinerarios entre centro, Cartagonova, Faro de Navidad, Cala Cortina, Escudo y Museo Naval.

Las marcas OSM contienen 983 vías compatibles; 978 se emparejan con calles del juego (99,5 %). Hay 16 vías con reparto direccional de carriles (`lanesForward` y `lanesBackward`). La prueba del tráfico recorre sus tramos en ambos sentidos y comprueba que los coches usan el lado derecho de su sentido. La prueba de marcas también comprueba que se conserva la cantidad de carriles etiquetada.

## Mapa completo

Al repetir el recuento en el mundo preparado por `auditWorld()`, incluida la ampliación costera y las ediciones locales, hay 7.710 vías. El grafo del tráfico incluye 4.651 tramos y 3.500 nodos. La componente principal agrupa 4.618 tramos. Los otros 33 forman 14 grupos. El recuento mide conectividad sin considerar el sentido y no implica que falten 33 enlaces físicos. El tráfico automático excluye ciertos accesos y vías estrechas. No se han añadido conexiones por proximidad.

## Cruces, sentidos y carriles

- La navegación respeta los sentidos únicos, enlaza extremos cercanos y corta cruces a nivel que no comparten vértice. No une túneles, puentes ni calzadas superpuestas; hay pruebas específicas para Gisbert/Fleming y el viaducto de Juan Muñoz Delgado.
- El tráfico se conecta por vértices compartidos y bloquea la salida contraria en vías de sentido único. La simulación de 45 minutos registra 1.230 posiciones de coches: 0 contramano, 0 por el lado contrario, 0 fuera del carril y 0 sobre una raya. Las simulaciones de un minuto en puerto, Ensanche y norte mantienen los coches sobre la calzada y su perfil vertical.
- La pintura suma 79.799 triángulos en 96 celdas, 255 señales, 402 pasos peatonales de OSM y 98 pasos heurísticos. En la comprobación geométrica, 8 de 161.909 vértices quedan fuera del ancho por curvas cerradas, con un máximo de 0,27 m; las alturas se desvían en 12 de 239.166 muestras comprobadas.
- Las vías de doble sentido con ancho para dos carriles tienen línea central (176/176); las flechas de sentido único apuntan según el orden de sus puntos (22/22). Los carriles observados y los de la IA comparten `laneLayout`/`travelLanes`.

## Autobuses

El proyecto contiene recorridos para L1, L8, L9 y L12, con ramales y ventanas horarias descritos en [transit.md](transit.md). Las pruebas automatizadas verifican la ventana diaria y que las circulares L8/L9 encuentran calzada compatible en el túnel de Gisbert. Esta comprobación no valida todos los puntos de todas las variantes contra una fuente actual del operador; tampoco reproduce horarios de salida, desvíos, servicios de fin de semana ni el ramal de El Portús.

## Pendientes de contraste

- Verificar las 15 componentes periféricas del grafo de coches con el mapa completo y decidir si son calles deliberadamente aisladas o extremos cortados por el límite de datos.
- Contrastar cada itinerario y parada de L1/L8/L9/L12 con el operador. Los datos locales representan relaciones OSM y recorridos base, no el horario de una fecha concreta.
- Repetir el conteo con una actualización de OSM antes de atribuir los resultados a la red vial actual. No se detectó en estas pruebas un defecto reproducible que justificara cambiar la geometría vial del usuario.

## Reproducción

Desde la raíz del proyecto:

```powershell
node --test tests/traffic.test.mjs tests/navigation.test.mjs tests/markings.test.mjs tests/transit.test.mjs
```

El conjunto completo se puede ejecutar con `npm test`. Las pruebas crean el mundo desde los JSON locales, usan semillas fijas para el tráfico y no requieren navegador ni conexión de red.
