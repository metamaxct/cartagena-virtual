// Las distancias de la pintura se miden desde el origen de la vía.
// El grafo parte cada vía en aristas y mide desde el lado por el que entra el coche.
export function bindRoadRules(graph,plan){
  if(!plan)return;
  const paths=new Map(plan.paths.map(p=>[p.road,p]));
  const offsets=new Map();
  for(const edge of graph.edges){
    const path=paths.get(edge.road);
    if(!path)continue;
    const start=offsets.get(edge.road)??0,end=start+edge.len;
    offsets.set(edge.road,end);
    if(path.attr?.s>0)edge.speedLimit=path.attr.s/3.6;
    if(path.survey?.turns && end>=path.len-.01)edge.turns=path.survey.turns.split('|');
    const attach=(s,dir,type,point)=>{
      if(s<start-.001||s>end+.001)return;
      const at=dir>0?s-start:end-s;
      if(at<.001&&start>0&&dir>0)return;
      if(at<.001&&end<path.len-.001&&dir<0)return;
      (edge.rules??=[]).push({at,dir,type,point:{x:point.x,z:point.z}});
    };
    for(const item of path.approaches){
      if(item.source==='osm')attach(item.s,item.toward,item.type,item.node);
    }
    for(const z of path.zebras){
      if(z.source!=='osm')continue;
      attach(Math.max(0,z.s-z.depth/2-.6),1,'walk',z);
      if(!edge.oneway)attach(Math.min(path.len,z.s+z.depth/2+.6),-1,'walk',z);
    }
  }
}

export function approachLimit(car,dt,vehicles,player,walkers){
  let limit=car.edge.speedLimit??Infinity;
  car.ruleWait=false;
  for(let n=0;n<2;n++){
    const edge=n?car.next.edge:car.edge;
    if(!edge)break;
    const dir=n?car.next.dir:car.dir;
    const base=(n?car.edge.len:0)-car.s-car.hl;
    if(base>36)break;
    if(n&&edge.speedLimit)limit=Math.min(limit,Math.sqrt(edge.speedLimit**2+6*Math.max(0,base)));
    if(!edge.rules)continue;
    for(const rule of edge.rules){
      const gap=base+rule.at;
      if(rule.dir!==dir||gap<-.45||gap>36)continue;
      const {x,z}=rule.point;
      let halt=false;
      if(rule.type==='walk'){
        halt=walkers?.some(w=>w.active&&w.crossing&&Math.abs(w.y-car.y)<2.5
          && Math.hypot(w.crossing.x-x,w.crossing.z-z)<3.5);
        if(!halt)continue;
      }else{
        // La parada ha de ser completa; esperar en una cola no cuenta.
        if(rule.type==='stop'){
          if(car.stopRule!==rule){car.stopRule=rule;car.stopTime=0;}
          if(gap<.65&&car.v<.12)car.stopTime+=dt;
          halt=car.stopTime<1.15;
        }
        if(!halt&&gap<18){
          const conflict=v=>{
            if(v===car||v.edge===edge||Math.abs(v.y-car.y)>2.5)return false;
            const dx=x-v.x,dz=z-v.z;
            const front=dx*v.fx+dz*v.fz;
            const side=Math.abs(dx*v.fz-dz*v.fx);
            if(Math.abs(car.fx*v.fx+car.fz*v.fz)>.95)return false;
            return side<10&&front> -v.hl&&front<5+Math.min(19,(v.v??6)*1.9)
              && (v.v===undefined||v.v>.5||front<2);
          };
          halt=(player.hw>0&&conflict(player))||vehicles.some(v=>v.active&&conflict(v));
        }
      }
      const speed=halt?0:3.6;
      limit=Math.min(limit,Math.sqrt(speed*speed+6*Math.max(0,gap)));
      if(halt&&gap<12)car.ruleWait=true;
    }
  }
  return limit;
}
