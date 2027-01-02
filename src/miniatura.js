import { epocas, tarjetas, catalogo, lamina } from './diorama/catalogo.js';
import { di, idioma, idiomas, ponIdioma, deCatalogo } from './diorama/idioma.js';
import { modelsAt, remember, progress, completed } from './mini-links.js';

const $ = q=>document.querySelector(q);
const nav=$('nav'), main=$('main'), elige=$('#idioma'), search=$('#buscar'), filter=$('#estado');
const local=modelsAt(new URLSearchParams(location.search).get('site'));
const tr=(es,en,fr)=>({es,en,fr})[idioma()];
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const filtros=['', ...epocas.map(e=>e.id)].map(id=>{
  const b=document.createElement('button');
  b.onclick=()=>{history.replaceState(null,'',location.pathname+location.search+(id?'#'+id:''));filtra();};
  nav.append(b);
  return [id,b];
});
// Primer año representado en las maquetas que abarcan varios periodos.
const years={riada:1919,sangines:1612,bahia:1957,victoria:-900000,aviones:-115000,puerto:-215,muralla:-210,escipion:-209,minas:-100,ciega:20,
  teatro:90,foro:98,termas:90,anfiteatro:125,fortuna:150,salazones:400,bizantina:590,
  alcazaba:1200,casas:1200,alfonsi:1275,felipe:1576,galeras:1601,peste:1648,darsena:1754,
  arsenal:1775,marina:1785,canton:1873,sierra:1880,almarjal:1887,peral:1890,puertas:1899,
  molinete:1900,lucia:1900,campo:1900,estacion:1908,palacio:1908,catedral:1910,mayor:1916,hotel:1916,
  bombardeo:1936,refugio:1938,olite:1939,marmenor:1955,refineria:1960,castillitos:1977,
  excavacion:1990,asamblea:1992,pecio:2024,baluarte:1775,atalaya:1787,espias:1916,cavite:1923,s80:2026};
