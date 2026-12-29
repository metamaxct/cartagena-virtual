// Las huellas de colisión y la red viaria permanecen disponibles para el GPS.
export function geography(keys=[],request=async key=>{
  const r=await fetch(new URL('../data/geo68/'+key+'.json',import.meta.url),{signal:AbortSignal.timeout?.(12000)});
  if(!r.ok)throw Error(r.status);
  return r.json();
}){
  const table=new Map(),industry=new Map(),resident=new Map(),pending=new Set(),retry=new Map();
  const cells=keys.map(key=>{const [i,j]=key.split('_').map(Number);return {key,x:i*720+360,z:j*720+360};});
  let listener=()=>{};
  let X=Infinity,Z=Infinity,R,dirty=true,notify=()=>{};
  function change(key,data,add){
    const changed=new Set();
    for(const [list,map] of [[data.roofs,table],[data.industry,industry]])for(const row of list){
      if(add)map.set(row[0],row);else map.delete(row[0]);
      changed.add(row[0]);
    }
    if(add)resident.set(key,data);else resident.delete(key);
    if(changed.size)notify(changed);
    listener(key,data,add);
  }
  async function load(cell){
    const {key}=cell;
    pending.add(key);
    try{
      const data=await request(key);
      if(!Array.isArray(data.roofs)||!Array.isArray(data.industry))throw Error(key);
      if(cell.d<R+950)change(key,data,true);
      retry.delete(key);
    }catch{retry.set(key,Date.now()+15000);}
    finally{pending.delete(key);dirty=true;}
  }
  function update({x,z},radius){
    if(!dirty && radius===R && (x-X)**2+(z-Z)**2<80**2 &&
      (!retry.size||![...retry.values()].some(t=>t<=Date.now())))return;
    dirty=false;X=x;Z=z;R=radius;
    const queue=[];
    for(const c of cells){
      if(retry.get(c.key)<=Date.now())retry.delete(c.key);
      c.d=Math.hypot(Math.max(0,Math.abs(c.x-x)-360),Math.max(0,Math.abs(c.z-z)-360));
      if(c.d>radius+950 && resident.has(c.key))change(c.key,resident.get(c.key),false);
      if(c.d<radius+360&&!resident.has(c.key)&&!pending.has(c.key)&&!(retry.get(c.key)>Date.now()))queue.push(c);
    }
    queue.sort((a,b)=>a.d-b.d);
    return Promise.all(queue.slice(0,3-pending.size).map(load));
  }
  return {table,industry,resident,pending,update,bind(fn){notify=fn;},subscribe(fn){
    listener=fn;
    for(const [key,data] of resident)fn(key,data,true);
  }};
}