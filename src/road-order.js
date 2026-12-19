// Camino abierto de coste mínimo. La fila 0 parte de la posición actual.
// Las distancias son dirigidas, ya que el regreso puede ir por otra calle.
export function bestOrder(distances) {
  const n=distances.length-1;
  if(n<1 || n>10) return null;
  const memo=new Map();
  function solve(from,mask) {
    if(!mask) return {cost:0};
    const key=from*1024+mask;
    if(memo.has(key)) return memo.get(key);
    let cost=Infinity, next;
    for(let i=0;i<n;i++) if(mask & (1<<i)) {
      const candidate=distances[from][i]+solve(i+1,mask^(1<<i)).cost;
      if(candidate<cost){cost=candidate;next=i;}
    }
    const result={cost,next};
    memo.set(key,result);
    return result;
  }
  let from=0, mask=(1<<n)-1;
  const order=[];
  while(mask) {
    const {next}=solve(from,mask);
    if(next===undefined) return null;
    order.push(next);
    mask^=1<<next;
    from=next+1;
  }
  return order;
}

export function optimizeRoads(nav,car,points) {
  if(points.length<2 || points.length>10 || typeof Worker==='undefined') return null;
  return new Promise(resolve=>{
    let worker,timer;
    const done=order=>{
      clearTimeout(timer);
      worker?.terminate();
      resolve(order?.map(i=>points[i]) ?? null);
    };
    try {
      worker=new Worker(new URL('./road-worker.js',import.meta.url),{type:'module'});
      worker.onmessage=e=>done(e.data);
      worker.onerror=e=>{e.preventDefault();done(null);};
      timer=setTimeout(()=>done(null),8000);
      const graph=nav.networkFor(car);
      const stops=[car,...points].map(({x,z})=>{
        const hit=graph.nearest(x,z);
        return hit && [hit.x,hit.z,hit.t,hit.edge.id];
      });
      if(stops.some(s=>!s)) return done(null);
      // Transferir solo coordenadas y aristas. Conservar el grafo original para el GPS.
      const X=Float64Array.from(graph.X), Z=Float64Array.from(graph.Z);
      const arcs=new Float64Array(graph.all.length*4);
      for(const {a,b,id,cost,oneway} of graph.all){
        const i=id*4;
        arcs[i]=a; arcs[i+1]=b; arcs[i+2]=cost; arcs[i+3]=Number(oneway);
      }
      worker.postMessage({X,Z,arcs,alive:graph.alive,stops},[X.buffer,Z.buffer,arcs.buffer]);
    } catch { done(null); }
  });
}
