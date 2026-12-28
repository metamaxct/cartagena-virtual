import {modelsAt} from './mini-links.js';
import { crearPanel } from './lugares-panel.js';
import { specials } from './beacon-stories.js';
import { createPassport,showPassport } from './passport.js';
import { secretAt, secrets } from './passport-collection.js';
import { additions, beaconId, storiesAt, documentaries as chronicles } from './beacons.js';
import { createDocumentary } from './documentary.js';
export const trails = [
  ['Romana','Del teatro a las termas del foro',['teatro','augusteum','fortuna','decumanoMerced','molinete']],
  ['Modernista','De la estación al Ayuntamiento',['estacion','aguirre','granhotel','palacio']],
  ['Militar','De las fortificaciones al refugio',['sanjose','despenaperros','refugio','castillo','museonaval']],
  ['Marítima','Del muelle a los faros · Termina en lancha o dron',['zulo','cavite','arqua','farocurra','faronavidad']],
];
// El itinerario por carretera conserva sus cinco paradas céntricas.
export const films = trails.map(([, ,ids],i)=>i ? ids : [...ids,'decumano','anfiteatro','ciega']);
const illustrated = [...chronicles,...specials];
const byStory = new Map(illustrated.flatMap(f=>f.stops.map(s=>[s.id,f])));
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
  try { found = new Set(JSON.parse(storage.getItem(store)).map(id=>valid.has(id)?id:beaconId(id)).filter(id=>valid.has(id))); } catch { /* primera visita */ }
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

