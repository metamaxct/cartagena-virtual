import {loadJson} from './resources.js';

// Los índices de todos los barrios son necesarios antes de crear el grafo vial.
// Descarga de dentro hacia fuera, con una o dos descompresiones simultáneas.
async function readSector(id){
  const res=await fetch('data/sectores/b1-'+id+'.bin',{signal:AbortSignal.timeout(15000)});
  if(!res.ok)throw Error('Sector '+id+' HTTP '+res.status);
  return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json();
}

export async function assembleDistricts(read,workers=2){
  let next=1,used=0;
  const {count,...base}=await read(0);
  const buildings=new Array(count);
  async function load(){
    while(next<=6){
      const rows=await read(next++);
      for(const [i,b] of rows){
        if(!Number.isInteger(i)||i<0||i>=count||buildings[i]||!b?.p?.length)throw Error('Sector inválido');
        buildings[i]=b;
        used++;
      }
    }
  }
  await Promise.all(Array.from({length:workers},load));
  if(used!==count)throw Error('Faltan edificios');
  return {...base,buildings};
}

export async function loadDistricts(){
  if(globalThis.DecompressionStream && globalThis.AbortSignal?.timeout){
    try{return await assembleDistricts(readSector,navigator.connection?.saveData?1:2);}
    catch(e){console.warn('Se recuperan los barrios del mapa completo',e);}
  }
  return loadJson('data/barrios.json',{optional:true,useWorker:true});
}
