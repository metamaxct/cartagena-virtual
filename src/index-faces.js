import * as THREE from '../vendor/three.module.js';

// Las fachadas y el viario producen pares de triángulos contiguos. Solo unimos
// vértices si coinciden posición, normal, color y UV. No se sueldan aristas
// duras ni se cambia el orden de las caras.
export function indexFaces(g) {
  const {position, normal, color, uv} = g.attributes;
  if (g.index || !normal || !color || g.groups.length || Object.keys(g.morphAttributes).length ||
      Object.keys(g.attributes).length !== (uv ? 4 : 3)) return;
  const count = position.count;
  if (count < 3072 || count % 3 || Object.entries(g.attributes).some(([key,a])=>
    a.count !== count || a.itemSize !== (key==='uv'?2:3) || a.usage !== THREE.StaticDrawUsage ||
    !(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute || a.normalized)) return;
  const p=position.array,n=normal.array,c=color.array,u=uv?.array;
  const same = (i,j) => {
    const a=3*i,b=3*j;
    return p[a]===p[b] && p[a+1]===p[b+1] && p[a+2]===p[b+2] &&
      n[a]===n[b] && n[a+1]===n[b+1] && n[a+2]===n[b+2] &&
      c[a]===c[b] && c[a+1]===c[b+1] && c[a+2]===c[b+2] &&
      (!u || (u[2*i]===u[2*j] && u[2*i+1]===u[2*j+1]));
  };
  const index = count<65535 ? new Uint16Array(count) : new Uint32Array(count);
  let next=0;
  for (let i=0;i<count;i+=3) {
    if (i && same(i,i-3) && same(i+1,i-1)) {
      index[i]=index[i-3];index[i+1]=index[i-1];
    } else if (i && same(i,i-1) && same(i+1,i-2)) {
      index[i]=index[i-1];index[i+1]=index[i-2];
    } else {
      index[i]=next++;index[i+1]=next++;
    }
    index[i+2]=next++;
  }
  // No reservar nuevos atributos si el índice no compensa su propio coste.
  if ((count-next)*(u?44:36) <= index.byteLength*1.25) return;
  for(const [name,attr] of Object.entries(g.attributes)){
    const size=attr.itemSize, src=attr.array, dst=new Float32Array(next*size);
    for(let i=0,j=0;i<count;i++){
      if(index[i]!==j)continue;
      dst[j*size]=src[i*size];
      dst[j*size+1]=src[i*size+1];
      if(size===3)dst[j*size+2]=src[i*size+2];
      j++;
    }
    g.setAttribute(name,new THREE.BufferAttribute(dst,size));
  }
  g.setIndex(new THREE.BufferAttribute(next<65535 && index.BYTES_PER_ELEMENT===4 ? new Uint16Array(index) : index,1));
}
