import * as THREE from '../vendor/three.module.js';
import {BUS_ROUTES} from './transport-data.js';
import {busInService} from './transit.js';
import {umbrellasOpen} from './paraguas.js';
import {ponHora} from './lugares.js';

const key='cartagena-ciudad-viva';
const shirts=[0x398798,0xb45639,0xd3a041,0xe6e1d4,0x405e93];
const dark=0x253147,skin=0xc88961;

export function activitySites(world){
  const sites=[];
  const free=(x,z)=>!world.blockedAt(x,z)&&!world.onRoad(x,z)&&!world.buildingAt(x,z);
  const close=(x,z,r)=>sites.some(s=>(s.x-x)**2+(s.z-z)**2<r*r);
  for(const route of BUS_ROUTES)for(const {p:[x,z]} of route.stops){
    if(close(x,z,10))continue;
    search:for(const d of [0,1.5,3,4.5])for(let i=0;i<8;i++){
      const a=i*Math.PI/4,u=x+d*Math.sin(a),v=z+d*Math.cos(a);
      if(free(u,v)&&free(u+.92,v)){
        sites.push({x:u,z:v,route,kind:'bus',until:0});break search;
      }
    }
  }
  for(const x of [-183,-102,21,153,321,403]){
    for(let z=252;z<325;z++){
      if(free(x,z)&&world.heightAt(x,z+3)<.3){sites.push({x,z,kind:'fish'});break;}
    }
  }
  for(const road of world.data.roads){
    if(!['pedestrian','footway'].includes(road.k)||road.b||road.t)continue;
    for(let i=1;i<road.p.length;i++){
      const [x,z]=road.p[i-1],[u,v]=road.p[i],len=Math.hypot(u-x,v-z);
      if(len<18||Math.abs(x)>1400||z< -1000||z>440||close(x,z,55))continue;
      const dx=(u-x)/len,dz=(v-z)/len,run=Math.min(40,len)-4;
      let clear=true;
      for(let j=-1;j<=run+3;j++){
        if(!free(x+dx*j,z+dz*j)||!free(x+dx*j+.62*dz,z+dz*j-.62*dx)||!free(x+dx*j-.62*dz,z+dz*j+.62*dx)){clear=false;break;}
      }
      if(clear)sites.push({x,z,dx,dz,run,kind:sites.length%2?'dog':'run'});
    }
  }
  return sites;
}

export function setupLiveCity({world,scene,traffic,people,ambient,cityLife,streetlife}){
  const group=new THREE.Group(),pose=new THREE.Object3D(),part=new THREE.Object3D(),color=new THREE.Color();
  group.name='Ciudad viva';
  group.visible=false;
  scene.add(group);
  const toggles=['start-life','live-city'].map(id=>document.getElementById(id));
  let enabled=false,mesh,sites,time=0,next=0;
  function set(value){
    enabled=!!value;
    for(const input of toggles)input.checked=enabled;
    for(const layer of [traffic,people,ambient,cityLife,streetlife])layer.setLive(enabled);
    group.visible=false;
    next=0;
  }
  for(const input of toggles)input.addEventListener('change',()=>{
    set(input.checked);
    try{localStorage.setItem(key,enabled?'si':'no');}catch{}
  });
  let saved=false;
  try{saved=localStorage.getItem(key)==='si';}catch{}
  set(saved);

  // Un único lote para los figurantes, creado al activar la opción.
  function box(x,y,z,w,h,d,c,tilt=0){
    part.position.set(x,y,z);part.rotation.x=tilt;part.scale.set(w,h,d);part.updateMatrix();
    mesh.setColorAt(mesh.count,color.setHex(c));
    mesh.setMatrixAt(mesh.count++,part.matrix.premultiply(pose.matrix));
  }
  function person(x,z,angle,index,stride=0,kind='bus'){
    pose.position.set(x,world.groundAt(x,z)+.07,z);
    pose.rotation.y=angle;pose.updateMatrix();
    const shirt=shirts[index%shirts.length],bob=Math.abs(stride)*.08;
    box(0,1.13+bob,0,.4,.59,.27,shirt);
    box(0,1.56+bob,0,.24,.31,.25,skin);
    box(0,1.7+bob,-.02,.26,.105,.27,0x462d25);
    for(const k of [-1,1]){
      const swing=k*stride;
      box(.11*k,.47,swing*.39,.15,.79,.18,dark,-swing);
      box(.11*k,.07,.05+swing*.75,.16,.12,.29,0xe4dfcd);
      const arm=kind==='fish'?.83:-swing;
      box(.25*k,1.22+bob,.15*arm,.12,.34,.15,shirt,-arm);
      box(.25*k,1+bob,.44*arm,.11,.31,.12,skin,-arm);
    }
    if(kind==='fish'){
      box(0,1.78,0,.37,.075,.4,dark);
      const a=.95+.05*Math.sin(time+index);
      box(.23,1+1.6*Math.cos(a),.38+1.6*Math.sin(a),.025,3.2,.025,dark,a);
      box(-.55,.18,0,.36,.33,.36,0x447fa7);
    }
    if(kind==='dog'){
      const fur=0x96623b;
      box(.62,.35,.92,.23,.27,.54,fur);
      box(.62,.49,1.21,.23,.25,.23,fur);
      box(.62,.44,1.34,.14,.12,.13,dark);
      box(.62,.46,.59,.055,.34,.055,fur,-.75);
      for(const k of [-1,1])for(const j of [-1,1])box(.62+.08*k,.14,.92+.2*j,.07,.3,.08,fur,k*j*stride*1.6);
    }
  }
  function update(dt,viewer,hour){
    ponHora(hour); // de noche se abren las historias de sombras, con o sin ciudad viva
    if(!enabled)return;
    time+=dt;
    if(time<next)return;
    next=time+1/24;
    if(!mesh){
      sites=activitySites(world);
      mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshLambertMaterial(),512);
      mesh.frustumCulled=false;
      group.add(mesh);
    }
    mesh.count=0;
    const wet=umbrellasOpen()>.15;
    for(const [i,s] of sites.entries()){
      if((s.x-viewer.x)**2+(s.z-viewer.z)**2>135**2||mesh.count>480)continue;
      if(s.kind==='bus'){
        if(!busInService(s.route,hour))continue;
        if(traffic.buses.some(b=>b.active&&b.wait>0&&Math.hypot(b.x-s.x,b.z-s.z)<14))s.until=time+24;
        if(time<s.until)continue;
        person(s.x,s.z,.3*Math.sin(time*.6),i);
        if(hour<10||hour>=17)person(s.x+.92,s.z,-.5,i+1);
      }else if(!wet&&s.kind==='fish'){
        if(hour>=5&&hour<21&&(hour<10||hour>=17||i%2))person(s.x,s.z,0,i,0,'fish');
      }else if(!wet&&hour>=6&&hour<23){
        const running=s.kind==='run';
        if(running&&hour>=12&&hour<18)continue;
        const t=(time*(running?2.75:1.13)+i*13)%(2*s.run);
        const d=1+Math.min(t,2*s.run-t);
        person(s.x+s.dx*d,s.z+s.dz*d,Math.atan2(s.dx,s.dz)+(t>s.run?Math.PI:0),
          i,Math.sin(time*(running?11:6)+i)*(running?.57:.33),s.kind);
      }
    }
    group.visible=mesh.count>0;
    if(group.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
  }
  return {group,update,get enabled(){return enabled;},get sites(){return sites;}};
}
