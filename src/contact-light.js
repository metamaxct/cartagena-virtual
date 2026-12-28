import {lightVolumes} from './optica.js';
import {finish} from './acabado.js';
import * as THREE from '../vendor/three.module.js';

// Dos lotes compartidos, sin texturas externas ni una segunda cámara de reflejos.
function pool(count, glow, beam=false) {
  const geo=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
  const mat=new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    blending:glow ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms:{intensity:{value:1}},
    vertexShader:`
      varying vec2 offset;
      void main(){
        offset=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 offset;
      uniform float intensity;
      void main(){
        float fade=1.-smoothstep(.15,1.,dot(offset,offset));
        ${glow ? 'gl_FragColor=vec4(1.,.51,.19,fade*fade*intensity*(.75+.25*sin(49.*offset.y)));'
               : 'gl_FragColor=vec4(.025,.018,.028,fade*.37);'}
        #include <colorspace_fragment>
      }`
  });
  const mesh=new THREE.InstancedMesh(geo,mat,count);
  if(beam){
    mat.fragmentShader=mat.fragmentShader.replace('(.75+.25*sin(49.*offset.y))','smoothstep(.0,.45,1.+offset.y)');
  }
  mesh.name=beam?'Faros del tráfico':glow?'Reflejos de farolas':'Sombras de contacto';
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.count=0;
  mesh.frustumCulled=false;
  return mesh;
}
// Hojas caídas alrededor de los troncos, con semillas en coordenadas
// del mapa. Una sola malla para el vecindario visible, sin objetos por hoja.
export function leafScatter(roots,world,mesh){
  const m=new THREE.Matrix4(),color=new THREE.Color(),size=new THREE.Vector3();
  mesh.count=0;
  for(const [x,,z,rad] of roots){
    let seed=(Math.round(x*10)*73856093 ^ Math.round(z*10)*19349663)>>>0;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<5 && mesh.count<mesh.instanceMatrix.count;i++){
      const a=random()*Math.PI*2,r=rad*(.45+random()*1.28);
      const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
      if(world.onRoad(u,v)||world.buildingAt(u,v))continue;
      const scale=.6+random()*.72;
      m.makeRotationY(a*3).scale(size.setScalar(scale));
      m.setPosition(u,world.groundAt(u,v)+.026,v);
      mesh.setMatrixAt(mesh.count,m);
      mesh.setColorAt(mesh.count++,color.setHex(random()<.5?0x998044:0x817044));
    }
  }
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
}

