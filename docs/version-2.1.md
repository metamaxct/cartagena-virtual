# Cartagena Virtual 2.1 · Registro de integración

Esta versión parte de la 2.0 (aacaa66).

## Integrado

- src/traffic.js y src/transit*.js implementan cuatro líneas y densidad horaria. Fuentes en [transit.md](transit.md).
- src/streetlife.js amplía la población de bancos, mesas y cruces señalizados.
- src/ambient.js y src/harbour-life.js amplían el ambiente marítimo y las aves del puerto.
- src/heritage-light.js reutiliza dos focos en pantallas táctiles y tres en escritorio en función de la cercanía y el ciclo de luz.
- src/visits.js conecta las cuatro rutas libres, el álbum local, las comparativas y tres salas interpretativas. src/interiors.js se importa al entrar y libera recursos al salir.
- src/guide-text.js añade la estación, El Zulo y los dos faros. Los doce audios nuevos se generaron con las mismas voces Piper. Las fotos y los créditos se encuentran en el apartado Antes y ahora.
- src/city.js agrupa los edificios genéricos en sectores de 240 m y construye primero los más próximos. El relieve, las calles, los monumentos fijos y las colisiones siguen disponibles desde el inicio. La geometría se libera por distancia con un margen para evitar reconstruir continuamente. El JSON geográfico base todavía se descarga entero.

## Verificación

En Chrome sin sonido se recorrieron los menús de las cuatro rutas, las tres salas, la colección y el archivo. Se comprobó el avance de parada y el cambio al dron. Con el mapa local y un radio de 800 m, los atributos de geometría de los edificios base sin instancias ocuparon 5.271 KiB en el centro, 1.010 y 1.605 KiB en dos ubicaciones periféricas, y 5.271 KiB al volver. Al forzar la construcción de los 367 sectores sumaron 32.378 KiB. La medición excluye índices, texturas, balcones instanciados y el resto de la escena. El margen de descarga puede conservar algunos sectores adicionales según el recorrido.

Ejecutar `npm test` y comprobar con el navegador en silencio que se puede salir de una sala, continuar una ruta, cambiar de vehículo y volver al centro sin acumular geometrías. Las pruebas locales de navegador de esta sesión son raw/research/check21.py y raw/research/memory21.py. No forman parte de la distribución pública.
