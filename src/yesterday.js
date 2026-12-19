import { storiesAt } from './beacons.js';
import { specials } from './beacon-stories.js';
import { gallery } from './roman-gallery.js';
import { modernGallery } from './modern-gallery.js';
import { militaryGallery } from './military-gallery.js';
import { maritimeGallery } from './maritime-gallery.js';

import { airArchive } from './air-archive.js';
const COMMONS = 'https://commons.wikimedia.org/wiki/File:';
const LICENSE = 'https://creativecommons.org/';
const photo = (file, source, date, author, license, terms, alt) => ({
  file, source: COMMONS + source, date, author, license, terms, alt,
});

export const YESTERDAY_STOPS = airArchive;
export const STREET_VIEWS = [
  {
    id: 'palacio', title: 'Plaza del Ayuntamiento', x: -55, z: 153, heading: -2.49, altitude: 6,
    description: 'En la foto antigua aparece el Ayuntamiento anterior, con su torre y sus balcones. El Palacio Consistorial modernista ocupa hoy el mismo emplazamiento. Busca el remate de las dos fachadas y compara cómo se abren a la plaza.',
    past: photo('palacio.jpg', 'Cartagena_Old_City_Hall.jpg', 'Hacia 1893', 'Autor desconocido', 'Dominio público', LICENSE + 'publicdomain/mark/1.0/', 'Fachada y torre de las antiguas casas consistoriales'),
    present: photo('palacio-hoy.jpg', 'Calle_mayor%2C_Cartagena_-_panoramio.jpg', '2007', 'jose antonio casanov…', 'CC BY-SA 3.0', LICENSE + 'licenses/by-sa/3.0/', 'Palacio Consistorial modernista visto desde la plaza'),
  },
  {
    id: 'puerto', title: 'Bocana del puerto', x: -75, z: 1538, heading: 1.15, altitude: 6,
    description: 'En la orilla rocosa, a la derecha de la imagen de archivo, aparece el Fuerte de Navidad. Frente a él, las laderas de la otra orilla dibujan la entrada al puerto. Sigue esas dos líneas en la foto reciente para reconocer la bocana.',
    past: photo('puerto.jpg', 'Entr%C3%A9e_du_port%2C_Carthag%C3%A8ne%2C_Espagne_(11336449183).jpg', 'Entre 1859 y 1910', 'Fondo Trutat · Biblioteca de Toulouse', 'Sin restricciones de copyright conocidas', null, 'Orilla rocosa junto al Fuerte de Navidad y bocana del puerto'),
    present: photo('puerto-hoy.jpg', 'The_entrance_of_the_bay_of_Cartagena_in_Spain_2016_-_Holmstad.jpg', '2016', 'Øyvind Holmstad', 'CC BY-SA 4.0', LICENSE + 'licenses/by-sa/4.0/', 'La entrada de la bahía de Cartagena desde el agua'),
  },
  {
    id: 'arsenal', title: 'Arsenal de Cartagena', x: -1550, z: 60, heading: 1.44, altitude: 24,
    description: 'La panorámica antigua muestra el recinto naval con Cartagena al fondo. En la fotografía desde la Atalaya, el Arsenal queda a la izquierda de la lámina de agua. Compara los muelles y las hileras de edificios con la vista de principios del siglo veinte.',
    past: photo('arsenal.jpg', 'Arsenal_de_Cartagena_1900.jpg', 'Hacia 1900', 'Autor sin identificar · Colección reproducida por María Manzanera', 'Dominio público', LICENSE + 'publicdomain/mark/1.0/', 'Panorámica histórica del Arsenal con la ciudad al fondo'),
    present: photo('arsenal-hoy.jpg', 'Arsenal_from_Atalaya_Mount.jpg', '2016', 'P4K1T0', 'CC BY-SA 4.0', LICENSE + 'licenses/by-sa/4.0/', 'Panorámica del Arsenal y del puerto desde el monte de la Atalaya'),
  },
];