export function contactLight(scene,world,vehicles,benches,lamps,trees=[],walkers=[]) {
  const shade=pool(5*vehicles.length+walkers.length*2+340,false), shine=pool(80,true);
  const beams=pool(vehicles.length+2,true,true);
  const leaves=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1).scale(.052,.009,.106),
    new THREE.MeshLambertMaterial(),600);
  leaves.name='Hojas bajo los árboles';
  leaves.count=0;
  leaves.frustumCulled=false;
  const volumes=lightVolumes();
  scene.add(shade,shine,beams,volumes,leaves);
  const obj=new THREE.Object3D();
  function add(mesh,x,y,z,yaw,rx,rz,pitch=0,roll=0) {
    if(mesh.count>=mesh.instanceMatrix.count)return;
    obj.position.set(x,y,z);
    obj.rotation.set(pitch,yaw,roll,'YXZ');
    obj.scale.set(rx,1,rz);
    obj.updateMatrix();
    mesh.setMatrixAt(mesh.count++,obj.matrix);
  }
  function wheels(x,y,z,yaw,rx,rz,pitch=0){
    if(finish.grade.w===0||rz<1||(x-cx)**2+(z-cz)**2>42**2)return;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
      const u=i*.81*rx,v=j*.62*rz;
      add(shade,x+c*u+s*v,y-v*Math.sin(pitch),z-s*u+c*v,yaw,.24,.39,pitch);
    }
  }
  let cx=Infinity,cz=Infinity;
  const seats=[], lights=[], roots=[], treeGrid=new Map();
  const cell=(x,z)=>Math.floor(x/64)*65536+Math.floor(z/64);
  // Los bancos y farolas son estáticos. Solo consultamos celdas próximas.
  const streetGrid=new Map();
  function store(x,z,type,item){
    const id=cell(x,z);
    if(!streetGrid.has(id))streetGrid.set(id,{seats:[],lights:[]});
    streetGrid.get(id)[type].push(item);
  }
  for(const seat of benches)store(seat[1],seat[2],'seats',seat);
  for(const lamp of lamps)store(lamp.x,lamp.z,'lights',lamp);
  for(const tree of trees){
    const id=cell(tree.x,tree.z);
    if(!treeGrid.has(id))treeGrid.set(id,[]);
    treeGrid.get(id).push(tree);
  }
  return function update(pos,car,model,wet,day) {
    shade.count=shine.count=beams.count=0;
    beams.material.uniforms.intensity.value=(1-day)*.26;
    const dx=pos.x-cx,dz=pos.z-cz;
    if(dx*dx+dz*dz>18*18) {
      cx=pos.x;cz=pos.z;
      seats.length=lights.length=roots.length=0;
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        for(const t of treeGrid.get(cell(cx+i*64,cz+j*64))??[]){
          if((t.x-cx)**2+(t.z-cz)**2>63**2)continue;
          const radius=(t.scale??1)*(t.palm ? .74 : t.kind==='platano'?1.32:1);
          roots.push([t.x,world.groundAt(t.x,t.z)+.255,t.z,radius]);
        }
      }
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
        const items=streetGrid.get(cell(cx+i*64,cz+j*64));
        if(!items)continue;
        for(const [,x,z,,style] of items.seats) {
          if((x-cx)**2+(z-cz)**2>85**2)continue;
          const w=style.seats?THREE.MathUtils.clamp(style.seats*.24,.7,6):1.04;
          seats.push([x,world.groundAt(x,z)+.206,z,-style.direction*Math.PI/180,w+.28,.62]);
        }
        for(const {x,z,angle} of items.lights) {
          if((x-cx)**2+(z-cz)**2>80**2)continue;
          const a=x+.62*Math.sin(angle), b=z+.62*Math.cos(angle);
          lights.push([a,world.groundAt(a,b)+.245,b]);
          if((x-cx)**2+(z-cz)**2<50**2)seats.push([x,world.groundAt(x,z)+.235,z,angle,.44,.44]);
        }
      }
    }
    leaves.visible=finish.grade.w>=2;
    if(leaves.visible&&(dx*dx+dz*dz>18*18||!leaves.userData.ready)){
      leafScatter(roots,world,leaves);
      leaves.userData.ready=true;
    }
    if(!leaves.visible)leaves.userData.ready=false;
    if(!car.air&&!car.spec.water&&model.visible) {
      const [rx,rz]=car.spec.half;
      if(day<.96 && finish.grade.w>0 && rz>1 && !car.tunnel){
        const s=Math.sin(car.heading),c=Math.cos(car.heading);
        for(const side of [-.68,.68]){
          const x=car.x+s*(rz+5)+c*rx*side,z=car.z+c*(rz+5)-s*rx*side;
          const ground=world.groundAt(x,z);
          if(Math.abs(ground-model.position.y)<1.4 && world.onRoad(x,z))
            add(beams,x,ground+.27,z,car.heading,1.42,5.3,-Math.atan2(ground-model.position.y,rz+5));
        }
      }
      wheels(car.x,model.position.y+.025,car.z,car.heading,rx,rz,model.rotation.x);
      add(shade,car.x,model.position.y+.025,car.z,car.heading,rx*1.35,rz*1.28,model.rotation.x,model.rotation.z);
    }
    for(const v of vehicles) {
      if(!v.active || (v.x-pos.x)**2+(v.z-pos.z)**2>105**2)continue;
      if(day<.96 && (v.x-pos.x)**2+(v.z-pos.z)**2<72**2){
        const ahead=v.hl+4.4;
        const x=v.x+ahead*Math.sin(v.heading),z=v.z+ahead*Math.cos(v.heading);
        if(world.onRoad(x,z)){
          const ground=world.groundAt(x,z);
          if(Math.abs(ground-v.y)<1.6)add(beams,x,ground+.265,z,v.heading,2.25,4.7,-Math.atan2(ground-v.y,ahead));
        }
      }
      wheels(v.x,v.y+.245,v.z,v.heading,v.hw,v.hl,-v.pitch);
      add(shade,v.x,v.y+.245,v.z,v.heading,v.hw*1.35,v.hl*1.24,-v.pitch);
    }
    for(const w of walkers){
      if(!w.active||(w.x-pos.x)**2+(w.z-pos.z)**2>45**2)continue;
      if(finish.grade.w>0 && (w.x-pos.x)**2+(w.z-pos.z)**2<22**2)
        add(shade,w.x,w.y+(w.crossing ? .16 : Math.max(.24,(w.lift??0)+.02)),w.z,w.heading??0,.22,.21);
      add(shade,w.x,w.y+(w.crossing ? .16 : Math.max(.24,(w.lift??0)+.02)),w.z,w.heading??0,.37,.49);
    }
    for(const seat of seats)add(shade,...seat);
    for(const [x,y,z,rad] of roots){
      const d=(x-pos.x)**2+(z-pos.z)**2;
      if(d>45**2)continue;
      const scale=rad*Math.min(1,(45**2-d)/800);
      if(scale>.04)add(shade,x,y,z,0,scale,scale*.86);
    }
    shine.material.uniforms.intensity.value=wet*(1-day)*.46;
    if(shine.material.uniforms.intensity.value>.005) {
      for(const [x,y,z] of lights) {
        const a=pos.x-x,b=pos.z-z,d=Math.hypot(a,b);
        if(d<1||d>68)continue;
        const reach=Math.min(2.4,d*.24);
        add(shine,x+a*reach/d,y,z+b*reach/d,Math.atan2(a,b),.56,reach*1.25);
      }
    }
    volumes.count=0;
    if(finish.grade.w>1 && day<.67){
      for(const [x,y,z] of lights){
        if((x-pos.x)**2+(z-pos.z)**2<=60**2)add(volumes,x,y+3.735,z,0,1,1);
      }
    }
    volumes.visible=volumes.count>0;
    if(volumes.visible){
      volumes.material.uniforms.power.value=(.075+finish.grade.z*.14)*(1-day);
      volumes.instanceMatrix.needsUpdate=true;
    }
    beams.visible=beams.count>0;
    if(beams.visible)beams.instanceMatrix.needsUpdate=true;
    shade.visible=shade.count>0;
    shine.visible=shine.count>0;
    if(shade.visible){
      shade.instanceMatrix.clearUpdateRanges();
      shade.instanceMatrix.addUpdateRange(0,shade.count*16);
      shade.instanceMatrix.needsUpdate=true;
    }
    if(shine.visible)shine.instanceMatrix.needsUpdate=true;
  };
}
