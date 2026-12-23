# Diorama de la Calle Mayor

`diorama.html#mayor`. Un tramo de 66 m de la Calle Mayor hacia 1916, el año en que se terminó la Casa Llagostera.

## Qué consta y qué no

- **Consta:** la [Casa Cervantes](https://itrem.carm.es/en/monument/casa-cervantes-7896/) (Víctor Beltrí, 1897-1900), el [Casino](https://es.wikipedia.org/wiki/Casino_de_Cartagena) (palacio del siglo XVIII con fachada proyectada por Francisco de Paula Oliver en 1896) y la [Casa Llagostera](https://itrem.carm.es/en/monument/casa-llagostera-7897/) (Beltrí, 1913-1916, con azulejos de Gaspar Polo).
- **Medido:** el ancho de las tres fachadas y el de la calle, en las plantas de OpenStreetMap que ya usa el juego.
- **Leído en fotografías:** alturas, huecos, balcones, molduras, toldos y pavimento. Ninguna cota viene de un plano y no se ha copiado ninguna imagen.
- **Resumido:** unos 40 m de casas entre el Casino y la Casa Llagostera, reducidos a una sola casa sin nombre.
- **Imaginado:** la acera de enfrente, sus cinco comercios, los escaparates, las personas y la música.

No hay tranvía ni rótulos de negocios: no se ha comprobado que el tranvía pasara por este tramo, y los comercios son inventados.

## La acera de enfrente

Las tiendas se ven cortadas a 0,95 m para no tapar las fachadas. Las casas que tienen encima son una capa aparte: aparecen al bajar la cámara a la calle (`enLaCalle`) o con el botón «Poner las casas de enfrente».

## Archivos

- `mayor-datos.js`: medidas, comercios, muebles, puestos, rutas y vistas.
- `mayor-obra.js`: fachadas, azulejos dibujados sobre lienzo, tiendas y casas de enfrente. Usa los talleres del Palacio (`palacio-kit.js`, `modernismo.js`) y `fachada()` de `puertas-obra.js`.
- `mayor-escena.js`: gente, oficios, organillo, carretón y aro. `manos.js` lleva la mano de una figura a un punto, como la manivela.
- `mayor-sonido.js`: doce sonidos sintetizados; el vals y la tonada son piezas nuevas. `mayor-ficha.js`: ficha.
- `scripts/escultura/mayor.mjs`: tallas nuevas (`y_*`). Se rehacen con `node scripts/escultura/hacer.mjs mayor`; al cambiar una pieza hay que borrar antes su copia en `.talla/`.
- `tests/diorama-mayor.test.mjs`: medidas, rutas, puestos, balcones, cámaras, encuadre, tallas, sonidos y ficha.
