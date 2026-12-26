"""Maquetas narradas aún con una voz sintética provisional. Al grabarlas con Cora, quítalas de aquí y rehaz su vídeo, su short y los textos."""
SIN_CORA = {'peste', 'excavacion', 'salazones'}
def credito(m): return 'Narración con voz sintética provisional.' if m in SIN_CORA else 'Narración con voz sintética (Cora, ElevenLabs).'
