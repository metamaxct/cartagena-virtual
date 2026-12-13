import { cues } from './time-cues.js';
import { createTheatre } from './roman-theatre.js';
import { cues as stopCues } from './roman-cues.js';
import { createRomanStop } from './roman-stops.js';

export function createTimeTour(lang,voice,muted,id='teatro',title='Teatro Romano') {
  const key = lang==='es' && voice==='cercana' ? 'es-cercana' : lang;
  const theatre = id==='teatro';
  const lines = (theatre ? cues : stopCues[id])[key];
  const view = theatre ? createTheatre() : createRomanStop(id);
  const audio = new Audio(new URL('../assets/time-tour/'+(theatre?'':id+'/')+key+'.mp3',import.meta.url).href);
  const el = id=>document.getElementById(id);
  const panel=el('time-panel'), caption=el('time-caption'), replay=el('time-replay'), toggle=el('time-toggle');
  const words = {
    es:['Recreación de época romana','Volver al presente','Pausar','Continuar','Repetir','Escuchar','Solo subtítulos'],
    en:['Roman reconstruction','Back to the present','Pause','Resume','Replay','Listen','Subtitles only'],
    fr:['Reconstitution romaine','Retour au présent','Pause','Continuer','Réécouter','Écouter','Sous-titres seuls'],
  }[lang];
  panel.hidden=false;
  el('room-name').textContent=title+' · '+words[0];
  el('room-exit').textContent=words[1];
  replay.textContent=words[4];
  let silent=muted, paused=false, elapsed=0, failed=false, disposed=false;
  function refresh(){
    const text=lines.findLast(([start])=>start<=elapsed)[1];
    if(caption.textContent!==text)caption.textContent=text;
    const label=failed?words[6]:silent?words[5]:paused?words[3]:words[2];
    if(toggle.textContent!==label)toggle.textContent=label;
    toggle.disabled=failed;
  }
  function play(){
    if(silent||paused||disposed||document.hidden)return;
    audio.play().catch(error=>{
      if(disposed||error.name==='AbortError')return;
      silent=true;
      failed=error.name!=='NotAllowedError';
      refresh();
    });
  }
  function restart(){
    elapsed=0; paused=false;
    audio.currentTime=0;
    play(); refresh();
  }
  replay.onclick=restart;
  toggle.onclick=()=>{
    if(silent){silent=false;restart();return;}
    paused=!paused;
    if(paused)audio.pause();else play();
    refresh();
  };
  const visibility=()=>{if(document.hidden)audio.pause();else play();};
  document.addEventListener('visibilitychange',visibility);
  play(); refresh();
  return {...view,
    move(forward,turn,dt){
      view.move(forward,turn,dt);
      if(!paused)elapsed=silent ? elapsed+dt : audio.currentTime;
      view.perform?.(elapsed/lines.at(-1)[0]);
      refresh();
      toggle.hidden=!silent && audio.ended;
    },
    dispose(){
      disposed=true;
      document.removeEventListener('visibilitychange',visibility);
      audio.pause();audio.removeAttribute('src');audio.load();
      panel.hidden=true; toggle.hidden=false;
      replay.onclick=toggle.onclick=null;
      view.dispose();
    }
  };
}
