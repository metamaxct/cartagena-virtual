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
    edge.rules?.sort((a,b)=>a.at-b.at);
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
  car.ruleGap=Infinity;
  let nearestStop=Infinity;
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
          // Solo la línea más próxima puede consumir el tiempo de parada.
          if(gap<nearestStop){
            nearestStop=gap;
            if(car.stopRule!==rule){car.stopRule=rule;car.stopTime=0;}
            if(gap<.65&&car.v<.12)car.stopTime+=dt;
            halt=car.stopTime<1.15;
          }else halt=true;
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
      if(halt&&gap<12){
        car.ruleWait=true;
        car.ruleGap=Math.min(car.ruleGap,Math.max(0,gap));
      }
    }
  }
  if(nearestStop===Infinity)car.stopRule=null;
  return limit;
}

// La línea de detención puede caer justo al otro lado de un nudo.
export function signalLimit(car,perEdge){
  car.redWait=false;
  car.redGap=Infinity;
  for(let i=0;i<2;i++){
    const edge=i?car.next.edge:car.edge;
    const base=(i?car.edge.len:0)-car.s-car.hl;
    if(!edge||base>45)break;
    const controls=perEdge.get(edge);
    if(!controls)continue;
    for(const c of controls){
      const gap=base+c.stopAt;
      if(c.dir!==(i?car.next.dir:car.dir)||c.state===2||gap<-.3||gap>45)continue;
      // En ámbar hay que contar con el tiempo de reacción antes de
      // frenar. Evitar la detención brusca sobre la misma línea.
      if(c.state===1&&car.v*.42+car.v**2/10>gap)continue;
      car.redWait=true;
      car.redGap=Math.min(car.redGap,Math.max(0,gap));
    }
  }
  return Math.sqrt(6*car.redGap);
}

export function ringConflict(car,other,node){
  if(other===car||!other.active||!other.edge.road.r||other.redWait||other.stuck>3||
     Math.abs(other.y-car.y)>2.5)return false;
  const end=other.dir>0?other.edge.b:other.edge.a;
  const remain=other.edge.len-other.s;
  if(end===node)return remain<5+other.v*2.4;
  // El anillo suele estar partido a la altura de cada salida.
  const next=other.next.edge;
  return !!next?.road.r&&(other.next.dir>0?next.b:next.a)===node&&remain+next.len<5+other.v*2.4;
}

// Antes de invadir el carril contiguo, proyectar hasta el inicio del retorno.
// Debe caber el vehículo adelantado más una separación longitudinal.
export function passingClearance(car,slow,walkers){
  const seconds=72/Math.max(1,(car.v+car.cruise)*.5);
  const ahead=slow.s-car.s+seconds*Math.max(slow.v,slow.cruise);
  if(ahead+car.hl+slow.hl+Math.max(4,slow.v*.85)>72)return false;
  return !walkers?.some(w=>{
    if(!w.active||!w.crossing||Math.abs(w.y-car.y)>2.5)return false;
    const dx=w.crossing.x-car.x,dz=w.crossing.z-car.z;
    const front=dx*car.fx+dz*car.fz;
    return front>0 && front<104 && Math.abs(dx*car.fz-dz*car.fx)<10;
  });
}

export function safePassingZone(car,signals,roadside,player){
  const ahead=c=>c.dir===car.dir&&c.stopAt>=car.s-2&&c.stopAt<car.s+108;
  if(signals.get(car.edge)?.some(ahead)||car.edge.rules?.some(r=>
    r.dir===car.dir&&r.at>=car.s-2&&r.at<car.s+108))return false;
  const occupied=v=>{
    if(Math.abs(v.y-car.y)>2.5)return false;
    const dx=v.x-car.x,dz=v.z-car.z;
    const along=dx*car.fx+dz*car.fz,side=dx*car.fz-dz*car.fx;
    // Antes de salir, contar también a quien llega rápido por detrás.
    const closing=(v.vx??0)*car.fx+(v.vz??0)*car.fz-(car.v??0);
    return along> -32-Math.min(55,Math.max(0,closing)*2.5)&&along<102&&side>1&&side<6;
  };
  return !(player.hw&&occupied(player))&&!roadside.some(v=>(v.active||v.parked)&&occupied(v));
}

