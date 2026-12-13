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
