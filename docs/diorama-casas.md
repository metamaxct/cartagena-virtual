# Diorama de las casas con patio

`diorama.html#casas`. Cuatro casas y una calle sobre el teatro romano enterrado, hacia el año 1200.

## Qué consta y qué no

- **Consta en Cartagena:** dos manzanas de casas con patio separadas por una calle, encima del teatro ([X Jornadas, p. 23](https://patrimoniocultural.carm.es/documents/1806272/1815005/jornadas99.pdf/e9ef41d4-f86f-4ba0-a106-19c63ac8d059#page=23)).
- **Paralelos:** Siyasa (Cieza), Mértola y Saltés, según [A. Orihuela, Artigrama 22 (2007)](https://papiro.unizar.es/ojs/index.php/artigrama/article/download/7902/6603/28100). De ahí salen el salón al norte con puerta doble, las alcobas en alto, la cocina con hogar sin chimenea, el tinajero, la cuadra con puerta propia, la letrina junto a la entrada, los terrados planos y las tejas sobre los servicios.
- **Hipótesis:** las cuatro plantas, las alturas, la pendiente de la calle, la galería y el cuarto alto, y la posición de la gradería en el corte.
- **Imaginado:** quién vive en cada casa, sus oficios, muebles, colores, animales y sonidos.

No hay mezquita, baños ni mercado: el plan de las cuatro Cartagenas pide no situarlos por analogía.

## Las casas

| Clave | Casa | Superficie | Qué enseña |
|---|---|---:|---|
| `grande` | del pórtico | 179 m² | salón, pórtico, alberquilla, cocina, cuadra, letrina, cuarto alto |
| `telar` | del telar | 133 m² | taller textil, tinte, naranjo, pozo |
| `pozo` | del pozo | 100 m² | pozo, parra, taller de esparto |
| `obra` | en obras | 124 m² | tapial, barro amasado, techo de vigas y cañizo |

Cada casa es una capa: el techo, la planta alta y la parte alta de los muros marcados con `corte` se levantan al acercarse o con el botón «Quitar los tejados».

## Archivos

- `casas-datos.js`: medidas, muros con sus huecos, puestos, rutas y vistas.
- `casas-obra.js`: arquitectura y ajuar. Los muebles comunes salen de `ajuar()`, en `alcazaba-escena.js`.
- `casas.js`: gente, oficios, animales y humo. `casas-sonido.js`: catorce sonidos sintetizados; los gestos usan sus mismos tiempos. `casas-ficha.js`: ficha.
- `scripts/escultura/casas.mjs`: tallas nuevas (`d_*`). Se rehacen con `node scripts/escultura/hacer.mjs casas`; al cambiar una pieza hay que borrar antes su copia en `.talla/`.
- `tests/diorama-casas.test.mjs`: superficies, zaguanes en recodo, rutas, puestos, cámaras, encuadre, tallas, sonidos y ficha.
