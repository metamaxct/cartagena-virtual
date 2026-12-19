import { stories } from './story-routes.js';
import { chapters } from './story-cues.js';
import { chronicles } from './chronicles-data.js';
import { specials } from './beacon-stories.js';
import { gallery } from './roman-gallery.js';
import { modernGallery } from './modern-gallery.js';
import { maritimeGallery } from './maritime-gallery.js';
import { militaryGallery } from './military-gallery.js';

// El catálogo referencia los originales para no duplicar ficheros ni créditos.
const archive = new Map([...chronicles,...specials].flatMap(f=>f.stops.map(s=>[s.id,s.photos])));
const punic=archive.get('punica3');
const sets={
  punica:['punica3',[punic[1],punic[2],archive.get('punica1')[1]]],
  caridad:['caridad',archive.get('caridad')],
  museonaval:['industria2',archive.get('industria2')],
};
const titles=[
  ['leyendas','Legends','Légendes','castillo'],
  ['misterios','Mysteries','Mystères','teatro'],
  ['personajes','Remarkable people','Figures illustres','granhotel']
];

export const storyFilms=stories.map(({name,stops},index)=>{
  const [key,en,fr,music]=titles[index];
  return {key,title:name,en,fr,music,stops:stops.map(([site,title,,source])=>{
    const chapter={...chapters[site],site,name:title,source};
    if(chapter.photos) return chapter;
    if(chapter.id==='per06') return {...chapter,photos:[archive.get('punica1')[0],punic[0],archive.get('punica1')[2]]};
    const set=sets[site]??(archive.has(site)?[site,archive.get(site)]:null);
    if(set) return {...chapter,photos:set[1],plates:chapter.plates??[1,2,3].map(n=>'cronicas/laminas/'+set[0]+'-'+n+'.webp')};
    const {shots}=gallery[site]??modernGallery[site]??militaryGallery[site]??maritimeGallery[site];
    const files=['','-1','-2'].map(s=>site+s+'.webp');
    return {...chapter,plates:chapter.plates??files.map(file=>'time-tour/plates/'+file),
      photos:shots.map(({author,license,url,caption},i)=>({
        src:'time-tour/photos/'+files[i],by:author,lic:license,url,caption
      }))};
  })};
});
