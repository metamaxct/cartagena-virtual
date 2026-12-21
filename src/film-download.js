import { voiceFile } from './voice-file.js';
export function filmFiles(film, lang) {
  lang = film.language ?? lang;
  if(Array.isArray(film))return film.flatMap(id=>[
    'music/'+id+'.mp3',(id==='teatro'?'':id+'/')+lang+'.mp3',
    ...['plates','photos'].flatMap(folder=>['','-1','-2'].map(n=>folder+'/'+id+n+'.webp'))
  ]).map(path=>voiceFile('time-tour/'+path));
  return [
    ...new Set([
      'time-tour/music/' + film.music + '.mp3',
      ...film.stops.flatMap((s) => [
        'cronicas/' + s.id + '-' + lang + '.mp3',
        ...s.photos.flatMap((p, j) => [
          p.src,
          s.plates?.[j] ?? 'cronicas/laminas/' + s.id + '-' + (j + 1) + '.webp',
        ]),
      ]),
    ]),
  ].map((path) => voiceFile(path));
}
export async function cacheFilm(film, lang, button) {
  if (!globalThis.caches || !navigator.serviceWorker?.controller) {
    button.textContent = 'Necesitas HTTPS y recargar tras la primera visita';
    return;
  }
  const files = filmFiles(film, lang);
  button.disabled = true;
  try {
    const cache = await caches.open('cv-films-v1');
    for (const [i, url] of files.entries()) {
      button.textContent = 'Guardando ' + (i + 1) + ' de ' + files.length;
      if (await cache.match(url)) continue;
      const response = await fetch(url);
      if (!response.ok) throw Error();
      await cache.put(url, response);
    }
    button.textContent = 'Multimedia guardada · ' + lang.toUpperCase();
  } catch {
    button.textContent = 'Descarga incompleta · Reintentar';
    button.disabled = false;
  }
}
