# Debajo de casa

Teatro de sombras. Sexta historia de la serie: Teatro Romano, 1950. Grabada con la voz de Cora (ElevenLabs) el 27-12-2026. Se abre en `sombras.html?h=teatro`; `sombras.html?h=teatro#3` empieza por la tercera escena. Las reglas de la serie están en `docs/sombras-sirio.md`.

## 1. El teatro

> Cartagena tuvo un teatro romano. Cabían siete mil personas.

> Un día se acabaron las funciones. Se cayó el escenario. Y la tierra empezó a taparlo.

## 2. El barrio

> Encima hubo un mercado. Después, casas. Y sobre las casas, más casas.

> Al final fue un barrio de pescadores. Tendían la ropa encima de las gradas.

> Y abajo, a oscuras, siete mil asientos vacíos.

## 3. El pozo

> Imagina que una de esas casas es la tuya. Es de noche. Algo suena en el pozo.

> No es agua.

> Son palmas.

## 4. La función

> Baja la luz. Más.

> Primero son unas. Luego, muchas. Y de golpe… se callan.

> Te han visto.

> ¿Te asomas con la luz… o tapas el pozo?

**Asomarse con la luz.**

> Están todos. Hasta la última fila. Y esperan.

> Haces lo único que se te ocurre. Una reverencia.

> Por la mañana, los vecinos hablan de la tormenta de anoche. Tú no dices nada.

**Tapar el pozo.**

> Pones la tapa. Silencio.

> Y entonces, tres golpes.

> En los teatros de antes, así se avisaba de que empezaba la función.

> Y se levanta el telón.

## 5. Hoy

> En 1988 empezaron a excavar. En 1990 supieron lo que era.

> Hoy el teatro está al aire, y se visita.

> Si vas, da una palmada. Una sola.

> Y no esperes a ver quién contesta.

## Qué es real

**Documentado**

El teatro romano de Cartagena tenía sitio para unas siete mil personas. La escena se destruyó entre los siglos II y III. Encima hubo un mercado hecho con sus piedras, un barrio bizantino, otro islámico y, desde el siglo XVI, el Barrio de Pescadores. Las casas tenían pozos y fosas que bajaban hasta los restos antiguos.

Se empezó a excavar en octubre de 1988. En febrero de 1990 se identificó como teatro. El museo abrió en 2008.

**Dudoso**

Hasta 1990 no se supo con seguridad que allí había un teatro. Que antes alguien lo sospechara depende de quién lo cuente. Los tres golpes que avisan del comienzo son una costumbre del teatro moderno, no del romano.

**Inventado**

Las palmas, el vecino, su casa y los dos finales. No hemos encontrado ninguna leyenda que hable de ellos. El escenario, el barrio y las gradas están dibujados de forma libre. Ninguna figura retrata a nadie.

Las manos son vídeos generados con inteligencia artificial. Los recortes y la voz también se han hecho con ella.

## Vídeos

`python scripts/sombras/videos.py teatro largo`, `short`, `mini` y `textos`, con el servidor en marcha. Salen en `maquetas/sombras/6-teatro/`, que no se sube. El guion está en `scripts/sombras/guion/teatro.json` y los planos del short en `scripts/sombras/montaje/teatro.js`.

Las manos que aplauden son un segundo juego (`raw/sombras/mano-palmas.mp4`, `assets/sombras/palmas.webp`) que solo carga esta historia: `export const manos`. El público lo dibuja `publico()` en `src/sombras/tela.js`.

## Fuentes

- Ramallo, San Martín y Ruiz, sobre el descubrimiento del teatro (1993): https://revistas.um.es/car/article/download/68341/65771
- Ramallo, Ruiz, Murcia y Guillermo, sobre lo que hubo encima (2013): https://revistas.um.es/apa/article/download/404421/274141/1355951
- Museo del Teatro Romano, el hallazgo: https://teatroromano.cartagena.es/historia_hallazgo.asp?idioma=2
