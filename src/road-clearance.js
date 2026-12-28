import {isTrafficStreet} from './street-plan.js';
import {segmentDistance,SEA_LIMIT} from './world.js';

// El índice contiene TODOS los ramales que pisan la celda, no solo el eje más
// próximo. Medir el borde pintado de cada uno, sin confundir paseo con calzada.
export function roadClearance(world,segments,halfLane){
  const report={checked:{},changes:[]};
  function distance(x,z){
    let gap=Infinity;
    for(const {a,b,road} of segments(x,z)){
      if(road.span||!isTrafficStreet(road))continue;
      const d=segmentDistance(x,z,a,b).d-halfLane(road);
      if(d<gap)gap=d;
    }
    return gap;
  }
  function fit(type,x,z,r,{axis,half=0,limit=1.6,valid,prefer,generated=false}={}){
    report.checked[type]=(report.checked[type]??0)+1;
    const steps=Math.ceil(half/.4);
    function free(u,v,moving){
      for(let i=-steps;i<=steps;i++){
        const s=steps?half*i/steps:0;
        const a=u+(axis?.[0]??0)*s,b=v+(axis?.[1]??0)*s;
        if(distance(a,b)<r+.06)return false;
        if(moving&&(world.buildingAt(a,b)||world.heightAt(a,b)<SEA_LIMIT+.2||
          world.obstacleAt(a,b)||world.decks.at(a,b)?.bridge))return false;
      }
      return !moving||!valid||valid(u,v);
    }
    if(free(x,z,false))return {x,z};
    let best=null,score=Infinity;
    // Buscar en la misma acera, sin saltar al lado opuesto ni atravesar fachadas.
    if(!generated)for(let i=1;i<=Math.ceil(limit/.2);i++){
      const d=Math.min(limit,i*.2);
      if(d>score)break;
      for(let k=0;k<24;k++){
        const a=k*Math.PI/12,u=x+d*Math.cos(a),v=z+d*Math.sin(a);
        const cost=d+(prefer?prefer(u-x,v-z):0);
        if(cost>=score||!free(u,v,true)||Math.abs(world.heightAt(u,v)-world.heightAt(x,z))>1.1)continue;
        if(d>1 && world.buildingAt((x+u)/2,(z+v)/2))continue;
        best={x:u,z:v};score=cost;
      }
    }
    report.changes.push({type,x,z,to:best});
    return best;
  }
  return {fit,distance,report};
}
