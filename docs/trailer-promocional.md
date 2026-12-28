# Tráiler promocional

57 segundos, en 4K horizontal y en vertical de 1080 × 1920, con la misma toma de Cora. Sale en `maquetas/promo/` (fuera de git) con textos, subtítulos, miniatura y portada.

1. Sacar una copia limpia del commit: `git archive HEAD | tar -x -C COPIA`. `otros.py` cambia archivos en ella para quitar rótulos; nunca se rueda sobre el proyecto.
2. `python scripts/promo/juego.py ancho|alto --copia COPIA --taller T`: los planos del juego. Maneja el juego de verdad, con sus teclas, cuadro a cuadro. Están en `planos.json`; con `--lamina` se revisan sin grabar.
3. `python scripts/promo/otros.py ancho|alto maquetas|crimenes|sombras --copia COPIA --taller T`: los planos de lo demás, sin rótulos.
4. `python scripts/promo/trailer.py ancho|alto|textos --taller T`: montaje, subtítulos, música y efectos hechos por código. Con `--lamina` enseña dos cuadros de cada plano.

El final son tres planos de la maqueta de Cabo de Palos, con la misma frase de su narración en español, inglés y francés (`IDIOMAS`), y 1,4 segundos con la dirección escrita (`TARJETA`). La dirección ya no se dice: la toma `direccion.mp3` está guardada, sin usar.

La voz está en `raw/cora/promo/` (`guion.txt`). Los cortes van atados a las palabras: si se graba otra toma hay que borrar los `.json` de esa carpeta para que se vuelvan a medir.

Cautelas: el coche se nombra «eléctrico», sin marca; del teatro de sombras no se dice cuántas historias hay; de los documentales solo salen ilustraciones propias.
