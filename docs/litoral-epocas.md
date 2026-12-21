# El puerto y el arrabal de Gomera

## Comparar las orillas

En Cuatro Cartagenas, pulsa **Bahía** y cambia de época. El encuadre se mantiene. Pulsa **Costa histórica** para ver el litoral contemporáneo sobre el mismo relieve. El nombre del botón indica la capa visible. Con **Conjunto** regresas al edificio.

El recorte actual y las cotas del interior proceden de la ciudad del juego. Las superficies llanas de los edificios, los colores y los niveles del agua son recursos de visualización. Carecen de valor batimétrico.

## Referencias y límites

Felipe Cerezo-Andreo, [Los puertos antiguos de Carthago Nova, fig. 3, p. 446](https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Spain-Portugal/Cartagena-Cerezo2017.pdf#page=20), permite comparar varias propuestas de costa sobre una cuadrícula. Se consultaron también las figuras 1 y 8, y la discusión de los sondeos en las páginas 451 y 452.

| Escena | Qué muestra | Qué se ha supuesto |
| --- | --- | --- |
| 210 a. C. | Mandarache sin Arsenal, península y estero | Se aproxima la costa mediante la referencia de 150 a. C. El agua azul verdosa simboliza una zona somera. No determina dónde se podía cruzar a pie. |
| 90 d. C. | Mismo frente marino de referencia, con el estero verde | Se representa el proceso de colmatación. Faltan la extensión efectiva del agua y el borde exacto del puerto altoimperial. |
| 1200 | Mandarache y retroceso del agua interior | Referencia de hacia 1260. La franja verde es una hipótesis de humedal. |
| 1899 | Arsenal, muelle de costa y diques | Aproximación entre las fases de 1799 y 1928, con geometría moderna en los diques. Los rellenos y las instalaciones no están fechados parcela a parcela. |

Para 1899 se consultaron también la [síntesis de las obras portuarias en el estudio del pecio de Navidad](https://www.cultura.gob.es/dam/jcr%3Afdc721e9-3b3f-4911-9207-2fc3bcc08fbd/mans-01-el-pecio-de-navidad-media.pdf#page=37) y la referencia al [plano del muelle de 1890 en el estudio de logística portuaria de la UPCT](https://repositorio.upct.es/bitstreams/b19a1e21-7de7-43bb-84b4-a91c0d4a235e/download#page=16). Falta registrar el original de 1890 y contrastarlo con el de 1900.

## Registro métrico

Para reproducir el marco de trabajo de la figura 3, renderizar la página 20 del PDF con Poppler, lado largo de 3300 píxeles y origen del recorte en (985,365). Los ejes de referencia de la hoja son E 677600 y 678800 en las columnas 350 y 853, N 4163800 y 4162400 en las filas 298 y 884. Se ha supuesto UTM 30N ETRS89 y se ha utilizado la conversión de catastro.py al sistema local. El datum de impresión queda por confirmar.

Las líneas de scripts/epocas_litoral.py son generalizaciones manuales para el visor. Se cierran al sur de la bocana para calcular la superficie. La malla de 5 y 20 m limita la definición de los bordes. No se distribuye el PDF ni su ortofoto. Antes de publicar el material se debe verificar la reutilización de las fuentes.

| Control moderno | Lectura en el recorte | Estimación local X, Z | Baliza X, Z | Diferencia |
| --- | --- | --- | --- | --- |
| Extremo de La Curra | 540, 998 | 149,3 y 1215,9 | 140 y 1213 | 9,7 m |
| Extremo de Navidad | 511, 1213 | 69,2 y 1726 | 67 y 1712 | 14,2 m |

Son comprobaciones de orientación y orden de magnitud. Las balizas del juego y las puntas de los diques pueden corresponder a posiciones diferentes. Dos controles modernos no permiten establecer la precisión de las costas antiguas.

## El arrabal de Gomera

En **Andalusí**, pulsa **Muros excavados**. La alternativa de casas con patio sigue siendo un ensayo tipológico independiente. Para comparar la posición con la época romana, activa **Mismo lugar** antes de cambiar de escena.

Martín Guillermo Martínez, [Cerámicas importadas del Mediterráneo occidental de los siglos XI-XIII en Cartagena, pp. 94–97, lámina TRC 1.5](https://museosregiondemurcia.carm.es/documents/443248/519499/Rey%20Lobo%20-%20El%20legado%20de%20Ibn%20Mardanis/8e98ef78-b3cb-8363-99be-54dc1e17e96e?t=1751612134313#page=96). La planta detallada de la cávea y la orquesta aparece abajo a la izquierda. La vista superior derecha es una hipótesis territorial.

En src/epocas-gomera.js se recogen 39 polilíneas seleccionadas a partir de las trazas azules de los siglos XII y XIII. Se omiten las líneas rojas del segundo tercio del XIII, el perímetro defensivo hipotético y las zonas ambiguas. Los fragmentos podrían corresponder a momentos distintos. El tratamiento uniforme de los muros evita asignar alturas o acabados históricos sin evidencia.

Se usó la página 96 a 3800 píxeles de lado largo y recorte de origen (405,2400). La lectura de la barra de 20 m es de unos 238 píxeles. La referencia provisional (604,354) se estimó ajustando un círculo a cinco puntos de una curva de la cávea. La orientación sigue la hoja y la traslación se apoya en el centro local del teatro. Queda por ajustar con bases de excavación, confirmar el giro, recuperar cotas y separar las fases. El arco verde representa la referencia de 87 m de diámetro del graderío, sin atribuir esa forma a las casas.

## Comprobaciones

- Regenerar los datos mediante `python scripts/epocas-base.py`.
- Verificar las fases del litoral con `node --test tests/epocas-litoral.test.mjs`.
- Comprobar el visor en Chrome con `python scripts/check-cuatro-epocas.py`. Las capturas se guardan en raw/epocas.
