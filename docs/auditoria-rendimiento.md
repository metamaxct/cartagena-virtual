# Auditoría de rendimiento

Alcance: `src/visual.js`, `src/models.js`, `src/guide.js`, `src/visits.js` y sus pruebas asociadas.

## Cambios realizados

- `visual.js`: la lluvia solo actualiza los vértices incluidos en `geometry.drawRange`. En calidad baja, el draw range actual de 500 vértices actualiza 250 gotas, en lugar de las 900 reservadas. La geometría sigue siendo dinámica y las gotas visibles conservan su caída y reinicio.
- `guide.js`: el seguimiento de la posición reutiliza un objeto de anclaje en vez de crear un array y otro array con `.map()` cada fotograma. El texto de la narración se corta y une únicamente al cambiar de tramo de subtítulo o de silencio.

## Recursos y rutas revisados

- Las fachadas liberan geometrías y recursos propios al desalojar teselas, y conservan materiales y texturas todavía usados por otras teselas. `tests/visual.test.mjs` comprueba la liberación y reconstrucción.
- Los modelos se cargan de uno en uno y solo cuando están cerca y dentro del encuadre. Un fallo deja visible el monumento original y permite continuar con el siguiente modelo. `tests/models.test.mjs` cubre ambos casos.
- La caché de narraciones limita sus promesas de audio a una entrada en equipos modestos y tres en los demás; las preferencias de idioma y el álbum toleran almacenamiento bloqueado.
- Las salas interiores liberan geometrías y materiales al cerrarse. No encontré un fallo reproducible de navegación o interfaz en `visits.js`; la prueba de rutas valida sus paradas narradas y la colección.

## Verificación

- Pruebas silenciosas: `node --test --test-reporter=dot tests/visual.test.mjs tests/models.test.mjs tests/visits.test.mjs` — 12 pruebas aprobadas.
- Microbenchmark local del paso de lluvia, 10.000 llamadas en calidad baja: recorrido completo anterior, 8,22 ms; actualización limitada al draw range, 7,18 ms (1,14× en esta ejecución). Es una medición de microbenchmark, no una comparación de FPS en navegador.
