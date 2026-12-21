import { cues as modern } from './modern-cues.js';
import { cues as military } from './military-cues.js';
import { cues as maritime } from './maritime-cues.js';
import { cues as teatro } from './time-cues.js';
import { cues as roman } from './roman-cues.js';
import { stories } from './beacons.js';
import { specials } from './beacon-stories.js';

const cues={teatro,...modern,...military,...maritime,...roman};
for(const s of [...stories,...specials.flatMap(f=>f.stops)])cues[s.id]=s.cues;

export function challenge(id,lang){
  // La respuesta se extrae de la misma pista que oyó el visitante.
  const text=(cues[id][lang] ?? cues[id].es)[1][1];
  const quote=text.match(/^.{42,260}?[.!?](?= |$)/u)?.[0]??text;
  const pool=Object.keys(cues).filter(k=>k!==id);
  const choices=[id];
  while(choices.length<3)choices.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  for(let i=2;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [choices[i],choices[j]]=[choices[j],choices[i]];
  }
  return {quote,choices};
}
export function question({page,node,button,book,stories,id,lang,back}){
  const words={
    es:['¿A qué historia pertenece este fragmento?', '¡Correcto!', 'Inténtalo de nuevo', 'Pasaporte', 'Volver a la ciudad'],
    en:['Which story is this excerpt from?', 'Correct!', 'Try again', 'Passport', 'Back to the city'],
    fr:['De quel récit vient cet extrait ?', 'Bravo !', 'Réessayez', 'Passeport', 'Retour en ville']
  }[lang];
  const {quote,choices}=challenge(id,lang);
  node(page,'h3',words[0]);
  node(page,'p','«'+quote+'»');
  const buttons=choices.map(k=>button(page,stories[k],()=>{
    if(k===id){
      book.answer(id);
      message.textContent='✓ '+words[1];
      for(const b of buttons)b.disabled=true;
    }else message.textContent=words[2];
    buttons[choices.indexOf(k)].disabled=true;
  }));
  const message=node(page,'strong');message.setAttribute('role','status');
  button(page,words[3],back);
  button(page,words[4],()=>page.closest('dialog').close());
}
