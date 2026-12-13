import * as T from '../vendor/three.module.js';

// Cada dovela comparte los dos radios con sus vecinas. Así no se pisan las
// superficies horizontales y la profundidad no alterna entre dos tonos.
export function cavea(scene){
  const vertices=[],colors=[];
  const tone=new T.Color();
  function quad(a,b,c,d){
    vertices.push(...a,...b,...c,...a,...c,...d);
    for(let i=0;i<6;i++)colors.push(tone.r,tone.g,tone.b);
  }
  function block(rx,rz,width,angle,arc,top,bottom,color,cap=false){
    const corner=(sign,radial,y)=>[
      (rx+radial)*Math.sin(angle+sign*arc/2),y,
      (rz+radial)*Math.cos(angle+sign*arc/2)];
    const lo=-width/2,hi=width/2;
    const a=corner(-1,lo,top),b=corner(-1,hi,top),c=corner(1,hi,top),d=corner(1,lo,top);
    const e=corner(-1,lo,bottom),f=corner(1,lo,bottom);
    tone.set(color);
    quad(a,b,c,d);
    tone.multiplyScalar(.85);
    quad(a,d,f,e);
    if(cap){
      quad(a,e,corner(-1,hi,bottom),b);
      quad(d,c,corner(1,hi,bottom),f);
    }
  }
  function build(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),1);
    mesh.name='Cávea';
    scene.add(mesh);
    return geo;
  }
  return {block,build};
}
