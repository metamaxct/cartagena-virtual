import { sectorBounds } from './sector-bounds.js';

// Sólo para mallas grandes e inmutables. El identificador incluye los dos
// atributos completos y la versión de la partición. No se guarda geometría.
let database;
function openStore(){
  return database ??= new Promise((resolve,reject)=>{
    const req=indexedDB.open('cartagena-sector-bounds',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('v1');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=req.onblocked=()=>reject(new Error('Sin caché local'));
  });
}
async function keyFor(array){
  if(!array)return '-';
  const hash=await crypto.subtle.digest('SHA-256',array);
  return array.constructor.name+':'+Array.from(new Uint8Array(hash)).join('.');
}
async function cached(position,index){
  if(position.byteLength<1048576 || !self.indexedDB || !self.crypto?.subtle)return;
  const [db,a,b]=await Promise.all([openStore(),keyFor(position),keyFor(index)]);
  const key=a+'/'+b;
  const stored=await new Promise((resolve,reject)=>{
    const read=db.transaction('v1').objectStore('v1').get(key);
    read.onsuccess=()=>resolve(read.result);
    read.onerror=reject;
  });
  const expected=Math.ceil((index?.length??position.length/3)/768)*7;
  if(stored instanceof Float64Array && stored.length===expected)return stored;
  const boxes=sectorBounds(position,index);
  // Límite compartido por versiones del mapa. IndexedDB copia los datos al escribir.
  const store=db.transaction('v1','readwrite').objectStore('v1');
  const count=store.count();
  count.onsuccess=()=>{if(count.result>=128)store.openCursor().onsuccess=e=>e.target.result?.delete();};
  store.put(boxes,key);
  return boxes;
}
let gpu;
self.onmessage=async({data:{position,index,webgpu}})=>{
  let boxes,backend='CPU';
  if(webgpu)try{
    gpu??=import('./gpu-bounds.js').then(m=>m.gpuBounds());
    const compute=await gpu;
    if(compute){boxes=await compute(position,index);backend='WebGPU';}
  }catch{gpu=Promise.resolve(null);}
  boxes??=await cached(position,index).catch(()=>null) ?? sectorBounds(position,index);
  self.postMessage({boxes,backend},[boxes.buffer]);
};