let shown=[];
const slider=$('#fecha'), destination=$('#destino');
function preview(){
  const id=shown[Number(slider.value)];
  if(!id)return;
  const item=deCatalogo(catalogo.find(d=>d.id===id));
  destination.href='./diorama.html#'+id;
  destination.querySelector('img').src=lamina(id);
  destination.querySelector('small').textContent=item.fecha;
  destination.querySelector('strong').textContent=item.nombre+' ↗';
  slider.setAttribute('aria-valuetext',item.fecha+' · '+item.nombre);
}
slider.oninput=preview;
function filtra(){
  const id=epocas.find(e=>e.id===location.hash.slice(1))?.id||'';
  shown=[];
  for(const s of main.children){
    let count=0;
    for(const card of s.querySelectorAll('a.tarjeta')){
      const k=card.hash.slice(1), m=progress(k);
      const match={all:true,near:local.includes(k),star:m.star,done:m.done,started:m.t>0}[filter.value];
      card.hidden=!!(id && s.dataset.epoca!==id)||!match||!normal(card.textContent+s.querySelector("h2").textContent).includes(normal(search.value.trim()));
      card.parentElement.hidden=card.hidden;
      if(!card.hidden){shown.push(k);count++;}
    }
    s.hidden=!count;
  }
  for(const [k,b] of filtros)b.setAttribute('aria-pressed',k===id);
  $('#resumen').textContent=shown.length+' '+tr('resultados','results','résultats')+' · '+completed()+' / '+catalogo.length+' '+tr('completadas','completed','terminées');
  shown.sort((a,b)=>(years[a]??2026)-(years[b]??2026));
  $('.linea').hidden=shown.length<2;
  slider.max=Math.max(0,shown.length-1);
  slider.value=0;
  slider.ariaLabel=tr('Línea del tiempo','Timeline','Frise chronologique');
  if(shown.length>1)preview();
  $('#serie').disabled=!shown.length;
  $('#offline').disabled=!shown.length||downloading;
}
$('#serie').onclick=()=>{
  location.href='./diorama.html?serie='+shown.join(',')+'#'+shown[0];
};
function escribe(){
  document.documentElement.lang=elige.value=idioma();document.title=di('miniatura');
  elige.ariaLabel=di('idioma'); nav.ariaLabel=di('filtrar');
  for(const e of document.querySelectorAll('[data-t]'))e.textContent=di(e.dataset.t);
  for(const [k,b] of filtros)b.textContent=k?deCatalogo(epocas.find(e=>e.id===k)).nombre:di('todasEpocas');
  search.placeholder=search.ariaLabel=tr('Buscar por lugar, época o año','Search place, period or year','Lieu, époque ou année');
  const prev=filter.value;
  filter.ariaLabel=tr('Colección','Collection','Collection');
  filter.replaceChildren();
  if(local.length)filter.add(new Option(tr('Esta baliza','This beacon','Cette balise'),'near'));
  for(const [value,name] of Object.entries({all:tr('Todas','All','Toutes'),star:tr('★ Favoritas','★ Favourites','★ Favoris'),started:tr('En curso','In progress','En cours'),done:tr('Completadas','Completed','Terminées')}))filter.add(new Option(name,value));
  if(prev)filter.value=prev;
  $('#offline').textContent=tr('Descargar selección','Download selection','Télécharger la sélection');
  $('#discard').textContent=tr('Borrar descargas','Clear downloads','Effacer les téléchargements');
  $('#serie').textContent=tr('▶ Ver en orden','▶ Play in order','▶ Lecture continue');
  if(parent!==window)$('.inicio').hidden=true;
  tarjetas(main);
  for(const a of main.querySelectorAll('a.tarjeta')){
    const k=a.hash.slice(1), m=progress(k), mark=document.createElement('small');
    if(m.t>0)mark.textContent='▶ '+tr('Continuar','Resume','Reprendre')+' · '+Math.floor(m.t/60)+':'+String(Math.floor(m.t%60)).padStart(2,'0');
    else if(m.done)mark.textContent='✓ '+tr('Completada','Completed','Terminée');
    mark.className='avance';
    if(mark.textContent)a.querySelector('.pie').append(mark);
    const star=document.createElement('button'), wrap=document.createElement('div');
    wrap.className='modelo';star.className='estrella';
    star.ariaLabel=tr('Favorita','Favourite','Favori')+' · '+a.querySelector('b').textContent;
    const paint=()=>{star.textContent=progress(k).star?'★':'☆';star.setAttribute('aria-pressed',!!progress(k).star);};
    star.onclick=()=>{remember(k,{star:!progress(k).star});paint();filtra();};
    paint();a.before(wrap);wrap.append(a,star);
  }
  filtra();
}
let downloading=false;
const cacheName='cv-models-v52';
const saved=$('#saved');
$('#offline').onclick=async()=>{
  if(downloading)return;
  downloading=true;
  const ids=[...shown],lang=idioma();
  $('#offline').disabled=$('#discard').disabled=true;
  try{
    if(!navigator.serviceWorker||!window.caches)throw Error();
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
    const manifest='src/diorama/packs.json';
    const {common,packs,sizes}=await (await fetch(manifest)).json();
    const cache=await caches.open(cacheName);
    const files=[...new Set([manifest,...common,...ids.flatMap(id=>[
      ...packs[id],...['mp3','json'].map(ext=>'assets/dioramas/voz/'+id+'-'+lang+'.'+ext)
    ])])];
    const existing=new Set((await cache.keys()).map(r=>r.url));
    const missing=files.filter(f=>!existing.has(new URL(f,location.href).href));
    const mb=Math.ceil(missing.reduce((sum,f)=>sum+(sizes[f]||0),0)/1e6);
    if(missing.length&&!confirm(tr('Descargar','Download','Télécharger')+' · '+ids.length+' · '+lang.toUpperCase()+' · ≈ '+mb+' MB?'))return;
    for(const [i,file] of missing.entries()){
      saved.textContent=(i+1)+' / '+missing.length;
      const response=await fetch(file,{headers:{'X-CV-Pack':'1'}});
      if(!response.ok||response.status===206)throw Error(file);
      await cache.put(file,response);
    }
    saved.textContent=tr('Disponibles sin conexión','Available offline','Disponibles hors ligne')+' · '+ids.length+' · '+lang.toUpperCase();
  }catch{
    saved.textContent=tr('Descarga incompleta. Revisa la conexión y el espacio disponible.','Download incomplete. Check your connection and storage.','Téléchargement incomplet. Vérifiez la connexion et le stockage.');
  }finally{downloading=false;$('#offline').disabled=!shown.length;$('#discard').disabled=false;}
};
$('#discard').onclick=async()=>{
  if(window.caches&&confirm(tr('¿Borrar todos los paquetes de maquetas?','Remove all model packs?','Supprimer tous les packs de maquettes ?'))){
    await caches.delete(cacheName);
    saved.textContent=tr('Paquetes eliminados','Packs removed','Packs supprimés');
  }
};
for(const [k,v] of Object.entries(idiomas))elige.add(new Option(v,k));
elige.onchange=()=>{ponIdioma(elige.value);escribe();};
search.oninput=filter.onchange=filtra;
addEventListener('hashchange',filtra);
addEventListener('pageshow',e=>{if(e.persisted)escribe();});
escribe();
