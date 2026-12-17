import { chronicles } from './chronicles-data.js';
import { createDocumentary } from './documentary.js';
export const trails = [
  ['Romana','Del teatro a las termas del foro',['teatro','augusteum','fortuna','decumanoMerced','molinete']],
  ['Modernista','De la estación al Ayuntamiento',['estacion','aguirre','granhotel','palacio']],
  ['Militar','De las fortificaciones al refugio',['sanjose','despenaperros','refugio','castillo','museonaval']],
  ['Marítima','Del muelle a los faros · Termina en lancha o dron',['zulo','cavite','arqua','farocurra','faronavidad']],
];
// El itinerario por carretera conserva sus cinco paradas céntricas.
export const films = trails.map(([, ,ids],i)=>i ? ids : [...ids,'decumano','anfiteatro','ciega']);
const rooms = ['fortuna','augusteum','refugio'];
export const timeStops = {
  teatro:'Teatro Romano', augusteum:'Augusteum', fortuna:'Casa de la Fortuna',
  decumanoMerced:'Decumano Máximo · La Merced', molinete:'Termas del Molinete',
  decumano:'Decumano · Tres Reyes', ciega:'Torre Ciega', anfiteatro:'Anfiteatro Romano',
  estacion:'Estación de ferrocarril', aguirre:'Palacio de Aguirre',
  granhotel:'Gran Hotel', palacio:'Palacio Consistorial',
  sanjose:'Puertas de San José', despenaperros:'Fuerte de Despeñaperros',
  refugio:'Refugio de la Guerra Civil', castillo:'Castillo de la Concepción', museonaval:'Museo Naval',
  zulo:'El Zulo', cavite:'Héroes de Cavite y Santiago de Cuba', arqua:'Museo ARQVA',
  farocurra:'Faro de la Curra', faronavidad:'Faro de Navidad',
};
const photos = [
  ['palacio','El Ayuntamiento','Antiguas casas consistoriales, hacia 1893 · Autor desconocido · Dominio público','Cartagena_Old_City_Hall.jpg'],
  ['puerto','La entrada al puerto','Entre 1859 y 1910 · Fondo Trutat, Biblioteca de Toulouse · Sin restricciones conocidas','Entrée_du_port,_Carthagène,_Espagne_(11336449183).jpg'],
];
const store = 'cartagena-visitas-v1';
export function createAlbum(ids, storage) {
  const valid = new Set(ids);
  let found = new Set();
  try { found = new Set(JSON.parse(storage.getItem(store)).filter(id=>valid.has(id))); } catch { /* primera visita */ }
  return {
    get size() { return found.size; },
    has: id => found.has(id),
    add(id) {
      if (!valid.has(id) || found.has(id)) return;
      found.add(id);
      try { storage.setItem(store,JSON.stringify([...found])); } catch { /* colección de sesión */ }
    },
  };
}

