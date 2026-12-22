import { foodChapters } from './food-stories.js';
import { chapters, pictures } from './port-stories.js';

// Cada nueva escena conserva una ilustración relacionada para el modo Comparar.
const artwork = {duro:'junta', penal:'escuadra', portman:'numancia', parque1874:'cerco', bando:'junta'};
const archiveFrames = {bandera:[2], escuadra:[0], junta:[0], cerco:[2], numancia:[0], parque1874:[0]};

export function portFilms(catalogue, beaconId) {
  const anchors = new Map(catalogue.flatMap(f => f.stops.map(s => [s.id, s])));
  const stops = chapters.map(({anchor, ...chapter}) => {
    // Los monólogos reutilizan la escena del episodio que protagonizan.
    const scene = chapter.frames ? chapter : chapters.find(c => c.id === anchor);
    const base = anchors.get(chapter.frames ? anchor : scene.anchor);
    const photos = scene.frames.map((key, index) => {
      // Si en el montaje toca una lámina, se puede comparar con la foto más cercana.
      const photoIndex = key ? index : index === 2 ? 1 : index + 1;
      return {...pictures[scene.frames[photoIndex]], caption: {es:scene.labels[photoIndex]}};
    });
    return {...chapter, x:base.x, z:base.z, site:beaconId(base.id), photos,
      archiveFrames:archiveFrames[chapter.id] ?? [],
      plates:photos.map(() => 'cronicas/rutas/' + (artwork[scene.id] ?? scene.id) + '.webp')};
  });
  const foodStops = foodChapters.map(({anchor, ...chapter}) => {
    const base = anchors.get(anchor);
    return {...chapter, x:base.x, z:base.z, site:beaconId(base.id), archiveFrames:[]};
  });
  const food = 'https://turismo.cartagena.es/gastronomia.asp';
  const archive = 'https://archivo.cartagena.es/gestion/documentos/19752.pdf';
  return [
    {key:'gastronomica', title:'Ruta gastronómica · Sabores de Cartagena', music:'palacio', source:food,
      intro:'De Santa Lucía a la plaza del Ayuntamiento. Las paradas son puntos de escucha y no indican el origen de cada receta.', stops:[...stops.slice(0,5), ...foodStops]},
    {key:'cantonal', title:'La Revolución Cantonal · 1873–1874', music:'cavite', source:archive,
      intro:'Diez capítulos desde Galeras hasta la retirada del duro cantonal. Empieza en dron para llegar al castillo.', stops:stops.slice(5,15)},
    {key:'voces-canton', title:'Voces del Cantón · Dramatizaciones', music:'cavite', source:archive,
      intro:'Tres recreaciones en primera persona con voces sintéticas. Los textos son originales, sin citas literales.', stops:stops.slice(15)},
  ].map(film => ({...film, language:'es'}));
}
