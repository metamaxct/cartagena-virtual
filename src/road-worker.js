import {findRoute} from './navigation.js';
import {bestOrder} from './road-order.js';

self.onmessage=({data:{X,Z,arcs,alive,stops}})=>{
  const out=Array.from({length:X.length},()=>[]), all=[];
  for(let i=0;i<arcs.length;i+=4){
    const id=i/4, a=arcs[i], b=arcs[i+1], oneway=Boolean(arcs[i+3]);
    all.push({id,a,b,cost:arcs[i+2],oneway});
    out[a].push({to:b,id});
    if(!oneway) out[b].push({to:a,id});
  }
  const graph={X,Z,out,all,alive};
  const targets=stops.map(([x,z,t,id])=>({x,z,t,edge:all[id]}));
  const distances=targets.map(a=>targets.slice(1).map(b=>
    a===b?0:findRoute(graph,a,b)?.distance ?? Infinity));
  self.postMessage(bestOrder(distances));
};