// Los dos coches deben alcanzar la misma incorporación a la misma altura.
// En una incorporación corta hay que mirar más allá de los últimos 14 m.
export function mergeConflict(car,other,node){
  if(car===other||!other.active||other.redWait||other.stuck>3||
     Math.abs(other.y-car.y)>2.5||!car.next?.edge||
     other.next?.edge!==car.next.edge||other.next.dir!==car.next.dir||
     (other.dir>0?other.edge.b:other.edge.a)!==node)return false;
  const incoming=car.edge.road.k.endsWith('_link');
  if(!incoming||other.edge.road.k.endsWith('_link'))return false;
  const gap=other.edge.len-other.s;
  return gap<5+other.v*2.7 && gap/Math.max(other.v,1)<(car.edge.len-car.s)/Math.max(1,car.v)+2;
}

export function gradeLimit(speed,pitch){
  // Pendiente descendente: más margen de frenado. En subida se pierde empuje.
  const slope=Math.min(.22,Math.max(0,Math.abs(pitch)-.04));
  return speed/(1+slope*(pitch<0?2.3:1.35));
}

// Tiempo hasta el cruce de trayectorias. No frenar por tráfico paralelo,
// vehículos que se alejan o un jugador que circula por otro nivel.
export function crossingLimit(car,player){
  if(!player.hw||Math.abs(player.y-car.y)>2.5)return Infinity;
  const dx=player.x-car.x,dz=player.z-car.z;
  if(dx*dx+dz*dz>65*65)return Infinity;
  const lateral=dx*car.fz-dz*car.fx;
  const across=player.vx*car.fz-player.vz*car.fx;
  if(Math.abs(across)<1.2||lateral*across>=0)return Infinity;
  const t=-lateral/across;
  if(t>2.8)return Infinity;
  const front=(dx+player.vx*t)*car.fx+(dz+player.vz*t)*car.fz;
  const room=front-car.hl-player.hw-1.6;
  if(front<=0||room>car.v*(t+1.1)+3||front+car.hl+player.hl<car.v*(t-.6))return Infinity;
  return Math.sqrt(7*Math.max(0,room));
}

// Señalizar la salida incluso si el ramal es tangente al anillo.
export function indicator(car){
  if(car.pass)return car.s<car.pass.start+18?-1:car.s>car.pass.end-25?1:0;
  if(car.changeTo!==car.changeFrom && car.s>=car.changeStart-7 && car.s<car.changeStart+car.changeLength)
    return Math.sign(car.changeTo-car.changeFrom);
  const next=car.next.edge;
  if(!next||car.edge.len-car.s>=Math.min(32,Math.max(15,car.v*2.7)))return 0;
  if(next.road.r)return 0;
  return car.edge.road.r?1:car.turnSide;
}

// En un giro a la izquierda ceder a quien sigue de frente. Una cola
// que alcanza el nudo tampoco deja espacio para entrar en el cruce.
export function junctionConflict(car,other,node){
  if(other===car||!other.active||Math.abs(other.y-car.y)>2.5)return false;
  const exit=car.next.edge;
  if(!exit)return false;
  if(other.edge===exit && other.dir===car.next.dir && other.v<1.2 &&
     Math.abs(other.off-car.next.off)<2 && other.s<car.hl*2+other.hl+2)return true;
  if(car.turnSide!==-1||other.redWait||other.stuck>3||other.turnSide===-1||
     (other.dir>0?other.edge.b:other.edge.a)!==node)return false;
  return car.fx*other.fx+car.fz*other.fz<-.78 && other.v>.5 &&
    other.edge.len-other.s<4+other.v*2.7;
}

export function passingTraffic(car,slow,other){
  if(!other.active||other===car||other===slow||other.edge!==car.edge||other.dir!==car.dir)return false;
  const d=other.s-car.s;
  if(d>=0)return d<100;
  const closing=Math.max(0,other.v-car.v);
  const exposed=72/Math.max(1,(car.v+car.cruise)*.5);
  return -d<Math.max(35+closing*2.5,12+closing*exposed);
}
