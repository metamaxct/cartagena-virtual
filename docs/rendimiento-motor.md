# Comparación del motor gráfico de Cartagena Virtual

Mediciones locales en Chrome sin ventana ni sonido, con el mismo mapa, semilla aleatoria fija y un contexto nuevo por ejecución. Se comparó la copia de trabajo previa a la optimización con el nuevo motor. El perfil táctil emula una pantalla de 390 × 780 en el mismo ordenador. El perfil de escritorio usa 1200 × 720. La red local y la emulación limitan la extrapolación a teléfonos y a GitHub Pages.

| Medida | Escritorio anterior | Escritorio actual | Táctil anterior | Táctil actual |
| --- | ---: | ---: | ---: | ---: |
| Arranque hasta la primera escena, prueba visual | 13,00 s | 7,94 s | 12,75 s | 7,24 s |
| Arranque en la segunda ejecución, prueba de vuelo | 13,90 s | 6,89 s | 12,92 s | 7,18 s |
| Triángulos del primer fotograma | 1.888.537 | 1.431.122 | 958.224 | 626.202 |
| Media de triángulos por fotograma en vuelo | 2.495.713 | 2.211.570 | 1.449.459 | 1.149.081 |
| Mediana de renderizado en vuelo | 2,5 ms | 2,6 ms | 2,1 ms | 2,0 ms |
| Percentil 90 en vuelo | 3,2 ms | 3,3 ms | 2,4 ms | 2,3 ms |

El vuelo recorre dos órbitas de 144 fotogramas tras 48 de calentamiento. Se mide el dibujo de la escena con una lectura de un píxel para sincronizar la GPU. La simulación permanece en pausa. Con tráfico activo y cámara fija, la mediana entre fotogramas fue de 5,5 a 5,6 ms en ambos motores. Las diferencias de tiempo son pequeñas y estas pruebas no demuestran un aumento sostenido de FPS.

Los búferes únicos de atributos e índices de las geometrías de la escena inicial pasan de 473.863.074 a 395.074.744 bytes. El cálculo excluye texturas, otros objetos de JavaScript y memoria adicional del controlador gráfico.

Se comprobaron vistas del puerto, giro de cámara, vista aérea, Capitanes Ripoll y lluvia nocturna en ambos perfiles. Las huellas de los píxeles coincidieron con la versión anterior. También coincidieron 439.088 consultas del mapa. Para comprobar los cambios de geometría, visibilidad y proximidad se puede ejecutar `node --test tests/engine.test.mjs`. La suite completa se ejecuta con `npm test`.

## Sectores y oclusión frente a e68a04a

F3 abre el panel durante la partida. En pantallas táctiles se puede añadir `?fps=1` al enlace del juego. El mínimo corresponde al fotograma más lento de la última ventana de muestreo. El tiempo de GPU se consulta de forma asíncrona cuando el navegador lo permite. La memoria se refiere al montón de JavaScript. El tiempo de sombras mide el envío de trabajo desde la CPU. El navegador puede omitir algunos datos, indicados con «n/d».

Los contadores abarcan las mallas procesadas por el sistema de sectores. Las tiendas, plantas y tejados de cada edificio se evalúan juntos. Las mallas opacas grandes conservan sus triángulos en el orden original. Un worker calcula los límites en segundo plano. Si falta WEBGL_multi_draw, se dibuja un intervalo conservador que puede incluir bloques intermedios ocultos. Al actualizar Three.js, conservar el soporte de cityRanges en renderBufferDirect para aprovechar el multidibujo.

### Medición local

| Prueba | Antes | Después |
|---|---:|---:|
| Conducción en escritorio, FPS | 180,0 | 180,0 |
| Conducción en móvil emulado, FPS | 180,0 | 180,0 |
| Vuelo de escritorio, fotogramas procesados/s | 330,2 | 327,4 |
| Vuelo táctil emulado, fotogramas procesados/s | 459,3 | 486,7 |
| Triángulos por fotograma de vuelo, escritorio | 1.553.971 | 1.376.769 |
| Triángulos por fotograma de vuelo, táctil | 632.511 | 509.628 |

Una ejecución pareada en Chrome sin ventana. El perfil de escritorio usa 1200 × 720 y calidad media. El perfil táctil usa 390 × 780 y calidad baja en el mismo ordenador. El vuelo incluye 13 tramos de 120 fotogramas y lee un píxel por fotograma para sincronizar la GPU. La cifra de vuelo mide capacidad de proceso sin esperar al refresco de pantalla. Varía entre ejecuciones. La conducción mide 240 intervalos reales de requestAnimationFrame después de 80 de calentamiento. Ambas versiones alcanzaron el límite de refresco. Queda por medir el rendimiento sostenido en teléfonos físicos.

### Repetir la prueba

Con Chrome y Playwright para Python instalados, ejecutar desde la raíz del proyecto

```sh
python scripts/flight-benchmark.py --frames 120 --photos --live --out vuelo.json
```

Para comparar con otra versión se puede añadir `--root` con un directorio que contenga su index.html, src y vendor, manteniendo los datos del mapa comunes. El argumento `--images capturas` guarda los PNG. La prueba separa las semillas de los identificadores de Three.js y de la simulación para reproducir los mismos vehículos y peatones. Las 26 capturas coincidieron con la revisión de referencia. También se compara el búfer RGBA con y sin recorte en cada parada.

## Cartagena Virtual 3.0 frente a bb2abe1

Chrome sin ventana, sin audio, con las mismas semillas. Escritorio de 1200 × 720 en calidad media y perfil táctil de 390 × 780 en calidad baja, ambos en el mismo ordenador. El perfil táctil no mide un teléfono físico.

| Medida | Escritorio antes | Escritorio 3.0 | Táctil antes | Táctil 3.0 |
|---|---:|---:|---:|---:|
| Conducción, FPS en 1800 intervalos | 180,0 | 180,0 | 180,0 | 180,0 |
| Conducción, percentil 95 en ms | 5,6 | 5,6 | 5,6 | 5,6 |
| Vuelo sin esperar al refresco, fotogramas procesados/s | 258,8 | 266,8 | 336,1 | 345,3 |

Las 26 huellas de imagen coincidieron. Se midieron 13 tramos de 120 fotogramas por perfil. La prueba corta de conducción de 240 intervalos dio 177,1 FPS en escritorio y 180,0 en el perfil táctil en la versión nueva. Para reducir la variación se repitió la conducción con ambos perfiles y versiones en contextos nuevos y 1800 intervalos. Estas cifras no demuestran una ganancia sostenida en otros dispositivos.

Se puede repetir el recorrido con `python scripts/flight-benchmark.py --frames 120 --photos --live --live-frames 1800 --out vuelo.json`. El parámetro `--root` permite cambiar de revisión y `--compare` comprueba las huellas de la referencia.

Se conserva el radio de visibilidad y la prioridad de las fachadas. Durante el desplazamiento se busca la siguiente manzana sin ordenar la cola completa. La caché del minimapa admite 24 losetas en táctil y 40 en escritorio, frente a las 64 anteriores. Las fotos de archivo se solicitan al abrir cada vista y se retiran al cerrar. Las locuciones decodificadas mayores de 12 MiB no se retienen en la caché de la guía. No se han recomprimido imágenes ni reducido texturas. El orden de hasta diez paradas se calcula en un trabajador temporal que se cierra al terminar.
