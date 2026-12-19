import { gallery } from './roman-gallery.js';
import { modernGallery } from './modern-gallery.js';
import { militaryGallery } from './military-gallery.js';
import { maritimeGallery } from './maritime-gallery.js';

const galleries = { ...gallery, ...modernGallery, ...militaryGallery, ...maritimeGallery };

export const secrets = [
  { id:'fuente-real', at:[-424.3,-305.2], clue:'Busca la fuente en el extremo de la calle Real que se acerca a la plaza de España.', title:'Los reflejos de la calle Real', detail:'Has encontrado la fuente de la calle Real.' },
  { id:'gines', at:[192.7,-132.75], clue:'En el casco, busca la fuente junto al cruce de las calles del Duque y San Francisco.', title:'La fuente de San Ginés', detail:'Has encontrado la fuente de San Ginés, junto a la plaza del mismo nombre.' },
  { id:'pergolas', at:[-578.9,-692.1], clue:'Donde la Alameda se abre a la plaza de España, busca unas pérgolas y detente cerca.', title:'A la sombra de las pérgolas', detail:'Has encontrado las pérgolas de la plaza de España.' },
  { id:'pinacho', at:[959.6,90.2], clue:'En Santa Lucía, busca el pequeño pilar de piedra en el paseo de las Delicias.', title:'El Pinacho', detail:'Has encontrado el antiguo respiradero hidráulico de Santa Lucía.' },
  { id:'elcano', at:[294.8,484.9], clue:'En el puerto, sigue el muelle de cruceros hasta el monumento dedicado a un navegante.', title:'Tras la estela de Elcano', detail:'Has encontrado el monumento a Juan Sebastián Elcano.' },
];

const objects = [
  ['augusteum','Antefija con máscara de Apolo', 'Una pieza decorativa que remataba las tejas de un tejado.', 1],
  ['molinete','Cornucopia de la palestra', 'Un cuerno de la abundancia vinculado al conjunto del foro.', 1],
  ['estacion','Reloj del andén', 'Un detalle del edificio que permitía consultar la hora desde el andén.', 2],
  ['aguirre','Mosaico del Palacio de Aguirre', 'Un detalle del revestimiento decorativo de la fachada modernista.', 2],
  ['museonaval','Antiguo cuartel de marinería', 'Una fotografía del edificio histórico junto a la Sala Isaac Peral.', 0],
];
const rewards = {
  Romana:['Medalla de Carthago Nova','teatro'],
  Modernista:['Medalla de Víctor Beltrí','aguirre'],
  Militar:['Medalla de las Fortificaciones','castillo'],
  Marítima:['Medalla de la Dársena','faronavidad'],
};

export function secretAt(x,z,found) {
  return secrets.find(({ id, at:[u,v] })=>!found.has(id) && (x-u)**2+(z-v)**2<=18**2);
}

export function collectionProgress({ places, album, book, trails }) {
  const photos=Object.entries(galleries).filter(([id])=>places.has(id)).map(([id,{ shots }])=>({
    id, photo:shots[0], found:album.has(id) || book.shots.has(id),
  }));
  const routes=trails.map(([title,,ids])=>({
    title, ids, remaining:ids.filter(id=>!album.has(id)), reward:rewards[title],
  }));
  const photoCount=photos.filter(({ found })=>found).length;
  const completedRoutes=routes.filter(({ remaining })=>!remaining.length).length;
  return { photos, routes, photoCount, completedRoutes, eligible:photoCount>=4 && completedRoutes>=1 };
}

function savePostcard(image,title,medal,photo) {
  const canvas=document.createElement('canvas');
  canvas.width=1200;
  canvas.height=800;
  const ctx=canvas.getContext('2d');
  if (!ctx || !image.naturalWidth) return;
  ctx.fillStyle='#fffaeb';
  ctx.fillRect(0,0,1200,800);
  ctx.strokeStyle='#b18636';
  ctx.lineWidth=3;
  ctx.strokeRect(24,24,1152,752);
  const scale=Math.min(1104/image.naturalWidth,560/image.naturalHeight);
  const width=image.naturalWidth*scale, height=image.naturalHeight*scale;
  ctx.drawImage(image,(1200-width)/2,48+(560-height)/2,width,height);
  ctx.fillStyle='#0a4851';
  ctx.textAlign='center';
  ctx.font='44px Georgia';
  ctx.fillText(`Ruta ${title} · Cartagena Virtual`,600,656,1104);
  ctx.font='25px Georgia';
  ctx.fillText(medal,600,700,1104);
  ctx.font='19px sans-serif';
  ctx.fillText(`${photo.caption.es} · ${photo.author} · ${photo.license}`,600,742,1104);
  const link=document.createElement('a');
  link.href=canvas.toDataURL();
  link.download=`Cartagena Virtual - Ruta ${title}.png`;
  link.click();
}

