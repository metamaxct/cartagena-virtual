// La misma URL en reproducción y descarga evita mezclar una pista anterior
// guardada sin conexión con los subtítulos de la nueva locución.
const cora = /^(?:aventuras\/aventura-[1-6]-[1-3]-es|guide\/es\/[^/]+|time-tour\/(?:[^/]+\/)?es|cronicas\/(?:neptuno|temporal|donsol|redescubrimiento|asdrubal|didio|(?:ley|mis)0[1-7]|(?:punica|pasion|castillos|baterias)[1-3])-es)\.mp3$/;

export function voiceFile(path) {
  const url = new URL('../assets/' + path, import.meta.url);
  if (cora.test(path)) url.searchParams.set('voz', 'cora1');
  return url.href;
}
