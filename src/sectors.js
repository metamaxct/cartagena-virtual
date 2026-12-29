import * as THREE from '../vendor/three.module.js';
import { sectorBounds } from './sector-bounds.js';
import { nearbyWalls, behind } from './occlusion.js';
import { indexFaces } from './index-faces.js';

// En cada plano el vértice extremo es el mismo para todas las cajas del lote.
function selectCorners(planes) {
  for(const p of planes) {
    p.ix=p.normal.x>0?3:0;
    p.iy=p.normal.y>0?4:1;
    p.iz=p.normal.z>0?5:2;
  }
  return planes;
}
function inView(planes,a,j) {
  for(let k=0;k<6;k++){
    const p=planes[k],n=p.normal;
    if(n.x*a[j+p.ix]+n.y*a[j+p.iy]+n.z*a[j+p.iz]+p.constant<0)return false;
  }
  return true;
}

export function rangesFor(ends,bytes){
  return {starts:new Int32Array(ends.length),counts:new Int32Array(ends.length),bytes,ends,length:0};
}

export function collectRanges(ranges,mask,join){
  const {ends,starts,counts,bytes}=ranges;
  let n=0,last=0;
  for(let i=0;i<mask.length;i++){
    if(!mask[i])continue;
    const start=i?ends[i-1]:0, end=ends[i];
    if(end===start)continue;
    if(n && start-last<=join) counts[n-1]+=end-last;
    else {starts[n]=start*bytes;counts[n++]=end-start;}
    last=end;
  }
  ranges.length=n;
  return n ? last-starts[0]/bytes : 0;
}

