import {guests,encounters} from './encounters.js';
import {dramas} from './guide-dramas.js';
import { voiceFile } from './voice-file.js';
import { walkups } from './beacons.js';
import * as THREE from '../vendor/three.module.js';
import { cercanaText } from './guide-cercana.js';
import { FORT_STOPS, EXTRA_GUIDE_STOPS, GUIDE_APPROACHES, NARRATIONS } from './guide-text.js';

const byId = id => document.getElementById(id);
const radius = 14;
const locales = ['es','en','fr'];
const prompts = {
  es:['Detente en la baliza para escuchar','En camino','Repetir','Siguiente','Pausar ruta','Continuar','Sonido desactivado · M'],
  en:['Stop at the beacon to listen','On the way','Replay','Next','Pause tour','Continue','Muted · M'],
  fr:['Arrêtez-vous près de la balise pour écouter','En route','Réécouter','Suivant','Pause','Continuer','Son coupé · M'],
};

function markers(scene, world, places) {
  const group = new THREE.Group();
  group.name = 'Balizas de la audioguía';
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d');
  c.fillStyle = '#0c3446';
  c.strokeStyle = '#60f2d8';
  c.lineWidth = 6;
  c.beginPath(); c.arc(64,64,59,0,Math.PI*2); c.fill(); c.stroke();
  c.lineWidth = 10;
  c.beginPath(); c.arc(64,65,32,Math.PI,2*Math.PI); c.stroke();
  c.fillStyle = '#fff';
  for (const x of [27,83]) c.fillRect(x,62,18,29);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const icon = new THREE.SpriteMaterial({map:texture,depthWrite:false});
  const border = new THREE.MeshBasicMaterial({ color:0x55eed7,side:THREE.DoubleSide,transparent:true,opacity:0.73,depthWrite:false });
  const circle = new THREE.RingGeometry(radius - 0.25,radius,64).rotateX(-Math.PI/2);
  const pin = new THREE.RingGeometry(1.7,2.0,32).rotateX(-Math.PI/2);
  for (const p of places) {
    const point = new THREE.Group();
    point.position.set(p.x,world.heightAt(p.x,p.z)+0.34,p.z);
    const sprite = new THREE.Sprite(icon);
    sprite.position.y = 4;
    point.add(sprite,new THREE.Mesh(circle,border),new THREE.Mesh(pin,border));
    point.name = p.name;
    group.add(point);
  }
  scene.add(group);
  return group;
}

