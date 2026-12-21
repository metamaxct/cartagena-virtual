# Cuatro Cartagenas · Sectores de estudio

Abre el visor con `cuatro-cartagenas.cmd`. En cada época, el botón junto a **Costa histórica** permite alternar dos vistas. La vista de conjunto vuelve a centrar el sector activo. Las maquetas se cargan al entrar en el visor. No se descargan con el mapa moderno.

## Qart Hadasht · Corte y restitución del istmo

El paño mide 30 m. Se ven la cara interior y las cámaras en corte. **Muralla completa** cierra las cámaras de este tramo y muestra una posible subida al camino de ronda. El eje está aproximado mediante el edificio del centro de interpretación. La cara exterior se orienta hacia el acceso oriental.

La [ficha de Cartagena Puerto de Culturas](https://puertodeculturas.cartagena.es/ficha_muralla_punica.asp) describe dos niveles de casamatas y ronda superior. [Región de Murcia](https://www.regmurcia.com/servlet/s.Sl?r=ReP-24242-DETALLE_REPORTAJESPADRE&sit=c%2C75%2Cc%2C522%2Cm%2C1075) recoge longitudes de sillares entre 1,20 y 1,30 m y hasta cinco hiladas visibles. El modelo simplifica el aparejo con piezas de 1,25 m alternadas y una banda de cinco hiladas. El color de esa banda señala la referencia de altura conservada máxima. La posición de cada hueco, la separación regular entre cámaras, la escalera y la coronación son interpretativas. No se fija una puerta monumental sin documentación suficiente.

## Carthago Nova · Del teatro a las termas

**Termas** muestra una sección abierta junto a la plaza de los Tres Reyes. El edificio y el teatro comparten el terreno y pueden localizarse desplazando la cámara. En la planta, la línea azul del Molinete representa la cubierta actual, no una cimentación romana.

- El [cuaderno del Barrio del Foro Romano, pp. 37–39](https://puertodeculturas.cartagena.es/gestion/documentos/actividades/25492.pdf#page=38) incluye la planta regularizada de S. Pérez y describe el patio con columnas rojas, el orden doble al norte y las salas del baño. La interpretación distingue las piscinas, dos salas templadas, el sector caliente y la calefacción bajo el suelo. Se mantiene una porción del pavimento abierta para explicar el sistema.
- La [investigación de la ínsula I](https://dialnet.unirioja.es/descarga/articulo/6580052.pdf#page=60) propone una anchura de 33 m para la manzana. Para estimar las proporciones, se ha tomado como referencia esa distancia entre los lados correspondientes del esquema regularizado. El recorte de trabajo de la página 38, renderizada a 2940 píxeles de lado largo, empieza en (286, 1870). La anchura se estima en unos 620 píxeles. Con la cubierta contemporánea w1456103878 se aproxima la orientación de la manzana. No se ha registrado todavía con bases topográficas de excavación.
- Los alzados, tonos, altura de corte y extensión visible del hipocausto son recursos de interpretación. Falta distinguir las reformas posteriores al año 90.

## Qarṭāŷanna · De Gomera a la alcazaba

La [lámina TRC 1.2 de Martín Guillermo Martínez, página 96](https://museosregiondemurcia.carm.es/documents/443248/519499/Rey%20Lobo%20-%20El%20legado%20de%20Ibn%20Mardanis/8e98ef78-b3cb-8363-99be-54dc1e17e96e?t=1751612134313#page=96) propone una topografía del siglo XIII. El visor aproxima su recinto alto y dos inferiores. Se ha usado la escala gráfica de 250 m, estimada en 268 píxeles en el recorte de origen (1440, 450) de la página a 3750 píxeles de lado largo. El punto de anclaje (656, 452) se aproxima mediante la posición de la Concepción en el juego. La pendiente procede de la malla actual de 5 m.

**Alcazaba** permite ver la adaptación de los lienzos al cerro. Alturas, torres pequeñas y almenas son hipotéticas. La [torre del homenaje castellana](https://puertodeculturas.cartagena.es/ficha_castillo.asp) es posterior al corte elegido. El contorno azul corresponde al castillo actual. **Gomera** vuelve a la ladera del teatro, donde se puede activar **Muros excavados**. Las dos fuentes tienen escalas y grados de certeza distintos.

## Calle Mayor · 1899

**Aislar casa** permite estudiar la Casa Cervantes. **Ver calle** repone siete contornos vecinos y el tramo pavimentado. El recorte de unos 110 m sigue el eje del callejero actual y conserva los quiebros de los polígonos de OpenStreetMap incorporados al mapa. Algunos polígonos agrupan varios inmuebles. Los módulos de escaparates y balcones no identifican comercios históricos concretos.

Las referencias para interpretar la calle son la [vista de Manzanera de 1899](https://museoarqueologico.cartagena.es/gestion/documentos/81052.pdf#page=39) y el [itinerario municipal de arquitectura modernista](https://www.cartagena.es/gestion/documentos/23057.pdf#page=3). Los toldos, faroles, pavimento, carpinterías, carro y colores son ambientación. Las huellas proceden del mapa contemporáneo, pendientes de cotejo individual con el [plano de 1887 y los cambios posteriores](planos-1899.md).

## Control de calidad

Las pruebas de `tests/epocas-sectores.test.mjs` comprueban el recorte y la validez numérica de las geometrías e instancias. `scripts/check-cuatro-epocas.py` alterna los sectores, la bahía, la capa de muros, la comparación y los enlaces directos en Chrome de escritorio y con ventana móvil. Los datos se regeneran mediante `python scripts/epocas-base.py`. No se incluyen las láminas originales en la distribución.
