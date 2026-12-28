import * as THREE from '../vendor/three.module.js';

// Subconjunto de KTX2 generado por scripts/bake-light.py. Cada nivel contiene
// bloques nativos de la GPU comprimidos con zlib, sin transcodificador en JS.
const formats={
  bc7:{vk:145,format:THREE.RGBA_BPTC_Format},
  etc2:{vk:151,format:THREE.RGBA_ETC2_EAC_Format},
  rgba:{vk:37,format:THREE.RGBAFormat}
};
export function lightVariant(gl){
  if(gl.getExtension('EXT_texture_compression_bptc'))return 'bc7';
  if(gl.getExtension('WEBGL_compressed_texture_etc'))return 'etc2';
  return 'rgba';
}
export async function lightTexture(buffer,variant,expectedSize){
  const view=new DataView(buffer);
  const u32=i=>view.getUint32(i,true);
  const u64=i=>Number(view.getBigUint64(i,true));
  const signature=[171,75,84,88,32,50,48,187,13,10,26,10];
  const format=formats[variant];
  const size=u32(20),count=u32(40);
  if(!format||signature.some((v,i)=>view.getUint8(i)!==v)||u32(12)!==format.vk||
     !(expectedSize?size===expectedSize:[1024,2048].includes(size))||u32(24)!==size||u32(28)||u32(32)||u32(36)!==1||
     count!==1+Math.log2(size)||u32(44)!==3)throw Error('Formato de iluminación KTX2 inesperado');
  const levels=await Promise.all(Array.from({length:count},async(_,i)=>{
    const at=80+i*24,offset=u64(at),length=u64(at+8),width=size>>i;
    const bytes=variant==='rgba'?width*width*4:Math.max(width,4)**2;
    if(offset<80+24*count||!length||offset+length>view.byteLength||u64(at+16)!==bytes)
      throw Error('Nivel KTX2 inválido');
    const blob=new Blob([new Uint8Array(buffer,offset,length)]);
    const decoded=await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
    if(decoded.byteLength!==bytes)throw Error('Nivel KTX2 truncado');
    return {width,height:width,data:new Uint8Array(decoded)};
  }));
  let texture;
  if(variant==='rgba'){
    texture=new THREE.DataTexture(levels[0].data,size,size);
    texture.mipmaps=levels;
  }else{
    texture=new THREE.CompressedTexture(levels,size,size,format.format);
  }
  texture.generateMipmaps=false;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.name='Luz indirecta · '+variant;
  texture.needsUpdate=true;
  return texture;
}

export const baked={uBaked:{value:null},uBakedStrength:{value:0}};
export async function loadBakedLight(renderer){
  const gl=renderer.getContext();
  const native=lightVariant(gl);
  const compact=matchMedia('(pointer:coarse)').matches||innerWidth<760||navigator.connection?.saveData;
  renderer.userData??={};
  renderer.userData.lighting='Cargando luz';
  for(const variant of new Set([native,'rgba'])){
    try{
      const suffix=compact&&variant!=='rgba'?'-compacto':'';
      const url=new URL('../assets/lighting/centro'+suffix+'-'+variant+'.ktx2',import.meta.url);
      const response=await fetch(url,{priority:'low'});
      if(!response.ok)throw Error('HTTP '+response.status);
      const texture=await lightTexture(await response.arrayBuffer(),variant);
      baked.uBaked.value=texture;
      baked.uBakedStrength.value=1;
      renderer.userData.lighting='KTX2 '+variant.toUpperCase()+' · '+texture.image.width+' px';
      return;
    }catch(error){console.warn('Iluminación '+variant,error);}
  }
  renderer.userData.lighting='Luz dinámica';
}

// Iluminación difusa indirecta. Preserva el sol directo, faros, cristales y emisivos.
export const indirectLight=`
  vec2 cvUv = (vDetailPos.xz + vec2(1536.0,2400.0)) / 3072.0;
  vec4 cvLight = texture2D(uBaked, cvUv);
  float cvHeight = vDetailPos.y - (cvLight.a*128.0-8.0);
  float cvWeight = uBakedStrength*(1.0-smoothstep(1.0,16.0,cvHeight))*smoothstep(-6.0,-1.0,cvHeight);
  vec3 cvShade = vec3(0.39,0.36,0.30)*cvLight.r + vec3(0.19)*cvLight.g;
  vec3 cvBounce = vec3(0.13,0.082,0.035)*cvLight.b;
  reflectedLight.indirectDiffuse *= 1.0 + cvWeight*(cvBounce-cvShade);
`;