export function createVisits({ beginTravel, guide, nav, auto, car, keys, renderer, sound, explorer, fly, compareHistory, discoveries }) {
  const el = id => document.getElementById(id);
  const dialog = el('visits'), room = el('room'), page = el('visit-page'), options = el('options');
  const next = el('visit-next'), enter = el('visit-enter'), message = el('visit-message');
  const travel = el('time-enter'), picker=el('beacon-story'), followButton=el('beacon-follow');
  const travelLabel = () => ({es:'Viajar en el tiempo',en:'Travel back in time',fr:'Voyager dans le temps'})[el('language').value];
  const places = new Map(guide.places.map(p=>[p.id,p]));
  let storage;
  try { storage = localStorage; } catch { /* navegación privada */ }
  const album = createAlbum(places.keys(), storage);
  const stories={...timeStops,...Object.fromEntries(illustrated.flatMap(f=>f.stops.map(s=>[s.id,s.name])))};
  const groups=[...films.map((ids,i)=>[trails[i][0],ids]),
    ...chronicles.map(f=>[f.title,f.stops.map(s=>s.id)]),['Otros monumentos',specials.map(f=>f.stops[0].id)]];
  const book=createPassport(storage,stories);
  const notice=node(document.body,'div');
  notice.id='passport-discovery';
  notice.setAttribute('role','status');
  let nextSecretCheck=0, noticeTimer;
  function checkSecret() {
    if (book.secrets.size===secrets.length || car.air || car.spec.water || car.tunnel || Math.abs(car.speed)>1.5 || auto.active) return;
    const now=performance.now();
    if (now<nextSecretCheck) return;
    nextSecretCheck=now+350;
    const secret=secretAt(car.x,car.z,book.secrets);
    if (!secret || !book.discover(secret.id)) return;
    notice.textContent=`Secreto descubierto · ${secret.title}`;
    clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>{notice.textContent='';},4200);
  }
  addEventListener('cartagena-photo',e=>book.photo(e.detail));
  let standalone, pendingQuiz;
  const panel=crearPanel({guide,nav,car,keys,sound,sellado:id=>album.has(id),abreAlbum:()=>show('album'),
    alCerrar(){const y=dialog.scrollTop,z=page.scrollTop;if(dialog.open&&page.querySelector('#lugares-album')){show('album');dialog.scrollTop=y;page.scrollTop=z;}},
    bloqueado:()=>explorer.photo||auto.active||dialog.open||room.open||el('welcome').open});
  const journeyAlbum = {
    add:id=>album.add(beaconId(id)),
    finish(id){book.finish(id);pendingQuiz=id;}
  };
  const districtButton=button(el('visit-enter').parentNode,'Carthago Nova',()=>openRoom('teatro',false,null,true));
  districtButton.hidden=true;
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
  function target() { return route && places.get(beaconId(route[index])); }
  function stop() {
    if (nav.destination?.visit) nav.cancel();
    route = null;
    next.hidden = true;
  }
  function follow(ids, i) {
    if(el("welcome").open)beginTravel?.();
    stop();
    auto.stop();
    guide.cancel();
    if (!el('guide').checked) el('guide').click();
    route = ids;
    index = i;
    if(ids.length>1)book.remember(ids,i);
    const point = target();
    nav.cancel();
    if (!car.air && !car.spec.water) nav.go({...point, visit:true}, car);
    closeMenus();
  }
  function archive() {
    button(page,'Ayer y hoy · '+places.size+' balizas',()=>compareHistory(guide.active?.id));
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
  async function quiz(id){
    const token=++request;
    try {
      const {question}=await import('./passport-quiz.js');
      if(token!==request||room.open)return;
      show('quiz');
      question({page,node,button,book,stories,id,lang:el('language').value,back:()=>show('album')});
    }catch{show('album');message.textContent='No se pudo cargar la pregunta.';}
  }
  function downloadButton(card,film) {
    const download=button(card,'Guardar multimedia en este dispositivo',async()=>{
      const home=el('welcome').open;
      let lang=el(home?'start-language':'language').value;
      if(Array.isArray(film)&&lang==='es'&&el(home?'start-voice':'voice').value==='cercana')lang='es-cercana';
      try{
        const {cacheFilm}=await import('./film-download.js');
        await cacheFilm(film,lang,download);
      }catch{download.textContent='No hay conexión · Reintentar';}
    });
  }
  function show(tab) {
    request++;
    page.replaceChildren();
    message.textContent = '';
    for (const b of dialog.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed', b.dataset.tab === tab);
    if (tab === 'archive') archive();
    if(tab==='rooms'||tab==='routes'){
      button(page,'Pasear por Carthago Nova · siglo I',()=>openRoom('teatro',false,null,true)).id=tab==='rooms'?'roman-walk':'roman-route';
    }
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
      for (const film of illustrated) {
        const group=node(select,'optgroup');
        group.label=film.stops.length===1 ? places.get(film.stops[0].id).name : film.title;
        for (const s of film.stops) node(group,'option',s.name).value=s.id;
      }
      const current=guide.active?.id ?? target()?.id;
      if(current) select.value=Object.hasOwn(timeStops,current)||byStory.has(current)?current:storiesAt(current)[0]?.id;
      button(bar,travelLabel(),()=>openRoom(select.value,true)).id='time-open';
      const filmLabel={es:'Ver documental',en:'Watch documentary',fr:'Voir le documentaire'}[el('language').value];
      const all=films.flat();
      button(page,filmLabel+' · Cartagena Virtual · 22 '+({es:'visitas',en:'stops',fr:'visites'}[el('language').value]),()=>openRoom(all[0],true,all)).id='film-all';
      node(page,'p','Conduce o camina hasta la baliza y detente para escuchar. Puedes pasar de parada cuando quieras. Al iniciar una ruta libre se detiene el piloto del tuk-tuk.');
      if (route) button(page,'Terminar ruta · '+target().name,()=>{book.remember(null);stop();show(tab);});
      else if(book.resume){
        const {ids,i}=book.resume;
        button(page,'Continuar ruta · '+stories[ids[i]],()=>follow(ids,i));
      }
      for (const [i,[name,text,ids]] of trails.entries()) {
        const card = node(page,'article');
        node(card,'h3',name);
        node(card,'p',text);
        const list = node(card,'ol');
        ids.forEach((id,i)=>button(node(list,'li'),places.get(id).name,()=>follow(ids,i)));
        button(card,'Empezar ruta →',()=>follow(ids,0));
        const film=films[i];
        downloadButton(card,film);
        button(card,filmLabel+' · '+film.length,()=>openRoom(film[0],true,film)).className='film-route';
      }
    }
    if (tab === 'routes' || tab === 'chronicles') {
      const language=el(el('welcome').open?'start-language':'language').value;
      const watch={es:'Ver documental',en:'Watch documentary',fr:'Voir le documentaire'}[language];
      if(tab==='chronicles') node(page,'p','Elige un documental o sigue las balizas de cada ruta. Para los montes y las baterías recomendamos el dron.');
      for(const film of (tab==='routes' ? additions : [...additions, ...chronicles.filter(f=>!additions.includes(f))])){
        const ids=film.stops.map(s=>s.id);
        const card=node(page,'article');
        node(card,'h3',film.title);
        if(film.intro){
          node(card,'p',film.intro+' · Audio y texto en español.');
          const link=node(card,'a','Fuente histórica ↗');
          link.href=film.source;
          link.target='_blank';
          link.rel='noopener';
          link.style.color='inherit';
        }
        downloadButton(card,film);
        const list=node(card,'ol');
        film.stops.forEach((s,i)=>button(node(list,'li'),film.intro ? s.name+' · '+places.get(beaconId(s.id)).name : s.name,()=>follow(ids,i)));
        button(card,watch,()=>openRoom(ids[0],true,ids)).className='film-route';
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
      panel.album({page,cierra(){if(el('welcome').open)beginTravel?.();closeMenus();}});
      showPassport({page,node,button,book,places,album,stories,groups,trails,discoveries,follow,open:openRoom,quiz});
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
    else { if(route.length>1)book.remember(null);stop(); }
  };
  enter.onclick = () => { if (guide.active) openRoom(guide.active.id); };
  let lastChoice;
  function itinerary(id) {
    return byStory.get(id)?.stops.map(s=>s.id) ?? films.find(ids=>ids.includes(id)) ?? [];
  }
  function refreshFollow(){
    const ids=itinerary(picker.value);
    followButton.hidden=!!route || auto.active || ids.indexOf(picker.value)+1>=ids.length;
  }
  const history=el('beacon-history');
  history.onclick=()=>{if(guide.active) compareHistory(guide.active.id);};
  const chosenBySite=new Map();
  picker.onchange=()=>{
    if(guide.active)chosenBySite.set(guide.active.id,picker.value);
    refreshFollow();
  };
  followButton.onclick=()=>{
    const ids=itinerary(picker.value);
    follow(ids,ids.indexOf(picker.value)+1);
  };
  function updateTravel(active) {
    const lang=el('language').value;
    const state=[active,lang,route?.[index],auto.active,panel.visible].join('|');
    if(state===lastChoice)return;
    lastChoice=state;
    districtButton.hidden=!films[0].includes(active);
    picker.replaceChildren();
    const models=modelsAt(active), open=el('model-open');
    if(open){
      open.hidden=!models.length||panel.visible; // la tarjeta del lugar ya las ofrece
      open.textContent=({es:'Maquetas',en:'Models',fr:'Maquettes'})[lang]+' · '+models.length;
      open.onclick=()=>window.dispatchEvent(new CustomEvent('city-models',{detail:active}));
    }
    history.hidden=!active;
    history.textContent={es:'Ayer y hoy',en:'Then and now',fr:'Hier et aujourd’hui'}[lang];
    if(active) {
      if(Object.hasOwn(timeStops,active))node(picker,'option',timeStops[active]).value=active;
      const chapters=storiesAt(active);
      if(byStory.has(active) && !chapters.some(s=>s.id===active))
        node(picker,'option',byStory.get(active).stops[0].name).value=active;
      for(const s of chapters)
        node(picker,'option',(byStory.get(s.id)[lang]||byStory.get(s.id).title)+' · '+(s[lang]||s.name)).value=s.id;
      if(chosenBySite.has(active))picker.value=chosenBySite.get(active);
      if(route && beaconId(route[index])===active &&
         (byStory.has(route[index]) || Object.hasOwn(timeStops,route[index])))picker.value=route[index];
    }
    picker.hidden=picker.length<2;
    picker.ariaLabel={es:'Historia del lugar',en:'Story at this location',fr:'Histoire du lieu'}[lang];
    travel.hidden=!picker.length;
    travel.textContent=travelLabel();
    followButton.textContent={es:'Seguir ruta',en:'Continue route',fr:'Continuer'}[lang];
    refreshFollow();
  }
  travel.onclick = () => {
    if (picker.value && guide.active?.id===beaconId(picker.value)) openRoom(picker.value,true);
  };
  async function openRoom(id,historical=false,ids=null,district=false,external=false) {
    const token = ++request;
    try {
      const film=historical && byStory.get(id);
      const module = district ? await import('./roman-district.js') : film ? await import('./chronicles.js') : historical ? await import('./time-tour.js') : await import('./interiors.js');
      if (token !== request || (!external && !dialog.open && (district?!films[0].includes(guide.active?.id):guide.active?.id!==beaconId(id)))) return;
      el('room-name').textContent = district?'Carthago Nova · siglo I':places.get(beaconId(id)).name;
      el('room-exit').textContent = 'Salir';
      const home=el('welcome').open;
      const lang=el(home?'start-language':'language').value, voice=el(home?'start-voice':'voice').value;
      const muted=home?!el('start-sound').checked:sound.muted;
      standalone=historical&&!film&&!ids?id:null;
      pendingQuiz=null;
      if(district)interior=module.createRomanDistrict(lang,sound.muted);
      else if(film) {
        const story=film.stops.find(s=>s.id===id);
        // Desde una baliza se reproduce solo su capítulo, sin saltar al siguiente lugar.
        const selection=ids ? film : {...film,stops:[story]};
        interior=module.createChronicle(selection,0,lang,home?!el('start-sound').checked:sound.muted,fly,journeyAlbum);
      }
      else if(ids) interior=createDocumentary({ids,places,titles:timeStops,lang,voice,muted,
        createTimeTour:module.createTimeTour,fly,album:journeyAlbum,room});
      else interior=historical ? module.createTimeTour(lang,voice,muted,id,timeStops[id]) : module.createInterior(id);
    } catch {
      if (!dialog.open) show('rooms');
      message.textContent = 'No se pudo cargar la visita. Comprueba la conexión y vuelve a intentarlo.';
      return;
    }
    closeMenus();
    sound.context?.suspend();
    if(!ids && !district) journeyAlbum.add(id);
    room.showModal();
  }
  el('room-exit').onclick = () => room.close();
  room.onclose = () => {
    held.clear(); pointer = null;
    interior?.dispose(); interior = null;
    if(pendingQuiz&&!book.solved.has(pendingQuiz))quiz(pendingQuiz);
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
    if(standalone&&interior.finished){journeyAlbum.finish(standalone);standalone=null;}
    if(interior.illustrated)return;
    const cam = interior.camera;
    if (cam.aspect !== innerWidth/innerHeight) {
      cam.aspect = innerWidth/innerHeight;
      cam.updateProjectionMatrix();
    }
    renderer.render(interior.scene,cam);
  }
  function update() {
    checkSecret();
    panel.actualiza();
    const active = guide.active?.id;
    if (active) album.add(active);
    enter.hidden = !rooms.includes(active);
    updateTravel(active);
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
    const label = {es:['Siguiente parada','Terminar'],en:['Next stop','Finish'],fr:['Étape suivante','Terminer']}[el('language').value][Number(index+1===route.length)];
    if (!byStory.has(route[index]) && active === p.id && guide.completed && index+1 < route.length) {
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
  function watch(id,whole=false){
    const film=byStory.get(id);
    if(room.open || (!film && !Object.hasOwn(timeStops,id)))return;
    const ids=whole ? (film?.stops.map(s=>s.id) ?? films.find(list=>list.includes(id))) : null;
    return openRoom(id,true,ids,false,true);
  }
  return { update, render, minimap, album, show, watch, panel, get paused() { return dialog.open || room.open || panel.abierto; }, get target() { return target(); } };
}
