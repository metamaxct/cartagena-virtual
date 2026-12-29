import * as THREE from '../vendor/three.module.js';
import {mesher,lathe,beam,box,frame} from './landmarks-kit.js';

export const guests={
  museonaval:['inventor','Isaac Peral'],granhotel:['rico','Tomás Rico'],aguirre:['beltri','Víctor Beltrí'],
  per01:['per01','Isidoro Máiquez'],per02:['per02','Carmen Conde'],per03:['per03','Antonio Oliver'],
  per04:['per04','Federico Casal'],punica2:['per05','Asdrúbal'],punica3:['per06','Escipión'],
  cavite:['per07','Julio González-Pola']
};
// Retratos escultóricos de época sobre una peana de piedra.
export function portrait(key){
  const m=mesher(),f=frame([0,0],[1,0],[0,1]);
  const antique=['per05','per06'].includes(key),writer=key==='per02',naval=key==='inventor';
  const gold='#ce9c51',bronze='#a2714b',dark='#49372b';
  const coat=({per01:'#622e42',per02:'#3b6467',per05:'#456d66',per06:'#842e28',inventor:'#233755',beltri:'#624938',per07:'#52404a'})[key]||'#343c45';
  const ring=(profile,color,z=0)=>lathe(m,0,z,profile,20,color);
  ring([[.39,0],[.39,.09],[.29,.15],[.24,.91],[.32,.98],[.32,1],[0,1]],'#9e9584');
  ring([[.33,.96],[.33,.99]],gold);
  box(m,f,-.15,.15,.57,.72,.24,.28,gold);
  ring([[.17,1],[.28,1.18],[.31,1.28],[.15,1.4],[.095,1.42]],coat);
  ring([[.1,1.38],[.095,1.51],[.06,1.54]],bronze);
  ring([[.056,1.46],[.125,1.54],[.135,1.68],[.108,1.76],[0,1.79]],bronze,.031);
  beam(m,[0,1.63,.153],[0,1.574,.19],.018,bronze);
  beam(m,[-.04,1.535,.158],[.04,1.535,.158],.005,dark);
  for(const s of [-1,1]){
    beam(m,[s*.035,1.624,.16],[s*.079,1.624,.14],.009,dark);
    beam(m,[s*.02,1.65,.16],[s*.091,1.653,.134],.008,dark);
    beam(m,[s*.135,1.58,.025],[s*.137,1.63,.02],.021,bronze);
    beam(m,[s*.14,1.383,.086],[s*.015,1.135,.29],.026,antique||naval?gold:'#dfd2b7');
    if(naval||antique)box(m,f,s*.225-.069,s*.225+.069,1.302,1.335,-.09,.09,gold);
    if(writer||key==='per04'){
      for(let j=0;j<10;j++){
        const p=a=>[s*.06+.05*Math.cos(a),1.618+.037*Math.sin(a),.171];
        beam(m,p(j*.6283),p((j+1)*.6283),.005,dark);
      }
    }
  }
  if(antique){
    ring([[.158,1.664],[.165,1.706],[.102,1.82],[0,1.85]],gold);
    box(m,f,-.024,.024,1.82,1.937,-.17,.145,coat);
    for(const s of [-1,1])beam(m,[s*.15,1.68,0],[s*.114,1.52,.083],.029,gold);
  }else{
    ring([[.143,1.673],[.157,1.732],[.112,1.801],[0,1.825]],writer?'#c5b5a0':dark);
    if(writer)ring([[.05,1.52],[.108,1.64],[0,1.76]],'#c5b5a0',-.113);
    if(['inventor','beltri','rico','per07'].includes(key))
      for(const s of [-1,1])beam(m,[0,1.561,.172],[s*.081,1.536,.142],.016,dark);
    if(naval){ring([[.156,1.69],[.185,1.79],[0,1.8]],coat);ring([[.17,1.722],[.177,1.739]],gold);}
    if(key==='rico'||key==='per07')ring([[.21,1.695],[.21,1.716],[.148,1.72],[.132,1.87],[0,1.87]],coat);
  }
  return new THREE.Mesh(m.geometry(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
}
export function encounters(scene,world){
  let bust,site;
  return point=>{
    if(point===site)return;
    site=point;
    if(bust){scene.remove(bust);bust.geometry.dispose();bust.material.dispose();bust=null;}
    if(!point)return;
    let spot;
    for(let r=2;r<=10&&!spot;r+=1)for(let i=0;i<24;i++){
      const a=i*Math.PI/12,x=point.x+r*Math.cos(a),z=point.z+r*Math.sin(a);
      if(world.onRoad?.(x,z)||world.buildingAt?.(x,z)||world.obstacleAt?.(x,z))continue;
      spot=[x,world.groundAt(x,z),z];break;
    }
    if(!spot)return;
    const [key,name]=guests[point.id];
    bust=portrait(key);bust.name='Encuentro · '+name;
    bust.position.set(...spot);bust.rotation.y=Math.atan2(point.x-spot[0],point.z-spot[2]);
    scene.add(bust);
  };
}