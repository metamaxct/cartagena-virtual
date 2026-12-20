# Auditoría técnica reproducible · revisión 4

Esta revisión combina el barrido geométrico del repositorio y pruebas Node sobre calles, tráfico, agua y streaming visual. La primera parte se ejecuta sin navegador. La revisión de capturas y las pruebas de navegador se describen al final.

## Comandos y resultado

`node scripts/audit-geometry.mjs` terminó correctamente. Reconstruyó los datos de mapa y elevación disponibles en el checkout.

- **Edificios:** 6.395 huellas evaluadas, excluyendo ruinas ausentes, cuevas y chimeneas. Muestreo de perímetros y patios con pasos de hasta 0,37 m. La envolvente actual no produjo huecos ni terreno por encima de cubiertas con umbral de 5 cm. La envolvente anterior habría tenido 76 huecos (máximo 2,88 m, `w277254093`) y 4 invasiones de cubierta (máximo 1,50 m, `w167167378`).
- **Árboles y calzadas:** 12.160 árboles colocados; no se detectaron conflictos en calzada ni en objetos de árbol del editor. El número 1.238 de `surveyed` es el conjunto base de árboles suministrados a la colocación, no el total final.
- **Rumbos:** 16 orientaciones guardadas coinciden con el giro calculado. Tres corresponden a modelos GLB (`zulo`, `marinero`, `conde`). La coincidencia numérica no comprueba que la cara visible del modelo apunte al frente correcto en el mundo real.

Pruebas selectivas ejecutadas:

```text
node --test tests/geometry-audit.test.mjs tests/streets.test.mjs tests/traffic.test.mjs tests/sea.test.mjs tests/sea-view.test.mjs tests/world.test.mjs tests/waterfront.test.mjs tests/coast-and-rondas.test.mjs tests/visual.test.mjs
```

Resultado: **51 pruebas aprobadas, 0 fallidas**.

- **Calles y circulación:** el grafo conecta cruces y túneles y excluye sendas; 6.350/6.350 tramos de la prueba de mundo admiten el coche. Simulaciones de tráfico en puerto, ensanche y norte verifican carriles, altura, reciclaje, separación, semáforos y respuesta ante jugador/peatones. Una prueba informa 24 vehículos por zona y cero salidas de perfil en sus recorridos muestreados.
- **Agua y costa:** las pruebas cubren límites de navegación, amortiguación del oleaje junto a tierra y dentro de dársenas, rampas de abrigo, cantiles, muelles, Escombreras, Cala Cortina y navegación de la lancha. El espejo evita renderizados cuando no hay agua.
- **LOD y recursos visuales:** `tests/visual.test.mjs` comprueba la cadencia espacial de actualización, rango de lluvia activa, gestión de sombras por calidad/hora, distancia de visión de calidad máxima y liberación/reconstrucción de recursos de fachadas por teselas. Son pruebas de lógica y recursos, no capturas de la imagen renderizada.

## Zonas concretas para comprobación gráfica manual

1. **Batería General Fajardo Nº 1** (`[-596.2, 1707]`) y laderas costeras: revisar contacto de la malla propia con plataforma y terreno; las huellas analizadas no garantizan la unión visual de mallas independientes.
2. **Cala Cortina**, acceso sur y límites de costa: mirar continuidad de carretera, talud, playa, mar y colisión en ambos extremos.
3. **Puerto y dársenas**, incluidos cantiles, rampas, pantalanes y embarcaciones: revisar línea de agua, reflejos y posibles z-fighting al nivel del muelle.
4. **Escombreras**: revisar las rampas y el abrigo de la dársena desde agua y carretera.
5. **Casco histórico**: Mayor, Puertas de Murcia, Carmen, Honda, Campos y Jara; comprobar unión de calzada/acera, fachadas y cambios de tesela al desplazarse.
6. **Alameda de San Antón, Plaza de España y Reina Victoria Eugenia**: verificar pavimento, medianas, árboles, fachadas y circulación en la vista a ras de calle.
7. **Calle Real y Paseo de Alfonso XII**, además del acceso de Escalinata Real: comprobar visualmente árboles junto a calzadas y continuidad de aceras.
8. **Rumbos de monumentos/modelos**: comprobar el frente visual de Zulo, Marinero y Conde, además de las 13 orientaciones no GLB, contra referencias fotográficas.
9. **LOD en movimiento y en móvil**: acercarse y alejarse de fachadas en el casco y ensanche, girar cámara junto a límites de distrito y repetir con calidad automática/alta/máxima; observar saltos, huecos, retrasos y liberación de recursos.
10. **Agua con cámara baja** en dársena, costa abierta y junto a cantil: revisar reflejos, oleaje y horizonte durante giro, descenso y navegación.

## Alcance y límites

La auditoría geométrica muestrea contornos, no interiores completos de edificios, y descarta ciertas geometrías deliberadamente. No evalúa fachadas de modelos propios, colisiones visuales de copas, unión de texturas, calidad artística ni proporciones históricas. Las pruebas de tráfico y agua son escenarios deterministas sintéticos; no cubren todos los trayectos, condiciones climáticas, dispositivos, navegadores ni estados de guardado. La prueba visual verifica reglas internas de LOD y recursos, pero no ejecuta WebGL real. Se necesita la pasada gráfica manual para confirmar la presentación final.

Este informe conserva los resultados actuales del script; el informe anterior `docs/auditoria-geometria.md` refleja otra versión de los datos (6.113 edificios y 12.166 árboles colocados), por lo que sus cifras no deben mezclarse con esta ejecución.


## Verificación con navegador

Se usó Chrome local sin sonido. Se revisó el menú a 1366 × 768 y 390 × 844, el acceso a Doña Sol, la apertura de una visita romana, la entrada del vuelo automático, la primera etapa de Escipión, el álbum y la lectura de un QR generado. Se verificó la descarga de la ruta púnica y la respuesta parcial de su audio. En la página de GPS se simuló una posición junto al Teatro Romano con precisión de 7 m, se consiguió el sello y se recuperaron foto y audio sin conexión. Falta la comprobación física en calle, con mando y móvil real.

El banco de pruebas de renderizado se ejecutó con `python scripts/flight-benchmark.py --out raw/flight4.json --frames 36 --suite --images raw/fotos4`. Las medias de la prueba fueron 186 FPS en el perfil de escritorio y 233 FPS en el perfil móvil simulado en el mismo ordenador. El 1 % más lento registró 18,4 y 24,6 FPS respectivamente. Son muestras breves de renderizado, con lectura del búfer. No determinan los FPS de juego sostenidos ni permiten atribuir una mejora porcentual sin otra medición de referencia.

Se inspeccionaron 16 capturas de ocho situaciones. En Calle Mayor el encuadre fijo de prueba queda muy cerca de una fachada. En vertical la vista nocturna recorta el nombre del monumento en el borde y una palmera interfiere en el encuadre turístico. Son puntos de revisión de cámara. Las imágenes estáticas no permiten descartar aparición súbita de geometría, parpadeos o colisiones en recorridos completos. El ajuste de memoria de fachadas cuenta búferes de geometría, con objetivos de 24 y 64 MiB sin expulsar teselas visibles. No limita la memoria total de la aplicación.
