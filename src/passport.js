import {completed,modelCount} from './mini-links.js';
import { collectionProgress, secrets, showCollection } from './passport-collection.js';

const key='cartagena-pasaporte-v1', galleryKey='cartagena-fotos-v1';
const secretIds=new Set(secrets.map(({id})=>id));
function read(storage,name){
  try{return JSON.parse(storage.getItem(name));}catch{return null;}
}
function write(storage,name,data){
  try{storage.setItem(name,JSON.stringify(data));return true;}catch{return false;}
}

// Las miniaturas se guardan aparte para que una cuota de fotos agotada no bloquee los sellos.
export function createPassport(storage,stories){
  const data=read(storage,key);
  const known=id=>Object.hasOwn(stories,id);
  const valid=ids=>Array.isArray(ids)?ids.filter(known):[];
  const seen=new Set(valid(data?.seen)), solved=new Set(valid(data?.solved).filter(id=>seen.has(id)));
  const shots=new Set(valid(data?.shots)), trail=data?.resume;
  const foundSecrets=new Set(Array.isArray(data?.secrets)?data.secrets.filter(id=>secretIds.has(id)):[]);
  let resume=Array.isArray(trail?.ids)&&trail.ids.every(known)&&Number.isInteger(trail.i)&&trail.ids[trail.i]?trail:null;
  let temporary=!storage, photos;
  function save(){
    temporary=!write(storage,key,{seen:[...seen],solved:[...solved],shots:[...shots],resume,secrets:[...foundSecrets]});
  }
  function gallery(){
    if(!photos){
      const old=read(storage,galleryKey);
      photos=Array.isArray(old)?old.filter(p=>p?.src?.startsWith?.('data:image/jpeg;base64,')).slice(0,12):[];
    }
    return photos;
  }
  function savePhotos(){
    while(!write(storage,galleryKey,photos)){
      if(photos.length<=1){temporary=true;break;}
      photos.pop();
    }
  }
  return {
    seen,solved,shots,gallery,secrets:foundSecrets,
    get temporary(){return temporary;},
    get resume(){return resume;},
    remember(ids,i){
      resume=ids?{ids,i}:null;
      save();
    },
    finish(id){if(known(id)&&!seen.has(id)){seen.add(id);save();}},
    answer(id){if(seen.has(id)){solved.add(id);save();}},
    discover(id){
      if (!secretIds.has(id) || foundSecrets.has(id)) return false;
      foundSecrets.add(id);
      save();
      return true;
    },
    photo({src,ids}){
      for(const id of valid(ids))shots.add(id);
      save();
      gallery().unshift({src,ids:valid(ids)});
      photos.length=Math.min(photos.length,12);
      savePhotos();
    },
    remove(i){gallery().splice(i,1);savePhotos();}
  };
}

function diploma(name,places,count,routes){
  const canvas=document.createElement('canvas');
  canvas.width=1600;canvas.height=1100;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fffaeb';ctx.fillRect(0,0,1600,1100);
  ctx.strokeStyle='#b18636';ctx.lineWidth=5;ctx.strokeRect(45,45,1510,1010);
  ctx.strokeStyle='#0a4851';ctx.lineWidth=2;ctx.strokeRect(64,64,1472,972);
  ctx.textAlign='center';
  function line(text,y,size,color='#0a4851',face='Georgia'){
    ctx.fillStyle=color;ctx.font=size+'px '+face;ctx.fillText(text,800,y,1320);
  }
  line('C A R T A G E N A   V I R T U A L',185,42,'#966b24','sans-serif');
  line('Diploma de exploración',345,104);
  line('Se concede a',458,44);
  line(name.trim()||'Visitante de Cartagena',590,94,'#966b24');
  line('por explorar el patrimonio de Cartagena',736,45);
  line(`${places} lugares · ${count} historias · ${routes} rutas`,802,38);
  line(new Date().toLocaleDateString('es-ES',{dateStyle:'long'}),950,34);
  const link=document.createElement('a');
  link.href=canvas.toDataURL();link.download='Diploma Cartagena Virtual.png';link.click();
}

