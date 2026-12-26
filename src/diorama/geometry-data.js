// Se conserva la precisión de las posiciones y la normal normalizada original.
// Los atributos restantes se copian sin las coordenadas cuantizadas ya decodificadas.
export function decode(buffer){
  const size=new DataView(buffer).getUint32(0,true),base=4+size;
  const items=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size)));
  return items.map(it=>{
    const n=it.n,k=it.size/65535;
    const q=new Uint16Array(buffer,base+it.pos,n*4),nor=new Int8Array(buffer,base+it.nor,n*4);
    const pos=new Float32Array(n*3),nn=new Int8Array(n*3);
    for(let i=0;i<n;i++)for(let a=0;a<3;a++){
      pos[i*3+a]=q[i*4+a]*k+it.lo[a];
      nn[i*3+a]=nor[i*4+a];
    }
    const attrs={position:[pos,3],normal:[nn,3,true]};
    for(const [name,field,width,Type,normalized] of [
      ['aDet','col',4,Uint8Array,true],['aTint','tint',4,Uint8Array,true],
      ['aUv','uv',2,Uint16Array,true],['aBanda','band',4,Uint8Array,true],
      ['skinIndex','bone',4,Uint8Array,false],['skinWeight','weight',4,Uint8Array,true]
    ])if(it[field]!==undefined)attrs[name]=[new Type(buffer,base+it[field],n*width).slice(),width,normalized];
    const Index=n<65536?Uint16Array:Uint32Array;
    return {name:it.name,lod:it.lod,joints:it.joints,attrs,index:new Index(buffer,base+it.idx,it.m).slice()};
  });
}
export async function inflate(buffer){
  const h=new Uint8Array(buffer,0,2);
  if(h[0]!==31||h[1]!==139)return buffer;
  return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
