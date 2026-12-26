"""Maquetas narradas aún con una voz sintética provisional. Al grabarlas con Cora, quítalas de aquí y rehaz su vídeo, su short y los textos."""
SIN_CORA = set()
ESCANEO = ' Los grupos escultóricos del monumento de Cavite parten del escaneo «HÉROES DE CAVITE», de @lopzles (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/), modificado: https://sketchfab.com/3d-models/heroes-de-cavite-cc935e63b0ae48e99b8ea0d4648941f5'
def credito(m): return ('Narración con voz sintética provisional.' if m in SIN_CORA else 'Narración con voz sintética (Cora, ElevenLabs).') + (ESCANEO if m in ('cavite', 'coleccion') else '')
