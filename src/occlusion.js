import * as THREE from '../vendor/three.module.js';

// Un prisma de oclusión por pared. Los cinco semiespacios deben contener
// la caja completa. Si la cámara toca el muro o el plano cercano lo corta,
// se descarta la pantalla, nunca el objeto.
export function wallVolume(eye, wall, near) {
  const [x,z,X,Z,lo,hi]=wall, dx=X-x,dz=Z-z;
  const inset=.08/Math.hypot(dx,dz);
  if(inset>=.5 || hi-lo<.2) return null;
  const a=new THREE.Vector3(x+dx*inset,lo+.08,z+dz*inset);
  const b=new THREE.Vector3(X-dx*inset,lo+.08,Z-dz*inset);
  const c=b.clone(),d=a.clone();
  c.y=d.y=hi-.08;
  const corners=[a,b,c,d];
  if(corners.some(p=>near.distanceToPoint(p)<.12))return null;
  const face=new THREE.Plane().setFromCoplanarPoints(a,b,c);
  if(Math.abs(face.distanceToPoint(eye))<.5)return null;
  if(face.distanceToPoint(eye)>0)face.negate();
  const planes=[face];
  for(let i=0;i<4;i++){
    const p=new THREE.Plane().setFromCoplanarPoints(eye,corners[i],corners[(i+1)%4]);
    if(p.distanceToPoint(corners[(i+2)%4])<0)p.negate();
    planes.push(p);
  }
  return planes;
}

export function behind(planes,boxes,j) {
  for(let k=0;k<planes.length;k++){
    const {normal:n,constant}=planes[k];
    if(n.x*boxes[n.x>0?j:j+3]+n.y*boxes[n.y>0?j+1:j+4]+n.z*boxes[n.z>0?j+2:j+5]+constant<.04)return false;
  }
  return true;
}

export function nearbyWalls(city,eye,frustum,blocks=city.children) {
  let score=0, best=null;
  const near=frustum.planes[5];
  for(const mesh of blocks){
    if(mesh.cityLayer!==0)continue;
    const {cells,meshes,center}=mesh.citySector;
    if(!center || eye.y>mesh.citySector.maxEye || Math.abs(center.x-eye.x)>240 || Math.abs(center.z-eye.z)>240 ||
       !meshes.every(m=>m.visible && m.parent===city && !m.material.transparent && m.material.visible &&
       !m.material.wireframe && !m.material.alphaTest && m.material.depthWrite && m.material.colorWrite &&
       m.layers.test(city.layers) && m.geometry.drawRange.count===Infinity))continue;
    const gx=Math.floor(eye.x/40), gz=Math.floor(eye.z/40);
    for(let ix=gx-1;ix<=gx+1;ix++)for(let iz=gz-1;iz<=gz+1;iz++){
      const screens=cells.get(ix*65536+iz);
      if(!screens)continue;
      for(let i=0;i<screens.length;i++){
        const wall=screens[i], [x,z,X,Z,lo,hi]=wall;
        if(eye.y>hi+4 || eye.y<lo-2)continue;
        const dx=(x+X)*.5-eye.x, dz=(z+Z)*.5-eye.z;
        const dist=dx*dx+dz*dz;
        if(dist>1600 || dx*near.normal.x+dz*near.normal.z<=0)continue;
        const size=Math.abs(dx*(Z-z)-dz*(X-x))*(hi-lo)/(dist+1);
        if(size>score){
          const planes=wallVolume(eye,wall,near);
          if(planes){best=planes;score=size;}
        }
      }
    }
  }
  return best;
}
