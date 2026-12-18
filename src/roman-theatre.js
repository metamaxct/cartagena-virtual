import * as THREE from '../vendor/three.module.js';
import { carve } from './roman-craft.js';
import { finishRomanScene } from './roman-finish.js';
import { cavea } from './roman-seating.js';

// Recreación interpretativa. Eje de escena hacia +Z, graderío en semicírculo.
export function createTheatre(district) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8dc9ed');
  scene.fog = new THREE.FogExp2('#fae1bb',.005);
  scene.add(new THREE.HemisphereLight(0xfff8ec,0xffd6c5,1.52));
  const sun = new THREE.DirectionalLight(0xffebc6,2.1);
  sun.position.set(-45,64,28);
  scene.add(sun);
  const cube = new THREE.BoxGeometry(), round = new THREE.CylinderGeometry(.46,.5,1,12);
  const ball = new THREE.IcosahedronGeometry(.5,1);
  const batches = new Map(), dummy = new THREE.Object3D();
  let passage=0;
  function part(geometry,x,y,z,w,h,d,color,yaw=0,roll=0) {
    dummy.position.set(x,y,z+passage);
    dummy.rotation.set(0,yaw,roll);
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    if (!batches.has(geometry)) batches.set(geometry,[]);
    batches.get(geometry).push([dummy.matrix.clone(),new THREE.Color(color)]);
  }
  const box = (...args)=>part(cube,...args);
  const cylinder = (x,y,z,w,h,c)=>part(round,x,y,z,w,h,w,c);
  let seed = 25;
  const rand = () => (seed = seed*16807%2147483647)/2147483647;
  const ivory='#fff0d4', grey='#817770', red='#b46451', sand='#e7c491';
  box(0,-.7,0,500,1,500,'#ad985f');
  for(let i=0;i<42;i++){
    const a=i*2.4;
    part(ball,135*Math.sin(a),-6,135*Math.cos(a),72,30+rand()*53,60,'#768569');
  }
  // Tejados, cipreses y pórtico al fondo.
  for(let i=0;i<84;i++){
    const x=rand()*164-82,z=-28-rand()*45,h=4+rand()*8;
    if(district&&x>10)continue;
    box(x,h/2,z,8,h,6,sand);
    for(const s of [-1,1]) box(x+s*2,h+.65,z,4.7,.32,6.6,'#a44f35',0,-s*.32);
    if(i%3===0)part(ball,x+4,h,z,2.5,14,2.5,'#3f613d');
  }
  // En la versión peatonal dejamos libres los dos accesos laterales.
  if(district)passage=4.6;
  cylinder(0,-.1,0,82,.22,'#cdac86');
  cylinder(0,.02,0,24,.08,'#f4dbb8');
  for(let j=0;j<28;j++){
    const a=j*Math.PI/28;
    box(10.65*Math.sin(a),.067,10.65*Math.cos(a),1.21,.025,.42,grey,a);
  }
  // Gradas con escaleras radiales y dos corredores transversales.
  const tiers=cavea(scene);
  for(let row=0;row<30;row++){
    const r=12.2+row*.86+(row>=10?1.4:0)+(row>=21?1.4:0);
    const y=.44+row*.48;
    for(let i=0;i<112;i++){
      const a=(i+.5)*Math.PI/112-Math.PI/2;
      const x=r*Math.sin(a),z=r*Math.cos(a);
      const lanes=row<10?6:8;
      const gap=Math.round((i+.5)*lanes/112);
      const stair=gap>0&&gap<lanes&&Math.abs(i+.5-gap*112/lanes)<1;
      const stone=stair?'#c2a282':['#e2c29f','#e9cea6','#dfbb91'][(row+i)%3];
      const arc=Math.PI/112;
      if(stair){
        tiers.block(r-.215,r-.215,.43,a,arc,y-.24,y-.48,stone,true);
        tiers.block(r+.215,r+.215,.43,a,arc,y,y-.24,stone,true);
      }else tiers.block(r,r,.86,a,arc,y,i===0||i===111?0:y-.48,stone,true);
      if(row===9||row===20)tiers.block(r+1.13,r+1.13,1.4,a,arc,y,0,'#c7ab8a');
      if(stair||row%2||rand()>.42)continue;
      const tunic=['#9c382b','#e2c795','#4a777b','#c7843c','#ede1c5'][Math.floor(rand()*5)];
      cylinder(x,y+.36,z,.48,.7,tunic);
      part(ball,x,y+.83,z,.32,.38,.32,'#ae7353');
      part(ball,x,y+.95,z,.34,.21,.34,'#48332c');
    }
  }
  const seating=tiers.build();
  scene.children.find(o=>o.name==='Cávea').position.z=passage;
  for(let i=-26;i<=26;i++){
    const a=i*Math.PI/52,x=42*Math.sin(a),z=42*Math.cos(a);
    box(x,7,z,2.63,14,4,sand,a);
    cylinder(x,16.6,z,.6,5.2,ivory);
    box(x,19.3,z,2.65,.55,2.6,grey,a);
    box(x,19.7,z,2.7,.32,3,'#af5038',a);
  }
  passage=0;
  // Frente escénico de dos órdenes. Tres exedras con puertas retranqueadas.
  box(0,.72,-6,57,1.45,12,'#b49a7e');
  for(let i=0;i<38;i++)box(0,1.47,-.15-i*.31,56,.06,.297,i%2?'#b87e52':'#c89060');
  for(let i=-13;i<=13;i++)box(i*2,.68,.03,1.53,1.1,.14,'#916957');
  for(const x of [-18,0,18]){
    box(x,8.5,-13,18,14.2,1,'#b98a64');
    box(x,4.5,-12.4,4.6,6,.45,ivory);
    box(x,4.32,-12.12,3.8,5.65,.25,'#4e3025');
    for(let j=-1;j<=1;j+=2){
      box(x+j*.94,4.33,-11.93,1.77,5.45,.14,'#713e28');
      for(const y of [2.4,4.3,6.2])box(x+j*.94,y,-11.81,1.75,.12,.1,'#be9052');
    }
    for(let k=0;k<2;k++){
      const base=1.5+k*7.45,h=k?6:6.5;
      for(const s of [-1,1]){
        box(x+s*6.8,base+h/2,-10,5,h,5,'#d7ad82');
        box(x+s*6.8,base+h/2,-7.42,3.8,h-1,.24,'#983f30');
        for(const offset of [2.8,4.7,7.9]){
          const px=x+s*offset,z=offset<4?-9.65:-6.55;
          box(px,base+.43,z,1.36,.86,1.35,grey);
          cylinder(px,base+1,z,1.26,.3,ivory);
          cylinder(px,base+h/2+.24,z,k?.76:.93,h-1.6,red);
          for(let l=0;l<3;l++)cylinder(px,base+h-.67+l*.23,z,.98+l*.2,.25,ivory);
          box(px,base+h-.05,z,1.52,.2,1.51,ivory);
        }
        for(const [dy,c] of [[0,grey],[.32,ivory],[.53,grey]]){
          box(x+s*6.6,base+h+dy,-9,5.1,.32,6.7+dy*.18,c);
          box(x+s*2.05,base+h+dy,-11.25,4.3,.32,3.9+dy*.18,c);
        }
      }
      for(const s of [-1,1])box(x+s*1.72,base+5.73,-9.08,3.83,.24,.68,ivory,0,-s*.36);
    }
    box(x,11.86,-12.35,4,4.8,.22,'#8e3c2b');
    box(x,9.52,-11.45,1.52,1.05,1.36,grey);
    box(x,10,-11.45,1.72,.23,1.5,ivory);
    cylinder(x,11.35,-11.45,1.04,2.6,ivory);
    for(const s of [-1,1])box(x+s*.49,11.84,-11.45,.25,1.12,.33,ivory,0,s*.14);
    part(ball,x,12.95,-11.45,.7,.85,.7,ivory);
  }
  for(const s of [-1,1]){
    box(s*30,7.8,-7,6,15.6,12,sand);
    box(s*30,15.75,-7,6.6,.6,12.7,grey);
    box(s*30,5,-.94,3.9,8,.2,'#633c31');
  }
  carve('teatro',box,cylinder,(...args)=>part(ball,...args),district?4.6:0);
  district?.(box,cylinder,(...args)=>part(ball,...args));
  for(const [geometry,items] of batches){
    const mesh=new THREE.InstancedMesh(geometry,new THREE.MeshLambertMaterial(),items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    scene.add(mesh);
  }
  const cleanup=finishRomanScene(scene,'teatro');
  const camera = new THREE.PerspectiveCamera(54,1,.45,235);
  const actor = new THREE.Group();
  const body = new THREE.InstancedMesh(round,new THREE.MeshLambertMaterial(),7);
  const head = new THREE.InstancedMesh(ball,new THREE.MeshLambertMaterial(),22);
  actor.add(body,head);
  scene.add(actor);
  function pose(mesh,index,x,y,z,w,h,d,color,angle=0) {
    dummy.position.set(x,y,z);
    dummy.rotation.set(0,0,angle);
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    mesh.setMatrixAt(index,dummy.matrix);
    mesh.setColorAt(index,new THREE.Color(color));
  }
  pose(body,0,0,.79,0,.72,1.36,.51,'#9b2031');
  pose(body,1,0,1.4,0,.83,.3,.49,ivory);
  pose(body,2,0,.92,0,.73,.11,.52,'#eaaf49');
  pose(body,3,-.56,1.56,0,.19,.77,.2,ivory,-.97);
  pose(body,4,.5,1.13,0,.19,.71,.2,ivory,.49);
  pose(body,5,-.88,1.77,0,.15,.25,.16,'#a26440',-.97);
  pose(body,6,.68,.77,0,.15,.25,.16,'#a26440',.49);
  pose(head,0,0,1.77,0,.44,.53,.42,'#422a21');
  pose(head,1,0,1.73,.14,.36,.45,.26,'#edbb75');
  pose(head,2,.34,.018,-.22,1.43,.035,.68,'#965e3b');
  pose(head,3,0,1.73,.27,.078,.147,.081,'#cc904c');
  pose(head,4,0,1.625,.242,.135,.086,.038,'#421e17');
  pose(head,5,-.88,1.79,0,.146,.245,.173,'#bb7954');
  pose(head,6,.68,.78,0,.142,.25,.17,'#bb7954');
  for(let i=0;i<2;i++){
    const s=i*2-1;
    pose(head,7+i,s*.086,1.774,.251,.084,.057,.044,'#3b1715');
    pose(head,9+i,s*.093,1.831,.238,.163,.052,.043,'#663221',-s*.24);
    pose(head,11+i,s*.154,.076,.067,.2,.125,.32,'#563427');
    pose(head,13+i,s*.213,1.674,.06,.105,.32,.18,'#603520');
  }
  for(let i=0;i<7;i++)pose(head,15+i,(i-3)*.058,1.963-.012*(i-3)**2,.155,.091,.132,.105,'#673520');
  actor.position.set(0,1.51,-10);
  actor.visible=false;
  function perform(progress){
    const t=THREE.MathUtils.clamp((progress-.58)/.32,0,1);
    actor.visible=t>0;
    actor.position.z=-10+8.3*t;
    actor.position.y=1.51+.055*Math.abs(Math.sin(t*12*Math.PI));
    actor.rotation.y=.27*Math.sin(t*Math.PI);
    if(!manual){
      const u=THREE.MathUtils.smoothstep(progress,.22,.96);
      radius=37-26*u;
      angle=-.39+.72*THREE.MathUtils.smoothstep(progress,0,1);
      move(0,0,0);
      camera.lookAt(0,6.8-2.66*u,-6);
    }
  }
  let angle=-.39,radius=37,manual=false;
  function move(forward,turn,dt){
    if(forward||turn)manual=true;
    if(!manual)angle=Math.min(.36,angle+dt*.031);
    angle=THREE.MathUtils.clamp(angle+turn*dt*.93,-1.47,1.47);
    radius=THREE.MathUtils.clamp(radius-forward*dt*9,6,39);
    camera.position.set(radius*Math.sin(angle),Math.max(3,3+(radius-11)*.54),radius*Math.cos(angle));
    camera.lookAt(0,6.8,-6);
  }
  move(0,0,0);
  return {scene,camera,move,perform,dispose(){
    cleanup();seating.dispose();
    scene.traverse(mesh=>{if(mesh.isInstancedMesh){mesh.dispose();mesh.material.dispose();}});
    for(const geometry of batches.keys())geometry.dispose();
  }};
}