// Las dos ortofotos y la captura cenital usan el mismo recuadro. Los dibujos
// históricos se comparan por tema sin atribuirles precisión cartográfica.
export function comparisons(site) {
  const virtual={file:'virtual/'+site.id+'.webp',alt:site.title+' en 3D',date:'Simulación 3D',author:'Cartagena Virtual'};
  const pairs=[['Ayer y hoy',site.past,site.present],['Hoy y ciudad 3D',site.present,virtual],['Ayer y ciudad 3D',site.past,virtual]];
  const shots=(gallery[site.id]??modernGallery[site.id]??militaryGallery[site.id]??maritimeGallery[site.id])?.shots;
  const stories=[...specials.flatMap(f=>f.stops).filter(s=>s.id===site.id),...storiesAt(site.id)];
  function add(name,n,plate,photo){
    const alt=photo.caption?.es||name+' ('+(n+1)+')';
    pairs.push([name+' / '+(n+1),{asset:plate,date:'Recreación artística',alt,author:'Cartagena Virtual'},
      {asset:photo.src,date:alt,alt,author:photo.by,license:photo.lic,terms:photo.licenseUrl,source:photo.url}]);
  }
  shots?.forEach((p,i)=>{
    const file=site.id+['','-1','-2'][i]+'.webp';
    add(site.title,i,'time-tour/plates/'+file,{...p,src:'time-tour/photos/'+file,by:p.author,lic:p.license});
  });
  for(const s of stories)s.photos.forEach((p,i)=>add(s.name,i,s.plates?.[i]??'cronicas/laminas/'+s.id+'-'+(i+1)+'.webp',p));
  return pairs;
}

