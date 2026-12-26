import {PerspectiveCamera,Quaternion,Vector3,CatmullRomCurve3} from '../vendor/three.module.js';

export const climates=['clear','cloud','rain','storm','fog','dynamic'];
export function shot(camera,seconds=5){
  return {p:camera.position.toArray(),q:camera.quaternion.toArray(),fov:camera.fov,seconds};
}
export function template(vertical=false){
  const c=new PerspectiveCamera(vertical?66:48);
  const frames=(vertical?[
    [86,105,505,-98,8,194],[14,76,377,-93,9,180],[-42,57,286,-82,15,144],[-72,46,213,-80,18,124]
  ]:[
    [380,151,748,12,10,212],[275,132,540,-40,12,167],[110,105,390,-95,14,154],[-65,81,314,-120,12,135],[-210,69,352,-170,10,175]
  ]).map(([x,y,z,a,b,d])=>{c.position.set(x,y,z);c.lookAt(a,b,d);return shot(c,vertical?4:7);});
  return {version:1,vertical,hour:vertical?10:17,weather:'clear',speed:1,frames};
}
export function validate(data){
  const valid=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isFinite(v)&&Math.abs(v)<50000);
  if(data?.version!==1||typeof data.vertical!=='boolean'||!climates.includes(data.weather)||
    !Number.isFinite(data.hour)||data.hour<0||data.hour>=24||![.5,1,1.5,2].includes(data.speed)||
    !Array.isArray(data.frames)||!data.frames.length||data.frames.length>120||
    !data.frames.every(k=>valid(k?.p,3)&&valid(k.q,4)&&Math.abs(Math.hypot(...k.q)-1)<.001&&
      Number.isFinite(k.fov)&&k.fov>=10&&k.fov<=120&&Number.isFinite(k.seconds)&&k.seconds>=1&&k.seconds<=60))
    throw Error('Proyecto de cine no válido');
  return data;
}
export function track(data){
  const {frames,speed}=validate(data);
  const pts=frames.map(k=>new Vector3().fromArray(k.p));
  const rot=frames.map(k=>new Quaternion().fromArray(k.q).normalize());
  const path=new CatmullRomCurve3(pts),last=frames.length-1,marks=[0];
  for(let i=0;i<last;i++)marks.push(marks[i]+frames[i].seconds/speed);
  const duration=marks[last];
  function pose(camera,time){
    time=Math.max(0,Math.min(time,duration));
    let i=0;
    while(i<last&&time>=marks[i+1])i++;
    const j=Math.min(last,i+1),t=(time-marks[i])*speed/frames[i].seconds;
    if(i===j)camera.position.copy(pts[i]);
    else path.getPoint((i+t)/last,camera.position);
    camera.quaternion.slerpQuaternions(rot[i],rot[j],t);
    const fov=frames[i].fov+(frames[j].fov-frames[i].fov)*t;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
  }
  return {duration,marks,pose};
}