const identity=new THREE.Matrix4();
const corners=Array.from({length:8},(_,i)=>new THREE.Vector3(i&1?1:-1,i&2?1:-1,i&4?1:-1));
const point=new THREE.Vector3();
// Un volumen convexo que contiene las ocho esquinas también contiene el
// frustum completo, incluso en los giros y al cambiar la relación de aspecto.
export function containsView(bounds,inverse){
  for(const p of corners)if(!bounds.containsPoint(point.copy(p).applyMatrix4(inverse)))return false;
  return true;
}
export function citySectors(scene,city){
  const stats={visible:0,hidden:0,buildings:0,occluded:0};
  const frustum=new THREE.Frustum(), vp=new THREE.Matrix4(), local=new THREE.Matrix4();
  const localFrustum=new THREE.Frustum(),eye=new THREE.Vector3();
  const envelope=new THREE.Frustum(),inverse=new THREE.Matrix4();
  const walls=new Set(), sideWalls=[];
  city.addEventListener('childremoved',event=>walls.delete(event.child));
  let stamp=0,frame=0,wall=null,multi=false,enabled=false;
  const previous=scene.onBeforeRender;
  scene.onBeforeRender=function(renderer,s,camera,...args){
    previous.call(this,renderer,s,camera,...args);
    frame++;
    multi=renderer.extensions.has('WEBGL_multi_draw');
    enabled=camera.isPerspectiveCamera && !camera.isArrayCamera;
    stats.visible=stats.hidden=stats.buildings=stats.occluded=0;
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(vp);
    eye.setFromMatrixPosition(camera.matrixWorld);
    const oldWall=wall, left=sideWalls[0], right=sideWalls[1];
    wall=enabled && city.visible && camera.layers.test(city.layers) && city.matrixWorld.equals(identity) && !scene.overrideMaterial
      ? nearbyWalls(city,eye,frustum,walls,sideWalls) : null;
    // Las pantallas se reutilizan solo dentro de su margen de cámara. Los demás intervalos se
    // reutilizan solo mientras el nuevo campo visual quepa en la envolvente.
    if(!stamp || oldWall!==wall || left!==sideWalls[0] || right!==sideWalls[1] || !containsView(envelope,inverse.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse))){
      envelope.copy(frustum);
      selectCorners(envelope.planes);
      for(const p of envelope.planes)p.constant+=wall?1:22;
      stamp++;
    }
  };

  function before(renderer,s,camera,g){
    const state=this.cityState;
    if(!enabled || g.drawRange.count!==Infinity || g.drawRange.start || !state ||
      g.attributes.position!==state.pos || g.index!==state.index ||
      state.pos.version!==state.pv || g.index?.version!==state.iv)return;
    const {chunk,ranges}=state;
    const {boxes,mask}=chunk;
    const fixed=this.matrixWorld.equals(identity);
    if(!fixed && chunk.buildings)return;
    if(chunk.stamp!==stamp || !fixed){
      chunk.stamp=fixed?stamp:0;
      const planes=fixed ? envelope.planes : selectCorners(localFrustum.setFromProjectionMatrix(local.multiplyMatrices(vp,this.matrixWorld)).planes);
      let shown=0,occluded=0;
      for(let i=0,j=0;i<mask.length;i++,j+=7){
        if(!inView(planes,boxes,j))mask[i]=0;
        else if(fixed && wall && (behind(wall,boxes,j) || (chunk.buildings &&
          ((sideWalls[0] && behind(sideWalls[0],boxes,j)) || (sideWalls[1] && behind(sideWalls[1],boxes,j)))))){mask[i]=0;occluded++;}
        else {mask[i]=1;shown++;}
      }
      chunk.shown=shown;
      chunk.occluded=occluded;
    }
    if(chunk.frame!==frame){
      chunk.frame=frame;
      stats.visible+=chunk.shown;
      stats.hidden+=mask.length-chunk.shown;
      if(chunk.buildings){stats.buildings+=chunk.shown;stats.occluded+=chunk.occluded;}
    }
    if(chunk.shown===mask.length)return;
    if(!chunk.shown){
      g.setDrawRange(0,0);
      state.active=true;
      return;
    }
    if(state.stamp!==stamp || !fixed){
      state.stamp=fixed?stamp:0;
      state.span=collectRanges(ranges,mask,0);
    }
    const span=state.span;
    if(multi && ranges.length>1)this.cityRanges=ranges;
    g.setDrawRange(span?ranges.starts[0]/ranges.bytes:0,span);
    state.active=true;
  }
  function after(renderer,s,camera,g){
    if(this.cityState?.active){
      this.cityRanges=null;
      g.setDrawRange(0,Infinity);
      this.cityState.active=false;
    }
  }
  function attach(mesh,chunk,ends){
    const g=mesh.geometry,pos=g.attributes.position,index=g.index;
    const ranges=rangesFor(ends,index?.array.BYTES_PER_ELEMENT??1);
    mesh.cityState={pos,index,pv:pos.version,iv:index?.version,ranges,chunk};
    mesh.onBeforeRender=before;
    mesh.onAfterRender=after;
  }
  function block(meshes){
    const sector=meshes[0]?.citySector;
    if(!sector)return;
    const base=sector.meshes.find(m=>m.cityLayer===0);
    if(base)walls.add(base);
    if(sector.center)return;
    let boxes=null;
    for(const mesh of sector.meshes){
      const g=mesh.geometry;
      indexFaces(g);
      boxes=sectorBounds(g.attributes.position.array,g.index?.array,sector.ends[mesh.cityLayer],boxes);
    }
    const chunk={boxes,mask:new Uint8Array(sector.ends[0].length),buildings:true};
    sector.cells=new Map();
    sector.maxEye=-Infinity;
    for(const wall of sector.screens){
      sector.maxEye=Math.max(sector.maxEye,wall[5]+4);
      const id=Math.floor((wall[0]+wall[2])/80)*65536+Math.floor((wall[1]+wall[3])/80);
      if(!sector.cells.has(id))sector.cells.set(id,[]);
      sector.cells.get(id).push(wall);
    }
    sector.screens=null;
    sector.center={x:(boxes[0]+boxes[3])*.5,z:(boxes[2]+boxes[5])*.5};
    for(const mesh of sector.meshes){
      const ends=sector.ends[mesh.cityLayer];
      attach(mesh,chunk,Uint32Array.from(ends));
    }
    sector.ends=null;
  }
  city.userData.prepareBlock=block;
  for(const mesh of city.children)if(mesh.cityLayer===0)block(mesh.citySector.meshes);

  // Una copia transferible cada vez. Nunca se separan los atributos que usa WebGL.
  // Durante la preparación, o si falla el worker, sigue activo el recorte original.
  const queue=[];
  let webgpu=false,worker=null,request=null;
  function stop(){worker?.terminate();worker=null;request=null;queue.length=0;}
  function send(){
    if(!queue.length){stop();return;}
    const g=queue.at(-1).geometry;
    request={g,pos:g.attributes.position,index:g.index,pv:g.attributes.position.version,iv:g.index?.version};
    const position=g.attributes.position.array.slice(),index=g.index?.array.slice();
    worker.postMessage({position,index,webgpu},index?[position.buffer,index.buffer]:[position.buffer]);
  }
  function start(meshes,accelerated=false,onBackend=()=>{}){
    stop();webgpu=accelerated;stats.backend=null;
    if(typeof Worker==='undefined')return;
    for(const mesh of meshes){
      const g=mesh.geometry;
      if(!mesh.citySector && !g.groups.length && (g.index?.count??g.attributes.position.count)>=6144 &&
        g.attributes.position.itemSize===3 && !g.attributes.position.isInterleavedBufferAttribute &&
        !g.attributes.position.normalized && !mesh.material.transparent)queue.push(mesh);
    }
    if(!queue.length)return;
    try{
      worker=new Worker(new URL('./sector-worker.js',import.meta.url),{type:'module'});
      worker.onerror=stop;
      worker.onmessage=({data:{boxes,backend}})=>{
        if(stats.backend!==backend){stats.backend=backend;onBackend(backend);}
        const mesh=queue.pop(),n=boxes.length/7;
        const ends=new Uint32Array(n);
        for(let i=0;i<n;i++)ends[i]=boxes[i*7+6];
        const {g,pos,index,pv,iv}=request;
        if(mesh.geometry===g && pos===g.attributes.position && index===g.index &&
            pos.version===pv && index?.version===iv)attach(mesh,{boxes,mask:new Uint8Array(n)},ends);
        request=null;
        try{send();}catch{stop();}
      };
      send();
    }catch{stop();}
  }
  return {start,stats,get pending(){return queue.length;}};
}