export function createYesterday({ onView, doc = globalThis.document } = {}) {
  let dialog;
  let selector;
  let exhibit;
  let selected = airArchive.find(s=>s.id==='teatro');
  const originals=new Map(['palacio','navidad','industria1'].map((id,i)=>[id,STREET_VIEWS[i]]));
  let speech;

  const synth = doc?.defaultView?.speechSynthesis;
  const Utterance = doc?.defaultView?.SpeechSynthesisUtterance;

  function node(parent, tag, content) {
    const element = doc.createElement(tag);
    if (content) element.textContent = content;
    parent.append(element);
    return element;
  }

  function button(parent, label, action) {
    const element = node(parent, 'button', label);
    element.type = 'button';
    element.addEventListener('click', action);
    return element;
  }

  function link(parent, text, href) {
    const element = node(parent, 'a', text);
    element.href = href;
    element.target = '_blank';
    element.rel = 'noopener noreferrer';
  }

  function stopSpeech() {
    if (!speech) return;
    speech = undefined;
    synth.cancel();
  }

  function close() {
    stopSpeech();
    if (dialog?.open) dialog.close();
  }

  function picture(parent, image, era) {
    const figure = node(parent, 'figure');
    const element = node(figure, 'img');
    element.src = './assets/' + (image.asset ?? 'history/' + image.file);
    element.alt = image.alt;
    element.decoding = 'async';
    const caption = node(figure, 'figcaption');
    node(caption, 'strong', era + ' · ' + image.date);
    const credit = node(caption, 'small');
    if(!image.source){credit.textContent=image.author;return;}
    link(credit, image.author + ' ↗', image.source);
    credit.append(' · ');
    if (image.terms) link(credit, image.license, image.terms);
    else credit.append(image.license);
  }

  function render(extra=false) {
    const site=airArchive.find(s=>s.id===selector.value);
    selected=extra?originals.get(site.id):site;
    stopSpeech();
    exhibit.replaceChildren();
    node(exhibit, 'h2', selected.title);
    const options=node(exhibit,'div');
    options.className='yesterday-actions';
    if(originals.has(site.id))button(options,extra?'Volver a la vista aérea':'Otra vista de archivo',()=>render(!extra));
    const images = node(exhibit, 'div');
    images.className = 'yesterday-pictures';
    picture(images, selected.past, 'Ayer');
    picture(images, selected.present, 'Hoy');
    if(!extra){
      images.classList.add('aerial');
      const control=node(exhibit,'div');
      control.className='comparison-slider';
      const slider=node(control,'input');
      slider.type='range'; slider.min=0; slider.max=100; slider.value=50;
      slider.ariaLabel='Deslizar entre ayer y hoy';
      const move=()=>images.style.setProperty('--split',slider.value+'%');
      slider.oninput=move; move();
      const toggle=button(options,'Superponer',()=>{
        const wipe=images.classList.toggle('wipe');
        control.hidden=!wipe;
        toggle.textContent=wipe?'En paralelo':'Superponer';
      });
      if(doc.defaultView.matchMedia('(max-width: 600px)').matches) toggle.click();
      else control.hidden=true;
      const pairs=comparisons(site);
      const picker=node(options,'select');
      picker.id='comparison-pair';
      picker.ariaLabel='Comparar fotografías, ciudad 3D o ilustraciones';
      pairs.forEach(([label],i)=>{node(picker,'option',label).value=i;});
      const note=node(options,'small','Norte ↑ · '+site.span+' m de lado');
      picker.onchange=()=>{
        const i=Number(picker.value),[title,a,b]=pairs[i];
        images.replaceChildren();
        picture(images,a,i>=3?'Ilustración':i===1?'Hoy':'Ayer');
        picture(images,b,i>=3?'Documento':i?'Modelo':'Hoy');
        images.classList.toggle('illustrated',i>=3);
        slider.ariaLabel='Deslizar · '+title;
        note.textContent=i>=3?'Comparación temática. Las perspectivas pueden variar.':'Norte ↑ · '+site.span+' m de lado';
      };
    }
    node(exhibit, 'p', selected.description);
    const actions = node(exhibit, 'div');
    actions.className = 'yesterday-actions';
    if (synth && Utterance) {
      const speak = button(actions, 'Escuchar relato', () => {
        if (speech) {
          stopSpeech();
          speak.textContent = 'Escuchar relato';
          return;
        }
        const narration = new Utterance(selected.title + '. ' + selected.description);
        narration.lang = 'es-ES';
        speech = narration;
        speak.textContent = 'Detener relato';
        narration.onend = narration.onerror = () => {
          if (speech !== narration) return;
          speech = undefined;
          speak.textContent = 'Escuchar relato';
        };
        synth.speak(narration);
      });
    }
    if (onView) button(actions, extra?'Ver encuadre aproximado en el mapa':'Sobrevolar en dron', () => {
      close();
      onView(selected);
    });
  }

  function open(id) {
    if (!doc) return;
    const site = airArchive.find(stop=>stop.id===id) ?? airArchive.find(stop=>stop.id===selector?.value) ?? selected;
    if (!dialog) {
      dialog = node(doc.body, 'dialog');
      dialog.id = 'yesterday';
      dialog.setAttribute('aria-labelledby', 'yesterday-title');
      dialog.addEventListener('cancel', stopSpeech);
      dialog.addEventListener('close', () => { if (!dialog.open) { stopSpeech(); exhibit.replaceChildren(); } });
      const header = node(dialog, 'header');
      node(header, 'h1', 'Cartagena ayer y hoy').id = 'yesterday-title';
      button(header, 'Cerrar', close).autofocus = true;
      const label = node(dialog, 'label', YESTERDAY_STOPS.length+' balizas');
      selector = node(label, 'select');
      for (const stop of YESTERDAY_STOPS) node(selector, 'option', stop.title).value = stop.id;
      selector.addEventListener('change', () => open(selector.value));
      exhibit = node(dialog, 'article');
      exhibit.setAttribute('aria-live', 'polite');
    }
    selector.value = site.id;
    dialog.scrollTop=0;
    render();
    if (!dialog.open) dialog.showModal();
  }

  return { open, close, get visible() { return Boolean(dialog?.open); } };
}
