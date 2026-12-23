# Diorama del Gran Hotel

`diorama.html#hotel`. El Gran Hotel hacia 1916, el año en que se terminó, con la plazuela delante y las habitaciones a la vista por la parte de atrás.

## Qué consta y qué no

- **Consta:** el encargo de Celestino Martínez, el comienzo con Tomás Rico en 1907, el final con Víctor Beltrí en 1916, las seis plantas, la rotonda con cúpula de cinc, la piedra artificial y el ladrillo, la rejería y la estructura de hierro laminado ([Región de Murcia Digital](https://www.regmurcia.com/servlet/s.Sl?r=CeAP-186-PORTADA_CENTRO_AMPLIADO&sit=a%2C0%2Cc%2C371%2Cm%2C168), [Turismo de Cartagena](https://turismo.cartagena.es/itinerario_modernista.asp?idioma=2)). Alguna fuente retrasa el final a 1917.
- **Medido:** la planta, en OpenStreetMap: fachadas de unos 29,5 y 13,5 m y esquina redonda de unos 3,5 m de radio.
- **Leído en fotografías:** alturas, huecos, balcones, molduras, marquesina y cúpula. Ninguna cota viene de un plano y no se ha copiado ninguna imagen.
- **Imaginado:** todo el interior, los muros traseros, la azotea, el pavimento y las farolas de la plazuela, el quiosco, las flores, los vehículos, las personas y la música.

La casa vecina no se representa: su solar vacío es lo que permite ver el corte.

## El corte

Las habitaciones ocupan 5 m de fondo junto a la medianera. Sólo se dibujan cuando la cámara está de ese lado (`detras`). El botón «Tapar el interior» coloca la medianera. Una luz cálida sin sombras ilumina ese lado, que el sol no alcanza.

## Archivos

- `hotel-datos.js`: medidas, habitaciones, puestos, rutas y vistas. `enFachada` y `enCorte` pasan de cada pared a la maqueta.
- `hotel-obra.js`: fachadas, rotonda, cúpula, marquesina, traseras, habitaciones y plazuela.
- `hotel-escena.js`: portero, trío, cocina, servicio, ascensor, automóvil, coche de caballos, sábanas y veleta. Los dos coches se turnan delante de la puerta.
- `hotel-sonido.js`: once sonidos sintetizados; la pieza del trío es nueva. `hotel-ficha.js`: ficha.
- `scripts/escultura/hotel.mjs`: tallas nuevas (`h_*`). Se rehacen con `node scripts/escultura/hacer.mjs hotel`; al cambiar una pieza hay que borrar antes su copia en `.talla/`.
- `tests/diorama-hotel.test.mjs`: medidas, rutas, calzada, habitaciones, balcones, cámaras, encuadre, tallas, sonidos y ficha.
