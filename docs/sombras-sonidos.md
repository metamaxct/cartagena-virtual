# Sonidos del teatro de sombras

La mayoría se calculan en `src/sombras/timbres.js`. Ocho usan grabaciones reales, recortadas y montadas por `scripts/sombras/sonidos_libres.py` en `assets/sombras/sonidos/`. Los originales van en `raw/sombras/sonidos-libres/` (sin git). Todas permiten usar, modificar y redistribuir; consultado el 28-12-2026.

| Sonido | Grabación | Archivo | Licencia |
|---|---|---|---|
| Alas | [Flight of a Pigeon](https://bigsoundbank.com/flight-of-a-pigeon-s0840.html), Joseph Sardin | `paloma.flac` | CC0 |
| Palmada y aplauso | [Applause from 40 People #1](https://bigsoundbank.com/applause-from-40-people-1-s3517.html), Joseph Sardin | `aplauso40.flac` | CC0 |
| Derrumbe y cascotes del bombazo | [Fall of Stone](https://bigsoundbank.com/fall-of-stone-s1022.html), Joseph Sardin | `piedras.flac` | CC0 |
| Derrumbe, piedrecillas y cuerpo grave del bombazo | [Assorted gravel rock and stones](https://commons.wikimedia.org/wiki/File:Assorted_gravel_rock_and_stones.ogg), stephan (PDSounds) | `grava.ogg` | Dominio público |
| Bombazo | [Explosion far Away #1](https://bigsoundbank.com/explosion-far-away-s1023.html), Joseph Sardin | `explosion.flac` | CC0 |
| Cerilla | [Match #2](https://bigsoundbank.com/match-2-s1271.html), Joseph Sardin | `cerilla.flac` | CC0 |
| Soplo | [Blow hard #1](https://bigsoundbank.com/blow-hard-1-s1602.html), Joseph Sardin | `soplido.flac` | CC0 |

El vals de «El vals de la isla» (`vals` en `timbres.js`) es una melodía propia, calculada como una caja de música. Está pendiente de que lo apruebe el titular.

## Hechos con ElevenLabs

Veintisiete sonidos de las seis historias más nuevas («La última piedra», «Una ventana menos», «El vals de la isla», «No acerques la luz», «La que no se mueve» y «El último relevo») están generados con ElevenLabs Sound Effects (modelo `eleven_text_to_sound_v3`, 28-12-2026) a partir de descripciones propias. El titular eligió la toma de cada uno. `scripts/sombras/sonidos_generados.py` los recorta y guarda en `assets/sombras/sonidos/`; los originales van en `raw/sombras/sonidos-generados/` (sin git).

`pared`, `llave`, `portazo`, `farol`, `desvanece`, `arrastre`, `ropa`, `nudillos`, `cerrojo`, `abre`, `reja`, `remo`, `cubierta`, `mecha`, `corre`, `hunde`, `chapuzon`, `remada`, `grupo`, `brocha`, `montacargas`, `escalones`, `vagon`, `postigo`, `procesion`, `manga` y `choque`.

Si uno no carga, `sonido.js` toca en su lugar el timbre calculado más parecido.
