// Puntos de escucha. Para lugares fuera del mapa, el enlace lleva a un punto temático.
export const sites = {
  aviones:'navidad', muralla:'punica', puerto:'punica2', escipion:'punica3', ciega:'ciega',
  teatro:'teatro', foro:'augusteum', termas:'molinete', anfiteatro:'anfiteatro', minas:'industria3',
  fortuna:'fortuna', salazones:'decumanoMerced', bizantina:'teatro', alcazaba:'castillo', casas:'teatro',
  alfonsi:'castillo', felipe:'moros', galeras:'galeras', peste:'caridad', darsena:'industria1',
  arsenal:'industria1', marina:'museonaval', canton:'per04', peral:'peral', molinete:'molinete',
  lucia:'ley04', puertas:'pasion3', estacion:'estacion', almarjal:'estacion', palacio:'palacio',
  mayor:'granhotel', hotel:'granhotel', bombardeo:'refugio', olite:'farocurra', refugio:'refugio',
  marmenor:'baterias3', refineria:'industria3', castillitos:'baterias1', excavacion:'teatro',
  asamblea:'per03', sierra:'industria3', socorro:'teatro', sanpedro:'industria1', resucitado:'pasion1',
  encuentro:'pasion2', campamento:'punica', batel:'arqua', catedral:'teatro', sanfrancisco:'per01',
  icue:'per02', campo:'per03', pecio:'arqua', museo:'teatro', cabo:'baterias3',
  baluarte:'memoria3', atalaya:'atalaya', espias:'memoria3', cavite:'cavite', velada:'cavite', piedad:'teatro', ramos:'teatro', victoria:'industria3', bahia:'industria3', riada:'memoria3', sangines:'galeras', s80:'museonaval'
};
export const modelCount = Object.keys(sites).length;
export function modelsAt(site) {
  return Object.keys(sites).filter(id=>sites[id]===site);
}
const key = 'cartagena-miniaturas-1';
const transient = {};
let snapshot, stored={};
function readBook(){
  try{
    const raw=localStorage.getItem(key);
    if(raw!==snapshot){
      const parsed=JSON.parse(raw);
      stored=parsed && typeof parsed==='object' ? parsed : {};
      snapshot=raw;
    }
  }catch{}
  return stored;
}
export function progress(id) {
  return transient[id] ?? readBook()[id] ?? {};
}
export function remember(id, change) {
  if (!Object.hasOwn(sites,id)) return;
  const book=readBook();
  transient[id] = {...(transient[id] ?? book[id]), ...change};
  try { localStorage.setItem(key,JSON.stringify({...book,[id]:transient[id]})); delete transient[id]; } catch {}
}
export function completed(){
  const book=readBook();
  return Object.keys(sites).filter(id=>(transient[id]??book[id])?.done).length;
}
export const miniLabel = (lang='es') => ({
  es:modelCount+' maquetas narradas', en:modelCount+' narrated models', fr:modelCount+' maquettes commentées'
})[lang];
