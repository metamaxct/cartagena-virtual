import * as T from '../../vendor/three.module.js';
import {decode,inflate} from './geometry-data.js';

let worker,number=0,idle;
const requests=new Map();
function shutdown(){
  worker?.terminate();worker=null;
  for(const resolve of requests.values())resolve(null);
  requests.clear();
}
export async function preparePieces(url){
  const r=await fetch(url);
  if(!r.ok)throw Error('No se encontró '+url);
  const buffer=await r.arrayBuffer();
  if(typeof Worker==='function'&&buffer.byteLength>65536){
    clearTimeout(idle);
    try{
      if(!worker){
        worker=new Worker(new URL('./geometry-worker.js',import.meta.url),{type:'module'});
        worker.onerror=worker.onmessageerror=shutdown;
        worker.onmessage=({data})=>{
          requests.get(data.id)?.(data.pieces);
          requests.delete(data.id);
          if(!requests.size)idle=setTimeout(shutdown,2500);
        };
      }
      // Conserva una copia comprimida hasta saber si el navegador admite el worker.
      const pieces=await new Promise(resolve=>{
        const id=++number;requests.set(id,resolve);worker.postMessage({id,buffer});
      });
      if(pieces)return pieces;
    }catch{shutdown();}
  }
  return decode(await inflate(buffer));
}
export function unpack(buffer){
  const out=new Map();
  for(const it of Array.isArray(buffer)?buffer:decode(buffer)){
    const g=new T.BufferGeometry();
    for(const [name,args] of Object.entries(it.attrs))g.setAttribute(name,new T.BufferAttribute(...args));
    g.setIndex(new T.BufferAttribute(it.index,1));
    g.userData={joints:it.joints};
    if(!out.has(it.name))out.set(it.name,[]);
    out.get(it.name)[it.lod]=g;
  }
  return out;
}
