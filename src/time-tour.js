import { voiceFile } from './voice-file.js';
import { gallery } from './roman-gallery.js';
import { modernGallery } from './modern-gallery.js';
import { cues as modernCues } from './modern-cues.js';
import { militaryGallery } from './military-gallery.js';
import { cues as militaryCues } from './military-cues.js';
import { maritimeGallery } from './maritime-gallery.js';
import { cues as maritimeCues } from './maritime-cues.js';
import { cues } from './time-cues.js';
import { createTheatre } from './roman-theatre.js';
import { cues as stopCues } from './roman-cues.js';
import { createRomanStop } from './roman-stops.js';

export function createTimeTour(lang,voice,muted,id='teatro',title='Teatro Romano') {
  const key = lang==='es' && voice==='cercana' ? 'es-cercana' : lang;
  const theatre = id==='teatro';
  const illustratedOnly=modernGallery[id]??militaryGallery[id]??maritimeGallery[id];
  const lines = (modernCues[id]??militaryCues[id]??maritimeCues[id]??(theatre?cues:stopCues[id]))[key];
  const view = illustratedOnly ? null : theatre ? createTheatre() : createRomanStop(id);
  const audio = new Audio();
  audio.preload=muted?'none':'auto';
  audio.src=voiceFile('time-tour/'+(theatre?'':id+'/')+key+'.mp3');
  // Las marcas del guion siguen en segundos del audio original.
  const rate=key==='es' ? 1 : 1.25;
  audio.defaultPlaybackRate=audio.playbackRate=rate;
  audio.preservesPitch=true;
  // La música es independiente de las cuatro locuciones. Un error de la
  // pista instrumental no interrumpe los subtítulos ni la visita.
  const music=new Audio();
  music.preload='none';
  music.src=new URL('../assets/time-tour/music/'+id+'.mp3',import.meta.url).href;
  music.loop=true;
  music.volume=.29;
  const pauseBoth=()=>{audio.pause();music.pause();};
  const el = id=>document.getElementById(id);
  const panel=el('time-panel'), caption=el('time-caption'), replay=el('time-replay'), toggle=el('time-toggle');
  const words = {
    es:['Recreación de época romana','Volver al presente','Pausar','Continuar','Repetir','Escuchar','Solo subtítulos'],
    en:['Roman reconstruction','Back to the present','Pause','Resume','Replay','Listen','Subtitles only'],
    fr:['Reconstitution romaine','Retour au présent','Pause','Continuer','Réécouter','Écouter','Sous-titres seuls'],
  }[lang];
  const labels={
    es:['Explorar en 3D','Ver lámina','Solo lámina','Comparar','Posición de la visita','Antes · Recreación','Foto'],
    en:['Explore in 3D','Illustration','Art only','Compare','Tour position','Then · Reconstruction','Photo'],
    fr:['Explorer en 3D','Illustration','Dessin seul','Comparer','Position de la visite','Autrefois · Reconstitution','Photo']
  }[lang];
  const art=el('roman-art'),plates=el('roman-plates'),mode=el('time-view'),compare=el('time-compare');
  const present=el('roman-present'),photos=el('roman-photos'),credit=el('roman-credit'),subject=el('roman-subject');
  const seek=el('time-seek'),clock=el('time-clock'),duration=lines.at(-1)[0];
  const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const {cuts:[a,b,c,d],shots}=illustratedOnly??gallery[id];
  let wantsArt=true,paired=true,active=0,photoOnly=false;
  if(illustratedOnly){
    const routeTitle=maritimeGallery[id]
      ? {es:'Ruta marítima',en:'Maritime heritage',fr:'Patrimoine maritime'}
      : militaryGallery[id]
        ? {es:'Ruta militar',en:'Military heritage',fr:'Patrimoine militaire'}
        : {es:'Cartagena modernista',en:'Art Nouveau Cartagena',fr:'Carthagène Art nouveau'};
    words[0]=routeTitle[lang];
    labels[0]={es:'Solo foto',en:'Photo only',fr:'Photo seule'}[lang];
  }
  const images=[],pictures=[];
  function showArt(value){
    wantsArt=value;
    art.hidden=!illustratedOnly&&(!images[0]?.ready||!value);
    const visible=images[active]?.ready||illustratedOnly&&pictures[active]?.ready?active:0;
    const hasPhoto=pictures[visible]?.ready;
    mode.hidden=illustratedOnly?!hasPhoto:!images[0]?.ready;
    mode.textContent=labels[illustratedOnly?(photoOnly?3:0):(art.hidden?1:0)];
    compare.hidden=art.hidden||(!hasPhoto&&paired);
    compare.textContent=labels[paired||photoOnly?2:3];
    el('tour-drawing').hidden=!!illustratedOnly&&hasPhoto&&(photoOnly||!images[visible]?.ready);
    present.hidden=!hasPhoto||(!paired&&!photoOnly&&images[visible]?.ready);
    images.forEach((img,i)=>{img.hidden=i!==visible;});
    pictures.forEach((img,i)=>{img.hidden=i!==visible;});
    const {year,author,license,url,caption}=shots[visible];
    subject.textContent=caption[lang];
    credit.href=url;
    credit.textContent=labels[6]+' '+year+' · '+author+' · '+license+' ↗';
  }
  el('roman-before').textContent=labels[5];
  // La vista general reaparece entre detalles y sirve de reserva durante
  // un salto. Los dos detalles sólo coinciden si se solapan sus precargas.
  function release(i){
    for(const list of [images,pictures]){
      const img=list[i];
      img.onload=null;
      img.removeAttribute('src');
      img.remove?.();
      delete list[i];
    }
  }
  function loadPair(i,priority){
    const shot=shots[i];
    for(const [folder,container,list,alt] of [
      ['plates',plates,images,title+' · '+words[0]+' '+(i+1)],
      ['photos',photos,pictures,shot.caption[lang]+' · '+shot.year]
    ]){
      const img=document.createElement('img');
      list[i]=img;
      img.decoding='async';
      img.fetchPriority=priority;
      img.alt=alt;
      img.hidden=true;
      img.onload=()=>{img.ready=true;showArt(wantsArt);};
      img.src=new URL('../assets/time-tour/'+folder+'/'+id+(i?'-'+i:'')+'.webp',import.meta.url).href;
      container.append(img);
    }
  }
  loadPair(0,'high');
  showArt(true);
  mode.onclick=()=>{
    if(!illustratedOnly)return showArt(art.hidden);
    photoOnly=!photoOnly;paired=!photoOnly;showArt(true);
  };
  compare.onclick=()=>{paired=!paired&&!photoOnly;photoOnly=false;showArt(true);};
  seek.max=duration/rate;
  seek.ariaLabel=labels[4];
  el('time-duration').textContent=time(duration/rate);
  panel.hidden=false;
  el('room-name').textContent=title+' · '+words[0];
  el('room-exit').textContent=words[1];
  replay.textContent=words[4];
  let silent=muted, paused=false, elapsed=0, failed=false, disposed=false;
  function refresh(){
    const seconds=elapsed/rate;
    if(Math.abs(Number(seek.value)-seconds)>.19 || !clock.textContent || elapsed>=duration){
      seek.value=seconds;
      clock.textContent=time(seconds);
    }
    const index=lines.findLastIndex(([start])=>start<=elapsed);
    const text=lines[index][1];
    const next=index>=a&&index<b?1:index>=c&&index<d?2:0;
    // Anticipar seis segundos de reproducción, también después de buscar.
    const ahead=elapsed+6*rate;
    if(index<b&&ahead>=lines[a][0]){
      if(!images[1])loadPair(1,next===1?'high':'low');
    }else if(images[1])release(1);
    if(index<d&&ahead>=lines[c][0]){
      if(!images[2])loadPair(2,next===2?'high':'low');
    }else if(images[2])release(2);
    if(next!==active){active=next;showArt(wantsArt);}
    const volume=.29*Math.max(0,Math.min(1,(duration-elapsed)/(rate*3)));
    if(music.volume!==volume)music.volume=volume;
    if(elapsed>=duration&&!music.paused)music.pause();
    if(caption.textContent!==text)caption.textContent=text;
    const label=failed?words[6]:silent?words[5]:paused?words[3]:words[2];
    if(toggle.textContent!==label)toggle.textContent=label;
    toggle.disabled=failed;
  }
  function play(){
    if(silent||paused||disposed||document.hidden)return;
    if(!audio.ended)audio.play().catch(error=>{
      if(disposed||error.name==='AbortError')return;
      music.pause();
      silent=true;
      failed=error.name!=='NotAllowedError';
      refresh();
    });
    if(elapsed<duration&&!music.ended)music.play().catch(()=>{});
  }
  function restart(){
    elapsed=0; paused=false;
    audio.currentTime=music.currentTime=0;
    play(); refresh();
  }
  replay.onclick=restart;
  seek.oninput=()=>{
    elapsed=Number(seek.value)*rate;
    clock.textContent=time(elapsed/rate);
    if(!silent){
      audio.currentTime=elapsed;
      music.currentTime=elapsed/rate;
      if((audio.paused||music.paused)&&!paused&&elapsed<duration)play();
    }
    view?.perform?.(elapsed/duration);
    refresh();
  };
  toggle.onclick=()=>{
    if(silent){silent=false;restart();return;}
    paused=!paused;
    if(paused)pauseBoth();else play();
    refresh();
  };
  const visibility=()=>{if(document.hidden)pauseBoth();else play();};
  document.addEventListener('visibilitychange',visibility);
  play(); refresh();
  return {...view,
    get finished(){return !paused && elapsed>=duration;},
    get silent(){return silent;},
    get paused(){return paused;},
    pauseSilent(){if(silent)paused=!paused;},
    get illustrated(){return !art.hidden;},
    move(forward,turn,dt){
      if(!illustratedOnly&&(forward||turn)&&wantsArt)showArt(false);
      if(!paused)elapsed=Math.min(duration,silent ? elapsed+dt*rate : audio.ended?duration:audio.currentTime);
      if(art.hidden){
        view.move(forward,turn,paused&&!turn&&!forward?0:dt);
        view.perform?.(elapsed/duration);
      }
      refresh();
      toggle.hidden=!silent && elapsed>=duration;
    },
    dispose(){
      disposed=true;
      document.removeEventListener('visibilitychange',visibility);
      pauseBoth();
      for(const track of [audio,music]){track.removeAttribute('src');track.load();}
      panel.hidden=true; toggle.hidden=false;
      mode.onclick=compare.onclick=seek.oninput=null;
      for(const img of [...images,...pictures])if(img){img.onload=null;img.removeAttribute('src');}
      plates.replaceChildren();
      photos.replaceChildren();
      art.hidden=true;seek.value=0;clock.textContent='';
      replay.onclick=toggle.onclick=null;
      view?.dispose();
    }
  };
}
