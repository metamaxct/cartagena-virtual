import { chronicles } from './chronicles-data.js';
import { storyFilms } from './story-films.js';
import { portFilms } from './port-films.js';
const catalogue = [...chronicles,...storyFilms];

// Una baliza física por lugar. Varias historias pueden compartir la misma entrada.
const shared = {
  punica1:'punica', castillos1:'atalaya', castillos2:'galeras', castillos3:'sanjulian',
  baterias2:'roldan', memoria1:'palacio', memoria2:'anfiteatro', cine1:'teatro', cine3:'molinete',
};
for(const film of storyFilms) for(const stop of film.stops) shared[stop.id]=stop.site;
export const beaconId = id => shared[id] ?? id;

// Puntos de escucha en el exterior, independientes del objetivo del vuelo.
const access = {
  punica2:[0,-240], punica3:[249,-497],
  pasion1:[-91,-98], pasion2:[320,-286], pasion3:[-75,149],
  industria1:[-305,-34], industria2:[-281,220], industria3:[12183,1312],
  baterias1:[-11898,6584], baterias3:[14348,2255],
  memoria3:[-183,307], cine2:[28,110],
};
export const additions = portFilms(catalogue, beaconId);
for(const film of additions) for(const stop of film.stops) shared[stop.id]=stop.site;
export const documentaries = [...catalogue, ...additions];
export const stories = documentaries.flatMap(film => film.stops);
export const walkups = stories.filter(s=>access[s.id] || s.place).map(s=>{
  if(s.place) return {...s,name:s.place};
  const [x,z]=access[s.id];
  return {...s, x,z};
});
export function storiesAt(id) {
  return stories.filter(s=>beaconId(s.id)===id);
}
