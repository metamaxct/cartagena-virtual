# Del paseo de Alfonso XIII al puerto

La revisión abarca el rectángulo X de −1400 a 1650 y Z de −900 a 550. Incluye las vías con al menos un vértice dentro, también las transversales y los caminos peatonales. La comprobación geométrica usa el mapa base, las dos medianas y el plan de pavimentos, sin ediciones personales.

| Comprobación | Resultado |
| --- | ---: |
| Tramos de vías y caminos | 2992 |
| Nombres distintos | 414 |
| Vías asociadas a OpenStreetMap mediante un segmento orientado del mismo tipo | 1295 |
| Tramos evaluados por el generador de marcas | 785 |
| De esos tramos, con número de carriles explícito | 245 |
| Tramos de varios carriles con ancho útil por carril inferior a 2,50 m | 0 |
| Flechas sobre tramos marcados sin líneas de carril | 0 |
| Pasos de cebra de origen cartográfico | 337 |
| Líneas de parada o cesión de paso | 73 |
| Señales verticales de parada o cesión con espacio para el poste | 59 |

Los anchos de acera y los carriles sin datos explícitos son aproximados. La coincidencia del eje no certifica el estado actual de cada señal. Se omiten postes si no hay una posición lateral libre. Se revisaron nueve vistas del juego, entre ellas la salida de Plaza de España, Capitanes Ripoll, el casco histórico, el frente portuario y la explanada de la estación.

## Actualización

La fuente es [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright), ODbL 1.0. El extracto incluye la fecha y los identificadores de vía. Para actualizarlo, exportar dos consultas Overpass JSON con el mismo ámbito y fecha. La primera debe recoger los nodos de cruce, semáforo, parada y cesión con etiquetas. La segunda debe recoger las vías highway con sus nodos y geometría. El ámbito geográfico es (37.5948,-1.001,37.6083,-0.966).

```sh
node scripts/centro-vial.mjs controls.json highways.json
node --test tests/centro-vial.test.mjs tests/markings.test.mjs
```

Revisar los avisos de discrepancia antes de distribuir el nuevo extracto. La simulación utiliza la copia local y no necesita conectarse a Overpass durante la partida.