export function createGuide({scene, world, car, sound, auto, tours, current}) {
  const panel = byId('audioguide'), select = byId('language'), enable = byId('guide');
  const voice = byId('voice');
  const useCercana = () => select.value === 'es' && voice.value === 'cercana';
  const label = byId('guide-place'), time = byId('guide-time'), caption = byId('guide-caption');
  const language = byId('guide-lang'), replay = byId('guide-replay'), skip = byId('guide-skip'), tour = byId('guide-tour');
  const places = [...tours.sights,...FORT_STOPS,...EXTRA_GUIDE_STOPS].filter(p => NARRATIONS[p.id])
    .map(p => ({...p,...GUIDE_APPROACHES[p.id]}));
  places.push(...walkups.map(p=>({...p,...GUIDE_APPROACHES[p.id]})));
  // Al detenerse se oye la introducción. El botón abre el relato ilustrado completo.
  const meet=byId('guide-meet'),showPortrait=encounters(scene,world);
  let guest=null;
  const brief = (point) => guest || select.value === 'es' ? undefined : point.cues?.[select.value][1][0];
  const group = markers(scene,world,places);
  let clip, track, elapsed = 0, settled = 0, anchor, completed = false, suspended = false, loading = false;
  let generation = 0, delay = 0, startedAt = 0;
  let words = [];
  let captionKey = null;
  const cache = new Map();
  const cacheLimit = matchMedia('(pointer:coarse)').matches || navigator.deviceMemory <= 4 ? 1 : 3;
  try {
    const lang = localStorage.getItem('guia-idioma');
    if (locales.includes(lang)) select.value = lang;
    if (localStorage.getItem('guia-voz') === 'cercana') voice.value = 'cercana';
    enable.checked = localStorage.getItem('guia-balizas') !== 'no';
  } catch { /* Sin almacenamiento local. */ }
  voice.parentElement.hidden = select.value !== 'es';

  function cancel() {
    delay=0;
    generation++;
    if (clip) { clip.stop(); clip.disconnect(); }
    guest = clip = track = null;
    elapsed = settled = 0;
    completed = loading = false;
    captionKey = null;
    caption.textContent = '';
  }
  function change() {
    voice.parentElement.hidden = select.value !== 'es';
    cancel();
    auto.restartCommentary();
    try {
      localStorage.setItem('guia-idioma',select.value);
      localStorage.setItem('guia-voz',voice.value);
      localStorage.setItem('guia-balizas',enable.checked ? 'si':'no');
    } catch { /* Preferencias de esta sesión. */ }
  }
  select.onchange = voice.onchange = enable.onchange = change;
  language.onclick = () => { select.value = locales[(locales.indexOf(select.value)+1)%3]; change(); };
  function listen(person){
    const place=track;
    cancel();sound.unlock();
    if(person && place){
      track=place;guest=person;settled=1;
      words=dramas[guest[0]].split(/\s+/);
    }
  }
  if(meet)meet.onclick=()=>{if(track)listen(guest?null:guests[track.id]);};
  replay.onclick = () => { if(guest)return listen(guest);cancel(); auto.restartCommentary(); sound.unlock(); };
  skip.onclick = () => { cancel(); auto.skip(); };

  let warmed='';
  async function buffer({id,cues},person) {
    const key = person ? "personajes/"+person[0]+"-es" : cues && select.value !== 'es' ? 'cronicas/'+id+'-'+select.value :
      'guide/'+(!cues && useCercana() ? 'es-cercana' : select.value) + '/' + id;
    if (!cache.has(key)) {
      if (cache.size >= cacheLimit) cache.delete(cache.keys().next().value);
      const data = fetch(voiceFile(key+'.mp3'),{signal:AbortSignal.timeout?.(12000)})
        .then(r=>{ if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })
        .then(bytes=>sound.context.decodeAudioData(bytes))
        .catch(e=>{if (cache.get(key) === data) cache.delete(key);throw e;});
      cache.set(key,data);
      // Los documentales completos pueden ocupar decenas de MB una vez decodificados.
      // El reproductor mantiene su propia referencia durante la escucha.
      data.then(buffer=>{
        if(buffer.length*buffer.numberOfChannels*4 > 12*1024*1024 && cache.get(key)===data) cache.delete(key);
      },()=>{});
    }
    return cache.get(key);
  }
  async function speak() {
    const token = generation;
    loading = true;
    try {
      const data = await buffer(track,guest);
      if (token !== generation || sound.muted || suspended) return;
      clip = sound.context.createBufferSource();
      clip.buffer = data;
      clip.connect(sound.context.destination);
      startedAt = sound.context.currentTime - elapsed;
      const end = brief(track) ?? data.duration;
      clip.start(0, Math.min(elapsed,end), Math.max(0,end-elapsed));
      // La descarga puede terminar entre dos fotogramas, incluso en un móvil lento.
      sound.setNarrating(true);
      clip.onended = () => {
        if (token !== generation) return;
        completed = true;
        clip?.disconnect();
        clip = null;
      };
    } catch { /* Se mantienen los subtítulos si la voz aún no está en la caché. */ }
    finally { if (token === generation) loading = false; }
  }
  function pause(value) {
    if (value === suspended) return;
    suspended = value;
    if (value) {
      generation++;
      clip?.stop(); clip?.disconnect(); clip = null;
      loading = false;
    }
  }
  const put = (el,s) => { if (el.textContent !== s) el.textContent = s; };
  function update(dt,walking,photo,destination) {
    const tuk = current()==='tuktuk' && !walking;
    const guided = tuk && auto.active;
    if (guided || !enable.checked) destination = null;
    const hidden = photo || document.body.classList.contains('clean');
    group.visible = enable.checked && !hidden && !guided;
    const x = car.x, y = car.air?.y ?? 0, z = car.z;
    const moved = anchor && Math.hypot(x-anchor.x,y-anchor.y,z-anchor.z) > 0.12;
    if (!guided && (moved || Math.abs(car.speed)>0.09)) {
      if (track) cancel();
      anchor ??= {};
      anchor.x = x; anchor.y = y; anchor.z = z;
      settled = 0;
    } else {
      anchor ??= {x,y,z};
      settled += dt;
    }
    let near, nearestSquared = Infinity;
    const reach=car.air?550:210, altitude=car.air?.agl||0;
    places.forEach((p,i)=>{
      const squared = (car.x-p.x)**2+(car.z-p.z)**2;
      const marker = group.children[i];
      if (destination && destination.id !== p.id) { marker.visible = false; return; }
      marker.visible = squared < reach*reach;
      if (marker.visible) marker.children[0].scale.setScalar(Math.min(9,1.55+Math.sqrt(squared+altitude*altitude)*0.03));
      if (squared < nearestSquared) {nearestSquared=squared;near=p;}
    });
    const distance=Math.sqrt(nearestSquared);
    showPortrait(near && guests[near.id] && group.visible && distance<42 && !car.tunnel ? near : null);
    if(near && distance<radius+30 && !guided && enable.checked && !sound.muted && sound.context
        && !near.cues && Math.abs(car.speed)<8 &&
       !globalThis.navigator?.connection?.saveData && !['2g','slow-2g'].includes(globalThis.navigator?.connection?.effectiveType)){
      const request=near.id+select.value+voice.value;
      if(request!==warmed){
        warmed=request;
        buffer(near).catch(()=>{});
      }
    }
    const inZone = enable.checked && !car.tunnel && distance<=radius;
    const point = guided ? auto.current : (inZone && settled>0.6 ? near : null);
    if (track && track.id!==point?.id) cancel();
    if (point && !track) {
      track=point;
      elapsed=0;
      const text = point.cues ? point.cues[select.value][0][1] : NARRATIONS[point.id][select.value];
      words=(!point.cues && useCercana() ? cercanaText(point.id,text) : text).split(/\s+/);
    }
    if (clip && sound.muted) { generation++; clip.stop(); clip.disconnect(); clip=null; }
    if (track && !suspended && !completed) {
      if (!sound.muted && sound.context && !clip && !loading && delay<=0) {delay=3; speak();}
      if (clip) elapsed = sound.context.currentTime - startedAt;
      else if (!loading) elapsed+=dt;
      if (elapsed>=(brief(track)??clip?.buffer.duration??(guest?words.length/2.5:27))) completed=true;
    }
    delay=Math.max(0,delay-dt);
    const hidePanel = hidden || !(tuk || inZone || track || destination);
    if(panel.hidden!==hidePanel) panel.hidden=hidePanel;
    if (panel.hidden) return;
    const lang=select.value, msg=prompts[lang];
    const focus = track || (guided ? auto.target : destination || (inZone ? near : null));
    if(meet){
      const person=!guided && track && guests[track.id];
      meet.hidden=!person;
      if(person)put(meet,guest?({es:'Volver a la guía',en:'Guide',fr:'Guide'})[lang]:
        ({es:'Escuchar a ',en:'Listen to ',fr:'Écouter '})[lang]+person[1]+(lang==='es'?'':' · ES'));
    }
    put(label,guest?.[1]||focus?.name || 'Tuk-tuk');
    put(time,guided ? (auto.current ? Math.ceil(auto.remaining)+' s' : msg[1]) : Math.round(distance)+' m');
    put(language,lang.toUpperCase());
    replay.hidden=!track; skip.hidden=!guided; tour.hidden=!tuk || !!destination;
    put(replay,msg[2]);put(skip,msg[3]);put(tour,guided?msg[4]:msg[5]);
    if (track) {
      const size=11;
      const offset=Math.min(Math.floor((words.length-1)/size), Math.floor(elapsed/(brief(track)||clip?.buffer.duration||(guest?words.length/2.5:24))*words.length/size))*size;
      const key = `${track.id}:${offset}:${sound.muted}`;
      if (key !== captionKey) {
        captionKey = key;
        put(caption,(sound.muted ? msg[6]+' · ' : '') + words.slice(offset,offset+size).join(' '));
      }
    } else if (guided || inZone || !destination) {
      captionKey = null;
      put(caption,guided ? 'Tuk-tuk · '+(auto.index+1)+' / '+auto.stops.length : inZone ? msg[0] : '');
    }
  }
  function minimap(ctx,scale) {
    if(!group.visible)return;
    const {width,height}=ctx.canvas;
    ctx.save();
    for(const p of places) {
      const x=(p.x-car.x)*scale,z=(p.z-car.z)*scale;
      if(x*x+z*z>(width/2-5)**2)continue;
      ctx.strokeStyle='#1ce5c0';ctx.fillStyle='#063c49';
      ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(width/2+x,height/2+z,radius*scale,0,2*Math.PI);ctx.stroke();
      ctx.beginPath();ctx.arc(width/2+x,height/2+z,4,0,2*Math.PI);ctx.fill();ctx.stroke();
    }
    ctx.restore();
  }
  return {update,cancel,pause,minimap,places,group,world,get active(){return track;},get playing(){return !!clip&&!completed;},get completed(){return completed;}};
}
