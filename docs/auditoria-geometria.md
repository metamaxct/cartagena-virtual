# Auditoría de geometría de Cartagena Virtual

`node scripts/audit-geometry.mjs` prepara el mapa, el relieve costero y las ediciones guardadas con los datos del repositorio. Con `--all` enumera todas las huellas candidatas. Las coordenadas de la salida están en metros en el plano local `[x, z]`.

## Edificios

Se muestreó el terreno a intervalos de hasta 0,37 m en el perímetro y los patios de 6.113 huellas, con un umbral de 5 cm. La envolvente anterior dejaba huecos bajo la base en 71 huellas y permitía que el terreno sobrepasara la cubierta en 4. Los mayores huecos habrían sido de 2,88 m en `w277254093` y de 2,23 m en `w277264431`. La mayor invasión de cubierta era de 1,50 m en `w167167378`.

La envolvente nueva muestrea las aristas entre vértices. Los cimientos se prolongan medio metro bajo la cota más baja del contorno y la cubierta toma como mínimo la cota más alta más 2,5 m. La referencia de la planta baja sigue siendo la cota mínima de los vértices exteriores. Con el nuevo cálculo, el barrido detecta 0 huecos y 0 invasiones.

El recuento cubre el cálculo de las envolventes. Incluye huellas que la escena sustituye por mallas propias, como la batería General Fajardo Nº 1, donde el cálculo antiguo habría dejado un hueco de 1,75 m. Excluye ruinas marcadas como ausentes, cuevas y chimeneas. Queda pendiente comprobar las cumbres interiores alejadas del perímetro y el contacto de las mallas propias con sus plataformas y cortes de terreno.

## Arbolado

Antes del ajuste se detectaron 9 centros de tronco dentro de una calzada. Seis estaban en el Paseo de Alfonso XII, entre `[78.8, 241.5]` y `[190.9, 236.4]`, dos en Calle Real, en `[-287.9, -0.6]` y `[-286, 6.8]`, y uno sobre el acceso junto a la Escalinata Real, en `[-125.4, 295.1]`. La comprobación anterior podía elegir un paseo peatonal cercano y pasar por alto una calzada más ancha.

La colocación de arbolado levantado comprueba todos los segmentos de tráfico cercanos con su semiancho y 35 cm de margen. El barrido detecta 0 centros en calzada entre 12.166 árboles de mobiliario. Las copas, los bordes de las juntas del pavimento y los ejemplares incorporados a mallas independientes quedan fuera de ese recuento. El informe también comprueba los árboles añadidos desde el editor cuando existen.

## Monumentos

Las 16 orientaciones guardadas coinciden con el giro que calcula la escena, incluidas las tres que corresponden a modelos GLB. La auditoría compara los rumbos de implantación con los valores guardados. Queda pendiente cotejar el frente de las obras sin rumbo documentado y el eje local de cada modelo GLB con fotografías georreferenciadas. Los datos de orientación guardados se conservan.

Las comprobaciones reproducibles están en `tests/geometry-audit.test.mjs`.