export function createVisits({ guide, nav, auto, car, keys, renderer, sound, explorer, fly }) {
  const el = id => document.getElementById(id);
  const dialog = el('visits'), room = el('room'), page = el('visit-page'), options = el('options');
  const next = el('visit-next'), enter = el('visit-enter'), message = el('visit-message');
  const travel = el('time-enter');
  const travelLabel = () => ({es:'Viajar en el tiempo',en:'Travel back in time',fr:'Voyager dans le temps'})[el('language').value];
  const places = new Map(guide.places.map(p=>[p.id,p]));
  let storage;
  try { storage = localStorage; } catch { /* navegación privada */ }
  const album = createAlbum(places.keys(), storage);
  let route, index, interior, pointer, request = 0;
  const held = new Set();
  function node(parent, tag, text) {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    parent.append(n);
    return n;
  }
  function button(parent, label, action) {
    const b = node(parent,'button',label);
    b.onclick = action;
    return b;
  }
  function closeMenus() {
    dialog.close();
    options.close();
    keys.clear();
  }
  function target() { return route && places.get(route[index]); }
  function stop() {
    if (nav.destination?.visit) nav.cancel();
    route = null;
    next.hidden = true;
  }
  function follow(ids, i) {
    stop();
    auto.stop();
    guide.cancel();
    if (!el('guide').checked) el('guide').click();
    route = ids;
    index = i;
    const point = target();
    nav.cancel();
    if (!car.air && !car.spec.water) nav.go({...point, visit:true}, car);
    closeMenus();
  }
  function archive() {
    node(page,'p','Compara las fotografías de archivo con vistas de la simulación desde ángulos aproximados.');
    for (const [file,title,credit,url] of photos) {
      node(page,'h3',title);
      const pair = node(page,'div');
      pair.className = 'compare';
      for (const virtual of [false,true]) {
        const fig = node(pair,'figure');
        const image = node(fig,'img');
        image.alt = title + (virtual ? ' en Cartagena Virtual' : ' en la fotografía histórica');
        image.loading = 'lazy';
        image.src = './assets/history/'+file+(virtual ? '-virtual.webp' : '.jpg');
        node(fig,'figcaption',virtual ? 'Cartagena Virtual' : 'Archivo');
      }
      const link = node(page,'a',credit);
      link.href = 'https://commons.wikimedia.org/wiki/File:'+url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }
  function show(tab) {
    page.replaceChildren();
    message.textContent = '';
    for (const b of dialog.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed', b.dataset.tab === tab);
    if (tab === 'archive') archive();
    if (tab === 'routes') {
      const bar=node(page,'div');
      bar.id='time-destinations';
      const select=node(bar,'select');
      select.id='time-stop';
      select.setAttribute('aria-label',travelLabel());
      const groups=trails.map(([name])=>{
        const group=node(select,'optgroup');
        group.label=name;
        return group;
      });
      for (const [id,name] of Object.entries(timeStops)) {
        const group=groups[trails.findIndex(([, ,ids])=>ids.includes(id))]??groups[0];
        node(group,'option',name).value=id;
      }
      const current=guide.active?.id ?? target()?.id;
      if(Object.hasOwn(timeStops,current))select.value=current;
      button(bar,travelLabel(),()=>openRoom(select.value,true)).id='time-open';
      const filmLabel={es:'Ver documental',en:'Watch documentary',fr:'Voir le documentaire'}[el('language').value];
      const all=films.flat();
      button(page,filmLabel+' · Cartagena Virtual · 22 '+({es:'visitas',en:'stops',fr:'visites'}[el('language').value]),()=>openRoom(all[0],true,all)).id='film-all';
      node(page,'p','Conduce o camina hasta la baliza y detente para escuchar. Puedes pasar de parada cuando quieras. Al iniciar una ruta libre se detiene el piloto del tuk-tuk.');
      if (route) button(page,'Terminar ruta · '+target().name,()=>{stop();show(tab);});
      for (const [i,[name,text,ids]] of trails.entries()) {
        const card = node(page,'article');
        node(card,'h3',name);
        node(card,'p',text);
        const list = node(card,'ol');
        ids.forEach((id,i)=>button(node(list,'li'),places.get(id).name,()=>follow(ids,i)));
        button(card,'Empezar ruta →',()=>follow(ids,0));
        const film=films[i];
        button(card,filmLabel+' · '+film.length,()=>openRoom(film[0],true,film)).className='film-route';
      }
    }
    if (tab === 'chronicles') {
      const language=el('language').value;
      const watch={es:'Ver documental',en:'Watch documentary',fr:'Voir le documentaire'}[language];
      node(page,'p','Elige un documental o sigue las balizas de cada ruta. Para los montes y las baterías recomendamos el dron.');
      for(const film of chronicles){
        const ids=film.stops.map(s=>s.id);
        const card=node(page,'article');
        node(card,'h3',film.title);
        const list=node(card,'ol');
        film.stops.forEach((s,i)=>button(node(list,'li'),s.name,()=>follow(ids,i)));
        button(card,watch,()=>openRoom(ids[0],true)).className='film-route';
        button(card,'Empezar ruta →',()=>follow(ids,0));
      }
    }
    if (tab === 'rooms') {
      node(page,'p','Recreaciones interpretativas. Recorre cada espacio con las flechas, WASD o los botones de pantalla. Arrastra para girar.');
      for (const id of rooms) {
        const card = node(page,'article');
        node(card,'h3',places.get(id).name);
        button(card,'Entrar en 3D',()=>openRoom(id));
        button(card,'Ir a la baliza',()=>follow([id],0));
      }
    }
    if (tab === 'album') {
      node(page,'h3',album.size+' de '+places.size+' lugares descubiertos');
      node(page,'p','Detente dentro de una baliza o visita una sala para añadirla a tu colección. Selecciona un lugar para ir hasta él.');
      const list = node(page,'div');
      list.className = 'album';
      for (const [id,p] of places) {
        const found = album.has(id);
        const b = button(list,(found?'✓ ':'○ ')+p.name,()=>follow([id],0));
        b.classList.toggle('found',found);
      }
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  el('visit-open').onclick = () => show('routes');
  el('collection-open').onclick = () => show('album');
  el('visit-close').onclick = () => dialog.close();
  for (const b of dialog.querySelectorAll('[data-tab]')) b.onclick = () => show(b.dataset.tab);
  dialog.onclose = () => { request++; };
  next.onclick = () => {
    if (!route) return;
    if (index+1 < route.length) follow(route,index+1);
    else stop();
  };
  enter.onclick = () => { if (guide.active) openRoom(guide.active.id); };
  travel.onclick = () => {
    if (guide.active?.cues || Object.hasOwn(timeStops,guide.active?.id)) openRoom(guide.active.id,true);
  };
  async function openRoom(id,historical=false,ids=null) {
    const token = ++request;
    try {
      const film=historical && chronicles.find(f=>f.stops.some(s=>s.id===id));
      const module = film ? await import('./chronicles.js') : historical ? await import('./time-tour.js') : await import('./interiors.js');
      if (token !== request || (!dialog.open && guide.active?.id !== id)) return;
      el('room-name').textContent = places.get(id).name;
      el('room-exit').textContent = 'Salir';
      const lang=el('language').value, voice=el('voice').value;
      if(film) interior=module.createChronicle(film,film.stops.findIndex(s=>s.id===id),lang,sound.muted,fly,album);
      else if(ids) interior=createDocumentary({ids,places,titles:timeStops,lang,voice,muted:sound.muted,
        createTimeTour:module.createTimeTour,fly,album,room});
      else interior=historical ? module.createTimeTour(lang,voice,sound.muted,id,timeStops[id]) : module.createInterior(id);
    } catch {
      if (!dialog.open) show('rooms');
      message.textContent = 'No se pudo cargar la visita. Comprueba la conexión y vuelve a intentarlo.';
      return;
    }
    closeMenus();
    sound.context?.suspend();
    if(!ids) album.add(id);
    room.showModal();
  }
  el('room-exit').onclick = () => room.close();
  room.onclose = () => {
    held.clear(); pointer = null;
    interior?.dispose(); interior = null;
    if (!document.hidden) sound.unlock();
  };
  room.onkeydown = e => {
    e.stopPropagation();
    if(e.target.id==='time-seek')return;
    if (/^(Arrow|Key[WASD])/.test(e.code)) { e.preventDefault(); held.add(e.code); }
  };
  room.onkeyup = e => held.delete(e.code);
  addEventListener('blur',()=>{held.clear();pointer=null;});
  room.onpointerdown = e => {
    if (e.target.closest('button,input,#roman-art,#time-panel')) return;
    pointer = {id:e.pointerId,x:e.clientX};
    room.setPointerCapture(e.pointerId);
  };
  room.onpointermove = e => {
    if (pointer?.id !== e.pointerId || !interior) return;
    interior.move(0,(pointer.x-e.clientX)/18,0.06);
    pointer.x = e.clientX;
  };
  room.onlostpointercapture = e => { if (pointer?.id === e.pointerId) pointer = null; };
  for (const b of room.querySelectorAll('[data-step]')) {
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); held.add(b.dataset.step); };
    b.onlostpointercapture = () => held.delete(b.dataset.step);
  }
  function render(dt) {
    if (!room.open || !interior) return;
    const pressed = (arrow,key) => Number(held.has('Arrow'+arrow) || held.has('Key'+key));
    interior.move(pressed('Up','W')-pressed('Down','S'),pressed('Left','A')-pressed('Right','D'),dt);
    if(interior.illustrated)return;
    const cam = interior.camera;
    if (cam.aspect !== innerWidth/innerHeight) {
      cam.aspect = innerWidth/innerHeight;
      cam.updateProjectionMatrix();
    }
    renderer.render(interior.scene,cam);
  }
  function update() {
    const active = guide.active?.id;
    if (active) album.add(active);
    enter.hidden = !rooms.includes(active);
    travel.hidden = !guide.active?.cues && !Object.hasOwn(timeStops,active);
    if (!travel.hidden && travel.textContent !== travelLabel()) travel.textContent = travelLabel();
    if (auto.active || !el('guide').checked) { if (route) stop(); return; }
    if (!route || explorer.photo || document.body.classList.contains('clean')) return;
    const p = target();
    if (nav.destination && !nav.destination.visit) { stop(); return; }
    const distance = Math.hypot(p.x-car.x,p.z-car.z);
    if (!active && distance > 14) {
      const caption = 'Parada '+(index+1)+' de '+route.length+
        (p.id.startsWith('faro') ? ' · Acceso en lancha o dron' : nav.destination ? ' · Sigue el GPS' : ' · Sigue la flecha del minimapa');
      if (el('guide-caption').textContent !== caption) el('guide-caption').textContent = caption;
    }
    next.hidden = false;
    const label = index+1 === route.length ? 'Terminar' : 'Siguiente parada';
    if (active === p.id && guide.completed && index+1 < route.length) {
      follow(route,index+1);
      return;
    }
    if (next.textContent !== label) next.textContent = label;
  }
  function minimap(ctx,scale) {
    if (!route) return;
    const p = target(), dx = p.x-car.x, dz = p.z-car.z;
    const d = Math.hypot(dx,dz);
    if (d < 14) return;
    ctx.save();
    ctx.translate(ctx.canvas.width/2,ctx.canvas.height/2);
    ctx.rotate(Math.atan2(dz,dx));
    ctx.translate(Math.min(d*scale,ctx.canvas.width/2-12),0);
    ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-7,-8);ctx.lineTo(-4,0);ctx.lineTo(-7,8);ctx.closePath();
    ctx.fillStyle='#ffdc63';ctx.strokeStyle='#152a3a';ctx.lineWidth=2;ctx.fill();ctx.stroke();ctx.restore();
  }
  return { update, render, minimap, album, get paused() { return dialog.open || room.open; }, get target() { return target(); } };
}
