import * as THREE from '../vendor/three.module.js';

// Escenas interpretativas. Las piezas de igual geometría se dibujan en una sola llamada.
export function createRomanStop(id) {
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(54,1,.05,190);
  scene.name=id;
  const clay='#a94f34', wine='#842b25', cream='#f7e4bf', ochre='#d29c5b', gold='#dcab52';
  const slate='#535660', wood='#76432b', dark='#34272a', olive='#486137', teal='#286666';
  const cube=new THREE.BoxGeometry(), shaft=new THREE.CylinderGeometry(.46,.5,1,14);
  const ball=new THREE.IcosahedronGeometry(.5,1), cone=new THREE.CylinderGeometry(.03,.5,1,12);
  const arch=new THREE.TorusGeometry(1,.17,6,20,Math.PI);
  const batches=new Map(), dummy=new THREE.Object3D();
  let seed=127;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function shape(geo,x,y,z,w,h,d,color,yaw=0,roll=0) {
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,yaw,roll);
    dummy.updateMatrix();
    if(!batches.has(geo))batches.set(geo,[]);
    batches.get(geo).push([dummy.matrix.clone(),new THREE.Color(color)]);
  }
  const box=(...args)=>shape(cube,...args);
  const cyl=(x,y,z,w,h,c)=>shape(shaft,x,y,z,w,h,w,c);
  const oval=(...args)=>shape(ball,...args);
  function column(x,z,h,c){
    const w=h*.135;
    cyl(x,h/2,z,w,h,c);
    for(const [a,b] of [[.035,1.55],[.093,1.28],[.9,1.24],[.95,1.56]])cyl(x,a*h,z,w*b,h*.054,cream);
    box(x,h,z,w*1.6,.18,w*1.6,cream);
    for(const s of [-1,1])oval(x+s*w*.56,h*.94,z+w*.56,w*.43,w*.46,.2,gold);
  }
  function person(x,z,c,y=0,k=1){
    const skin='#bb7954';
    cyl(x,y+.84*k,z,.57*k,1.14*k,c);
    cyl(x,y+1.01*k,z,.59*k,.08*k,wood);
    oval(x,y+1.61*k,z,.36*k,.44*k,.37*k,skin);
    oval(x,y+1.73*k,z,.4*k,.25*k,.42*k,dark);
    for(const s of [-1,1]){
      cyl(x+s*.12*k,y+.16*k,z,.14*k,.32*k,skin);
      box(x+s*.3*k,y+1.13*k,z,.125*k,.58*k,.14*k,skin,0,s*.14);
    }
    oval(x+.18*k,y+.01,z-.12*k,1.04*k,.026,.64*k,'#86664c');
  }
  function pot(x,z,y,k=1){
    oval(x,y+.4*k,z,.56*k,.7*k,.56*k,clay);
    cyl(x,y+.77*k,z,.21*k,.26*k,clay);
    cyl(x,y+.93*k,z,.31*k,.08*k,ochre);
    for(const s of [-1,1])shape(arch,x+s*.16*k,y+.65*k,z,.14*k,.17*k,.15*k,ochre,0,-s*.85);
  }
  function tileFloor(n,depth){
    for(let i=-n;i<=n;i++)for(let j=-depth;j<=depth;j++){
      const border=Math.abs(i)===n-1||Math.abs(j)===depth-1;
      box(i,-.045,j,.992,.09,.992,border?slate:(i+j)%2?cream:'#ead4aa');
      if(!border)box(i,.006,j,.46,.014,.46,(i+j)%2?wine:teal,Math.PI/4);
    }
  }
  function archway(x,z,w,h){
    const r=w/2;
    box(x,(h-r)/2,z,w,h-r,.1,dark);
    for(let i=0;i<20;i++){
      const a=i*Math.PI/19;
      box(x+Math.cos(a)*r*.49,h-r+Math.sin(a)*r*.49,z,.14*w,r*1.03,.12,dark,0,a-Math.PI/2);
    }
    shape(arch,x,h-r,z+.12,r,r,r,clay);
    for(const s of [-1,1])box(x+s*r,(h-r)/2,z+.12,.3*r,h-r,.3,clay);
  }
  function landscape(){
    box(0,-.25,0,180,.34,180,'#c7aa72');
    for(let i=0;i<30;i++){
      const a=i*2.4;
      oval(63*Math.sin(a),-4,63*Math.cos(a),41,22+rand()*20,38,'#70846b');
      const x=rand()*60-30,z=(id==='anfiteatro'?-49:-22)-rand()*13,h=3+rand()*5;
      box(x,h/2,z,6,h,5,cream);
      for(const s of [-1,1])box(x+s*1.5,h+.5,z,3.55,.18,5.6,clay,0,-s*.33);
    }
    for(let i=0;i<29;i++){
      const clearance=id==='anfiteatro'?40:id==='molinete'?18:10;
      const x=(i%2?1:-1)*(clearance+rand()*18),z=rand()*30-21;
      cyl(x,1.5,z,.28,3,wood);
      oval(x,3.5,z,1.75,6+rand()*4,1.7,olive);
    }
  }
  const indoor=id==='fortuna'||id==='augusteum';
  scene.background=new THREE.Color(indoor?'#e7c796':'#94cae4');
  scene.fog=new THREE.FogExp2('#efd9b7',indoor?.008:.015);
  scene.add(new THREE.HemisphereLight(0xfff6e5,0xe5b68f,indoor?1.12:1.55));
  const sun=new THREE.DirectionalLight(0xffecd2,indoor?1.36:1.95);
  sun.position.set(-6,10,5);scene.add(sun);
  if(!indoor)landscape();
  let radius=11,min=5,max=14,focus=0,height=2,limit=.75,angle=-.28;
  if(id==='augusteum'){
    tileFloor(9,11);radius=9;max=10;focus=2.65;height=2.45;limit=.53;
    box(0,4,-8,19,8,.35,ochre);
    for(const s of [-1,1]){
      box(s*8.6,4,0,.4,8,18,wine);
      for(let z=-6;z<10;z+=3)column(s*5.5,z,6.6,teal);
      box(s*5.5,6.94,1,1.7,.55,17,cream);
      for(let i=1;i<=3;i++){
        const x=s*i*2.32;
        box(x,3.54,-7.76,2.1,6.3,.16,wine);
        box(x,3.5,-7.64,1.8,5.8,.12,gold);
        box(x,3.5,-7.56,1.68,5.67,.1,clay);
      }
      column(s*2.05,-5.7,6.2,'#b86352');
      box(s*1.22,7.06,-5.7,2.8,.28,1.5,cream,0,-s*.4);
      person(s*3.48,-1.7,s===1?cream:clay);
      pot(s*3.4,-5.6,0,1.55);
    }
    box(0,6.47,-5.7,5.45,.36,1.55,cream);
    box(0,3.36,-7.73,3.65,6,.22,wine);
    for(let i=0;i<4;i++)box(0,.14+i*.28,-5.76,5-i*.43,.28,4.2-i*.43,cream);
    box(0,1.63,-5.7,2.1,1.04,1.66,teal);
    box(0,1.65,-4.84,1.45,.56,.08,gold);
    cyl(0,3.48,-5.7,1.18,2.72,cream);
    oval(0,5.17,-5.7,.74,.92,.78,cream);
    oval(0,5.49,-5.73,.8,.42,.88,'#d7c6a9');
    for(let j=0;j<5;j++)box(0,3.53+j*.16,-5.13,1.16,.11,.08,'#e5cda2',0,.46);
    box(-.7,4.24,-5.7,.34,1.36,.41,cream,0,-.22);
    box(.99,5,-5.7,.34,1.54,.41,cream,0,-.7);
    oval(1.51,5.64,-5.7,.35,.47,.36,cream);
    for(let z=-7;z<12;z+=1.55)box(0,7.94,z,18,.28,.3,wood);
    box(0,8.17,0,18,.2,22,'#bb8252');
  }else if(id==='fortuna'){
    radius=5.45;min=3.9;max=5.65;focus=1.35;height=2.05;limit=.84;
    tileFloor(6,6);
    box(0,2.6,-5.2,13,5.2,.3,wine);
    box(0,5.35,0,13,.4,13,wood);
    for(const s of [-1,1]){
      box(s*5.9,2.6,0,.24,5.2,12,clay);
      for(let z=-4;z<7;z+=1.55)box(s*5.74,2.4,z,.14,4.8,.14,gold);
      for(let z=-4;z<7;z+=1.55)box(0,5.06,z,12,.21,.23,dark);
      pot(s*4.2,-2.8,0,1.52);
    }
    for(const y of [.74,4.45])box(0,y,-4.96,12,.13,.18,gold);
    for(let x=-4;x<=4;x+=2){
      box(x,2.6,-4.96,1.9,3.46,.11,gold);
      box(x,2.6,-4.88,1.81,3.37,.1,x%4?teal:wine);
      oval(x,2.9,-4.79,1.17,1.34,.1,gold);
      oval(x,2.9,-4.72,1.06,1.23,.1,dark);
      oval(x,3,-4.64,.52,.65,.16,'#d79e6b');
      oval(x,3.2,-4.58,.64,.34,.15,wood);
      oval(x,2.57,-4.63,.8,.33,.13,cream);
      for(let j=-6;j<=6;j++)oval(x+j*.139,1.68+j*j*.012,-4.72,.22,.21,.1,j%2?olive:gold);
    }
    for(const s of [-1,0,1]){
      const x=s*2.17,z=s?-.44:-2.57,yaw=s*Math.PI/2;
      for(const [y,h,c] of [[.37,.26,wood],[.62,.24,s?wine:teal],[.78,.082,gold]])
        box(x,y,z,3.32,h,1.22,c,yaw);
      for(const end of [-1,1]){
        const px=x+(s?0:end*1.39),pz=z+(s?end*1.39:0);
        box(px,.25,pz,.19,.5,.75,wood);
        oval(px,.92,pz,.55,.44,1.1,cream,yaw);
      }
    }
    cyl(0,.39,-.6,.35,.78,wood);cyl(0,.82,-.6,2.6,.14,ochre);
    for(let j=0;j<7;j++){
      const x=Math.sin(j*.9)*.86,z=Math.cos(j*.9)*.86-.6;
      cyl(x,.93,z,.49,.06,cream);oval(x,.99,z,.29,.12,.19,j%2?clay:olive);
    }
    pot(0,-.6,.9,.82);
    for(const x of [-3.35,3.35]){
      cyl(x,.83,-1.9,.13,1.66,gold);cyl(x,1.69,-1.9,.52,.12,gold);
      oval(x,1.91,-1.9,.12,.34,.12,'#fff2a1');
      const lamp=new THREE.PointLight(0xffad48,9,7);lamp.position.set(x,2,-1.9);scene.add(lamp);
    }
  }else if(id==='molinete'){
    focus=1.8;height=3.1;radius=8;max=9.6;limit=1.55;
    box(0,-.12,0,32,.24,32,'#d7b17b');
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      const side=(x,y,z,w,h,d,c)=>box(x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a),w,h,d,c,a);
      side(0,2.95,-15,30,6,.45,ochre);
      side(0,.1,-13,30,.2,4.7,cream);
      side(0,5.25,-13,30,.5,5.2,clay);
      side(0,4.78,-10.7,22,.5,.75,cream);
      for(let j=-4;j<=4;j++){
        const x=j*2.7;
        if(j<4)column(x*Math.cos(a)-10.8*Math.sin(a),-10.8*Math.cos(a)-x*Math.sin(a),4.5,clay);
        if(j%2===0)side(x,1.98,-14.72,1.78,3.8,.22,wood);
      }
      for(let j=0;j<20;j++)side(j-9.5,.018,-9.6,.96,.04,.62,j%2?teal:cream);
    }
    for(const x of [-5,5]){
      person(x,-5,cream);person(x+1,-5.4,wine);
      pot(x,-7,0,1.34);box(x,.35,-7.7,3,.7,.62,cream);
    }
    for(let i=-6;i<=6;i++)box(i,.01,0,.7,.03,.7,ochre,Math.PI/4);
  }else if(id==='ciega'){
    focus=4.05;height=3.15;radius=13.7;limit=1.38;max=16;min=7;angle=-.52;
    box(0,-.042,5,80,.11,4.3,'#e1bf8a');
    for(let i=0;i<4;i++)box(0,.18+i*.36,0,5.5-i*.42,.36,5.5-i*.42,'#c7ae8d');
    box(0,3.44,0,4,4,4,'#a38565');
    for(const s of [-1,1])for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      const x=i*.35,y=3.44+j*.35,c=['#d7bb94','#e2c7a6','#c9ad8b'][(i+j+12)%3];
      box(x,y,2*s,.235,.235,.1,c,0,Math.PI/4);
      box(2*s,y,x,.235,.235,.1,c,Math.PI/2,Math.PI/4);
    }
    box(0,4.17,2.09,2,.87,.16,cream);
    for(let j=0;j<3;j++)box(0,4.34-j*.17,2.18,1.28-j*.12,.036,.03,slate);
    box(0,5.55,0,4.43,.31,4.43,cream);
    cyl(0,6.12,0,3.5,.91,'#b09981');
    shape(cone,0,7.44,0,3.79,1.74,3.79,ochre);
    for(let j=0;j<22;j++){
      const x=(j%2?1:-1)*(5+rand()*12),z=rand()*11-9;
      box(x,.33,z,1.5,.72,1.4,cream);cyl(x,1.17,z,.86,1.09,'#c1ab8e');
    }
    person(4,4,teal);person(5,4.4,cream);
  }else if(id==='anfiteatro'){
    radius=25;min=10;max=31;height=3.3;focus=4;angle=-.3;limit=Math.PI;
    cyl(0,-.07,0,90,.16,'#e3bf86');
    for(let i=0;i<128;i++){
      const a=i*Math.PI/64;
      const gate=Math.min(i,128-i,Math.abs(64-i))<3;
      for(let j=0;j<18;j++){
        const rx=16+j*.89,rz=22+j*.89,y=2.2+j*.51;
        const x=rx*Math.sin(a),z=rz*Math.cos(a);
        if(gate && j<6){
          if(j===5)box(x,4.87,z,rz*.051,.44,1.17,cream,a);
          continue;
        }
        box(x,y/2,z,rz*.051,y,1.17,j===0?clay:j%2?cream:'#d2b18c',a);
        if(!gate && i%16>1 && j%2 && rand()>.46)
          person(x,z,[teal,clay,cream,ochre][i%4],y,.78);
        if(j===17)box(x,y+.43,z,2,.86,1,clay,a);
      }
    }
    for(const s of [-1,1]){
      box(0,2.2,22*s,5.8,4.4,1.2,ochre);
      for(let i=-5;i<=5;i++)box(i*.41,1.87,s*21.25,.392,3.74,.22,wood);
      for(const y of [.57,2.82])box(0,y,s*21.07,4.6,.17,.1,dark);
      person(3*s,18*s,cream);
    }
    for(let i=0;i<96;i++){
      const a=i*Math.PI/48;
      box(15.34*Math.sin(a),1.92,21.34*Math.cos(a),1.47,.21,.23,cream,a);
      if(i%8===4){
        const x=30.9*Math.sin(a),z=36.9*Math.cos(a);
        cyl(x,12.7,z,.14,5.3,wood);
        box(x,13.55,z,1.83,2.94,.09,wine,a);
        box(x,13.67,z,1.31,1.31,.16,gold,a,Math.PI/4);
      }
    }
  }else if(id==='decumanoMerced'||id==='decumano'){
    const market=id==='decumanoMerced';
    radius=9;max=13;min=5;limit=.32;height=2.5;focus=1.18;
    for(let j=-27;j<18;j++)for(let i=-3;i<=3;i++)
      box(i*1.14+(j%2)*.38,-.045,j,1.12,.1,.98,['#ac9d8b','#a59889','#988c7c'][Math.floor(rand()*3)]);
    for(const s of [-1,1]){
      box(s*5.25,.04,-4,3.6,.31,44,cream);
      for(let j=-4;j<=2;j++){
        const z=j*6,h=5.8+rand()*2.9;
        box(s*8.6,h/2,z,5,h,5.97,j%2?ochre:cream);
        box(s*6.02,1,z,.23,1.92,5.94,clay);
        box(s*5.89,1.64,z,.17,3.1,2.28,wood);
        for(const y of [.6,2.51])box(s*5.77,y,z,.16,.13,2.37,dark);
        for(const b of [-1,1])box(s*6,4.5,z+b*1.46,.25,1.46,1.12,dark);
        box(s*8.3,h,z,6.1,.42,6.13,clay);
        if(market){
          for(let k=0;k<8;k++)box(s*4.74,3.61,z-2.59+k*.74,3.06,.14,.735,k%2?cream:(j%2?teal:wine),0,s*.24);
          cyl(s*3.4,1.7,z-2.61,.14,3.38,wood);
          box(s*4, .77,z,1.25,1.12,3.8,wood);
          for(let k=0;k<8;k++)oval(s*4,1.42,z-1.42+k*.41,.59,.35,.45,k%3?ochre:olive);
          pot(s*3.45,z+2.17,.2,1.3);
        }
      }
    }
    if(!market){
      box(0,3.55,-8,15,7.1,2.5,'#c79569');
      for(const x of [-4.6,0,4.6]){
        archway(x,-6.65,3,4);
        for(let i=0;i<9;i++)box(x,4.9+i*.21,-6.61,4.1,.16,.12,clay);
      }
      for(let j=0;j<12;j++)box(3.21,.26+j*.14,-5,.21,.23,2,wood,0,j*.06);
      pot(-2.8,-5,0,1.6);
      person(-1.91,-4.41,cream);
    }else{
      for(let i=0;i<16;i++)person((i%2?1:-1)*(1.55+rand()),rand()*18-15,i%3?teal:cream);
    }
  }else throw new RangeError('Parada histórica desconocida');
  for(const [geo,list] of batches){
    const mesh=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial(),list.length);
    list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    scene.add(mesh);
  }
  const startAngle=angle,startRadius=radius;
  let manual=false;
  function move(forward,turn,dt){
    if(turn||forward)manual=true;
    const step=Math.min(.1,dt);
    angle=THREE.MathUtils.clamp(angle+turn*step*.83,-limit,limit);
    radius=THREE.MathUtils.clamp(radius-forward*step*max*.32,min,max);
    const rise=id==='anfiteatro'?Math.max(0,radius-12)*.77:0;
    camera.position.set(Math.sin(angle)*radius,height+rise,Math.cos(angle)*radius);
    camera.lookAt(0,focus,id==='augusteum'?-4.6:id==='decumano'?-5:0);
  }
  function perform(progress){
    if(manual)return;
    const t=THREE.MathUtils.smoothstep(progress,0,1);
    angle=startAngle*(1-2*t);
    radius=startRadius-(startRadius-min)*.42*Math.sin(t*Math.PI);
    move(0,0,0);
  }
  move(0,0,0);
  return {scene,camera,move,perform,dispose(){
    scene.traverse(m=>{if(m.isInstancedMesh){m.dispose();m.material.dispose();}});
    for(const geo of [cube,shaft,ball,cone,arch])geo.dispose();
  }};
}