export function showPassport({page,node,button,book,places,album,stories,groups,trails,discoveries,follow,open,quiz}){
  const total=Object.keys(stories).length;
  const progress=collectionProgress({places,album,book,trails});
  node(page,'h3','Pasaporte de Cartagena');
  const models=node(page,'a','Maquetas narradas · '+completed()+' / '+modelCount+' completadas ↗');
  models.href='./miniatura.html';
  models.target='_blank';
  models.rel='noopener';
  models.style.color='#ffdf97';
  if(book.temporary)node(page,'p','El navegador no permite guardar todos los recuerdos. Algunos solo estarán disponibles durante esta sesión.');
  const summary=node(page,'section');
  summary.className='passport-header';
  for(const [text,n,max] of [['Lugares',album.size,places.size],['Historias',book.seen.size,total],['Aciertos',book.solved.size,total]]){
    const block=node(summary,'div');
    node(block,'span',text);node(block,'strong',n+' / '+max);
    const progress=node(block,'progress');progress.max=max;progress.value=n;progress.ariaLabel=text;
  }
  const done=progress.eligible || book.seen.size===total&&album.size===places.size;
  if(done){
    const form=node(page,'div'), name=node(form,'input');
    name.placeholder='Tu nombre en el diploma';name.maxLength=50;name.ariaLabel=name.placeholder;
    button(form,'Descargar diploma',()=>diploma(name.value,album.size,book.seen.size,progress.completedRoutes)).id='passport-diploma';
  } else node(page,'p','Completa una ruta de patrimonio y desbloquea cuatro fotografías del álbum de monumentos para descargar tu diploma.');
  if(book.resume){
    const {ids,i}=book.resume;
    button(page,'Continuar ruta · '+stories[ids[i]]+' ('+(i+1)+'/'+ids.length+')',()=>follow(ids,i)).id='passport-resume';
  }
  showCollection({page,node,button,book,places,album,stories,follow,open,discoveries,progress});
  const section=label=>{
    const d=node(page,'details');node(d,'summary',label);return d;
  };
  const goals=section('Retos de exploración');
  goals.open=true;
  for(const [title,ids,check] of [
    ['Descubre los castillos',['castillo','atalaya','galeras','sanjulian','moros'],album],
    ['Encuentra los faros',['farocurra','faronavidad'],album],
    ['Fotografía la ruta modernista',groups[1][1],book.shots]
  ]){
    const remaining=ids.filter(id=>!check.has(id));
    const row=node(goals,'div');
    node(row,'span',title+' · '+(ids.length-remaining.length)+'/'+ids.length);
    if(remaining.length)button(row,'Ir a '+places.get(remaining[0]).name,()=>follow(remaining,0));
    else node(row,'strong','✓ Logrado');
  }
  node(goals,'p','Para el reto fotográfico, encuadra cada edificio a menos de 85 m y haz una foto.');
  const badges=node(page,'div');badges.className='passport-badges';
  const routes=section('Viajes en el tiempo y preguntas');
  node(routes,'p','Termina las narraciones con sonido o subtítulos para obtener las insignias. Puedes volver a contestar las preguntas.');
  for(const [title,ids] of groups){
    const count=ids.filter(id=>book.seen.has(id)).length;
    const badge=node(badges,'span',(count===ids.length?'✦ ':'')+title+' · '+count+'/'+ids.length);
    badge.classList.toggle('earned',count===ids.length);
    node(routes,'h3',title);
    for(const id of ids){
      const row=node(routes,'div');
      button(row,(book.seen.has(id)?'✓ ':'○ ')+stories[id],()=>open(id,true));
      if(book.seen.has(id))button(row,book.solved.has(id)?'✓ Repasar':'Pregunta',()=>quiz(id));
    }
  }
  const gallery=section('Mis fotos · '+book.gallery().length);
  function paint(){
    gallery.firstChild.textContent='Mis fotos · '+book.gallery().length;
    while(gallery.children.length>1)gallery.lastChild.remove();
    node(gallery,'p','Se conservan hasta 12 miniaturas recientes en este navegador. Las fotos originales se descargan al tomarlas.');
    const grid=node(gallery,'div');grid.className='album';
    book.gallery().forEach(({src,ids},i)=>{
      const cell=node(grid,'div'),img=node(cell,'img');
      img.alt=ids.map(id=>stories[id]).join(', ')||'Cartagena Virtual';img.src=src;
      button(cell,'Quitar miniatura',()=>{book.remove(i);paint();});
    });
  }
  paint();
  const stamps=section('Sellos de los monumentos');
  stamps.open=true;
  node(stamps,'p','Detente dentro de una baliza o visita una sala para sellar tu pasaporte. Pulsa un lugar para ir hasta él.');
  const list=node(stamps,'div');list.className='album stamps';
  for(const [id,p] of places){
    const found=album.has(id),b=button(list,'',()=>follow([id],0));
    node(b,'span',found?'✓':'○');b.append(p.name);b.classList.toggle('found',found);
  }
}