export function showCollection({ page, node, button, book, places, album, stories, follow, open, discoveries, progress }) {
  function section(title) {
    const details=node(page,'details');
    node(details,'summary',title);
    return details;
  }
  function picture(card,id,index,photo) {
    const img=node(card,'img');
    img.src=`./assets/time-tour/photos/${id}${index ? '-'+index : ''}.webp`;
    img.alt=photo.caption.es;
    img.loading='lazy';
    const credit=node(card,'a',`${photo.author} · ${photo.license}`);
    credit.href=photo.url;
    credit.target='_blank';
    credit.rel='noopener noreferrer';
    return img;
  }
  function cards(section) {
    const grid=node(section,'ul');
    grid.className='passport-cards';
    return grid;
  }
  const photoSection=section(`Álbum de monumentos · ${progress.photoCount} / ${progress.photos.length}`);
  node(photoSection,'p','Visita la baliza de un monumento o encuádralo desde el modo foto para desbloquear su fotografía de archivo.');
  const photoGrid=cards(photoSection);
  for (const { id, photo, found } of progress.photos) {
    const card=node(photoGrid,'li');
    node(card,'strong',places.get(id).name);
    if (found) picture(card,id,0,photo);
    else node(card,'p','Por descubrir');
    button(card,'Ir a la baliza',()=>follow([id],0));
  }

  if (discoveries) {
    const districts=section('Exploración por barrios');
    const showDistricts=()=>{
      if (!districts.open || districts.children.length>1) return;
      node(districts,'p','Porcentaje de calles recorridas a pie o en vehículo terrestre en cada sector del mapa virtual.');
      const grid=cards(districts);
      for (const { name, percentage } of discoveries.byNeighbourhood()) {
        const card=node(grid,'li');
        node(card,'strong',name);
        const rounded=percentage>99.999?100:Math.floor(percentage);
        const bar=node(card,'progress');
        bar.max=100;
        bar.value=percentage;
        bar.setAttribute('aria-label',name);
        node(card,'p',`${rounded} % de calles recorridas`);
      }
    };
    districts.addEventListener('toggle',showDistricts);
  }

  const routes=section(`Medallas y recompensas de ruta · ${progress.completedRoutes} / ${progress.routes.length}`);
  node(routes,'p','Sella todas las balizas de un itinerario para ganar su medalla y descargar una postal. Puedes recorrerlas en cualquier orden.');
  const routeGrid=cards(routes);
  for (const { title, ids, remaining, reward } of progress.routes) {
    const card=node(routeGrid,'li');
    const [medal,id]=reward;
    node(card,'strong',`${title} · ${ids.length-remaining.length} / ${ids.length}`);
    if (remaining.length) {
      node(card,'p',medal);
      button(card,'Seguir la ruta',()=>follow(ids,ids.indexOf(remaining[0])));
    } else {
      card.classList.add('passport-earned');
      node(card,'p',`✓ ${medal}`);
      const photo=galleries[id].shots[0];
      const image=picture(card,id,0,photo);
      const download=button(card,'Descargar postal',()=>savePostcard(image,title,medal,photo));
      download.disabled=!image.complete || !image.naturalWidth;
      image.addEventListener('load',()=>{download.disabled=false;},{once:true});
    }
  }
  const milestones=section('Logros');
  const milestoneGrid=cards(milestones);
  for (const [title,value,goal,text] of [
    ['Primera parada',album.size,1,'Sella 1 baliza'],
    ['Mirada de archivo',progress.photoCount,8,'Desbloquea 8 fotografías de monumentos'],
    ['Escucha la ciudad',book.seen.size,5,'Completa 5 historias'],
    ['Tras las pistas',book.secrets.size,secrets.length,'Encuentra todos los secretos'],
    ['Cuatro rutas',progress.completedRoutes,progress.routes.length,'Gana las 4 medallas de ruta'],
  ]) {
    const card=node(milestoneGrid,'li');
    const earned=value>=goal;
    node(card,'strong',earned ? `✓ ${title}` : title);
    node(card,'p',earned ? 'Logrado' : `${text} · ${value} / ${goal}`);
    card.classList.toggle('passport-earned',earned);
  }

  const objectCount=objects.filter(([id])=>book.seen.has(id)).length;
  const objectSection=section(`Colección histórica · ${objectCount} / ${objects.length}`);
  node(objectSection,'p','Completa las historias indicadas para obtener fichas de objetos y detalles del patrimonio.');
  const objectGrid=cards(objectSection);
  for (const [id,title,description,index] of objects) {
    const card=node(objectGrid,'li');
    node(card,'strong',title);
    if (book.seen.has(id)) {
      picture(card,id,index,galleries[id].shots[index]);
      node(card,'p',description);
    } else button(card,`Ver historia · ${stories[id]}`,()=>open(id,true));
  }

  const secretSection=section(`Secretos de la ciudad · ${book.secrets.size} / ${secrets.length}`);
  node(secretSection,'p','Sigue las pistas y detente a pie o en vehículo terrestre cerca de cada detalle para registrarlo.');
  const secretGrid=cards(secretSection);
  for (const [index,secret] of secrets.entries()) {
    const card=node(secretGrid,'li');
    const found=book.secrets.has(secret.id);
    node(card,'strong',found ? `✓ ${secret.title}` : `Pista ${index+1}`);
    node(card,'p',found ? secret.detail : secret.clue);
    card.classList.toggle('passport-earned',found);
  }
}
