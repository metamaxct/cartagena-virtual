import * as THREE from '../vendor/three.module.js';

// Las coordenadas son destinos de juego, separados de los extremos de los diques.
export const missions = [
  ['rescate','Hombre al agua','storm','Recoge a dos náufragos y vuelve al punto de atención.',[100,2330],
    [[80,2540,'Rescatar'],[260,2740,'Rescatar'],[135,2220,'Desembarcar']]],
  ['busqueda','A la deriva','fog','Encuentra la lancha entre la niebla y entrega combustible.',[-20,640],
    [[80,820,'Señal'],[270,995,'Señal'],[390,810,'Repostar']]],
  ['suministros','Provisiones para La Curra','clear','Carga víveres en la bahía y entrégalos junto al faro.',[0,620],
    [[165,780,'Cargar'],[100,1080,'Paso'],[118,1180,'Entregar']]],
  ['escolta','Escolta al crucero','cloud','Abre camino desde la bocana. Espera al crucero en cada punto.',[165,1950],
    [[160,1715,'Escoltar'],[82,1420,'Escoltar'],[20,1180,'Escoltar'],[0,840,'Escoltar']]],
  ['faros','Guardia nocturna','clear','Faro de Navidad, La Curra y regreso a puerto. Sigue las luces.',[165,1940],
    [[120,1700,'Faro'],[65,1450,'Paso'],[105,1250,'Faro'],[30,1040,'Paso'],[0,660,'Puerto']]],
  ['sonar','El tesoro sumergido','clear','Localiza tres hallazgos por la distancia y el pulso del sonar.',[0,630],
    [[115,805,'Sondear'],[266,960,'Sondear'],[350,740,'Sondear']]]
].map(([id,title,weather,description,origin,points])=>({
  id,title,weather,description:description+' Frena dentro del círculo amarillo.',origin,points,
  kind:'mar',vehicle:'lancha',type:'Misión marítima',night:id==='faros'
}));

export function seaCourse(trial){
  const [x,z]=trial.origin;
  const gates=trial.points.map(([x,z,task])=>({x,z,task}));
  return {trial,gates,start:{x,z,heading:Math.atan2(gates[0].x-x,gates[0].z-z)},route:null};
}

function escort(run){
  const {x,z,heading}=run.course.start;
  return run.escort??={x:x-50*Math.sin(heading),z:z-50*Math.cos(heading),heading};
}

export function approach(run,car,dt){
  const g=run.course.gates[run.next];
  const distance=Math.hypot(car.x-g.x,car.z-g.z);
  const convoy=g.task==='Escoltar';
  let waiting=false;
  if(convoy){
    const ship=escort(run);
    const dx=g.x-ship.x,dz=g.z-ship.z,remaining=Math.hypot(dx,dz);
    const travel=Math.min(dt*12,Math.max(0,remaining-distance-40));
    if(travel>0){
      ship.heading=Math.atan2(dx,dz);
      ship.x+=travel*dx/remaining;
      ship.z+=travel*dz/remaining;
    }
    waiting=remaining-travel>59;
  }
  const near=distance<18, slow=Math.abs(car.speed)<10/3.6;
  run.hold=near&&slow&&!waiting?(run.hold||0)+dt:0;
  run.message=g.task+' · '+Math.round(distance)+' m · '+(!near?'Acércate':!slow?'Frena a menos de 10 km/h':waiting?'Espera al crucero':Math.min(100,Math.floor(run.hold*50))+' %');
  if(run.hold<2)return null;
  run.hold=0;
  return 'dentro';
}

// Los objetos solo existen durante la misión. dropView libera geometrías y materiales.
export function marineScene(course){
  const root=new THREE.Group(), target=new THREE.Group(), ring=new THREE.Mesh(
    new THREE.RingGeometry(17,18,48),new THREE.MeshBasicMaterial({color:0xffd24f,side:THREE.DoubleSide}));
  ring.rotation.x=-Math.PI/2;
  root.add(target);
  target.add(ring);
  function part(parent,geometry,color,x,y,z){
    const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color}));
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const box=(parent,w,h,l,c,x,y,z)=>part(parent,new THREE.BoxGeometry(w,h,l),c,x,y,z);
  const white=0xf5f2e4, blue=0x14384c, orange=0xff5215;
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,17,8),new THREE.MeshBasicMaterial({color:0xffd24f,transparent:true,opacity:.38,depthWrite:false}));
  beam.position.set(0,9,3);target.add(beam);
  const figures=course.gates.map(g=>{
    const f=new THREE.Group();target.add(f);
    if(g.task==='Rescatar'){
      part(f,new THREE.TorusGeometry(.85,.2,6,18),orange,0,.4,0).rotation.x=Math.PI/2;
      part(f,new THREE.SphereGeometry(.26,8,6),0xc48458,0,1.18,0);
      box(f,.7,.7,.45,orange,0,.65,0);
      box(f,.16,.9,.16,0xc48458,.52,1.23,0).rotation.z=-.42;
    }else if(g.task==='Repostar'){
      box(f,2.7,1.2,7,blue,0,.25,0);box(f,2,1.2,2.5,white,0,1.42,0);
      box(f,2.1,.4,2.6,blue,0,1.65,0);
    }else if(['Cargar','Entregar','Sondear'].includes(g.task)){
      box(f,1.8,1.4,1.4,0xad6a2a,0,.8,0);
      for(const x of [-.6,.6])box(f,.16,1.45,1.45,0xf6bf55,x,.8,0);
    }
    return f;
  });
  const ship=new THREE.Group();
  if(course.trial.id==='escolta'){
    root.add(ship);
    box(ship,13,5,55,blue,0,1,0);
    for(let i=0;i<4;i++){
      box(ship,12-i,2,51-i*5,white,0,4.5+i*2,0);
      box(ship,12.1-i,.7,51.1-i*5,blue,0,4.8+i*2,0);
    }
    for(const z of [-8,2])box(ship,4,5,4,orange,0,14,z);
  }
  return {root,draw(run,sea,time,car){
    const g=course.gates[run.next];
    target.visible=!!g;
    if(!g)return;
    target.position.set(g.x,sea.heightAt(g.x,g.z)+.28,g.z);
    const sonar=course.trial.id==='sonar';
    const dist=Math.hypot(g.x-car.x,g.z-car.z);
    target.visible=!sonar||dist<55;
    beam.visible=!sonar;
    figures.forEach((f,i)=>{f.visible=i===run.next;});
    if(ship.parent){
      const {x,z,heading}=escort(run);
      ship.position.set(x,sea.heightAt(x,z),z);
      ship.rotation.y=heading;
    }
  }};
}
