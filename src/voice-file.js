// La misma URL en reproducción y descarga evita mezclar una pista anterior
// guardada sin conexión con los subtítulos de la nueva locución.
const narration = /^(?:(?:aventuras|ayer|personajes|cronicas)\/[^/]+-es|guide\/es\/[^/]+|time-tour\/(?:[^/]+\/)?es)\.mp3$/;

export function voiceFile(path) {
  const url = new URL('../assets/' + path, import.meta.url);
  // Mantener la clave de las pistas españolas ya descargadas sin conexión.
  if (narration.test(path)) url.searchParams.set('voz', 'cora1');
  return url.href;
}
