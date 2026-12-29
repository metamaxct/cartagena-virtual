// Reducción paralela de las cajas de visibilidad. Misma partición de 768
// índices que sectorBounds. El margen se aplica en doble precisión en CPU.
const code=`
@group(0) @binding(0) var<storage,read> positions:array<f32>;
@group(0) @binding(1) var<storage,read> indices:array<u32>;
@group(0) @binding(2) var<storage,read_write> bounds:array<vec4f>;
var<workgroup> lows:array<vec3f,64>;
var<workgroup> highs:array<vec3f,64>;
@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) g:vec3u,@builtin(local_invocation_index) lane:u32){
  var lo=vec3f(3.4e38);
  var hi=-lo;
  let end=min((g.x+1u)*768u,arrayLength(&indices));
  for(var i=g.x*768u+lane;i<end;i+=64u){
    let j=indices[i]*3u;
    let v=vec3f(positions[j],positions[j+1u],positions[j+2u]);
    lo=min(lo,v); hi=max(hi,v);
  }
  lows[lane]=lo; highs[lane]=hi;
  workgroupBarrier();
  for(var n=32u;n>0u;n/=2u){
    if(lane<n){
      lows[lane]=min(lows[lane],lows[lane+n]);
      highs[lane]=max(highs[lane],highs[lane+n]);
    }
    workgroupBarrier();
  }
  if(lane==0u){
    bounds[g.x*2u]=vec4f(lows[0],1.);
    bounds[g.x*2u+1u]=vec4f(highs[0],1.);
  }
}`;
export async function gpuBounds(){
  const adapter=await globalThis.navigator?.gpu?.requestAdapter();
  if(!adapter)return null;
  const device=await adapter.requestDevice();
  const pipeline=await device.createComputePipelineAsync({layout:'auto',
    compute:{module:device.createShaderModule({code}),entryPoint:'main'}});
  return async(position,index)=>{
    const count=index?.length??position.length/3, n=Math.ceil(count/768);
    if(!(position instanceof Float32Array)||!n||n>device.limits.maxComputeWorkgroupsPerDimension)throw Error('Formato no admitido');
    const ids=index instanceof Uint32Array?index:index?Uint32Array.from(index):Uint32Array.from({length:count},(_,i)=>i);
    const buffers=[];
    function allocate(size,usage){
      if(size>device.limits.maxStorageBufferBindingSize)throw Error('Malla demasiado grande');
      const buf=device.createBuffer({size,usage}); buffers.push(buf);return buf;
    }
    const U=GPUBufferUsage;
    try{
      const data=[position,ids].map(arr=>{
        const buf=allocate(arr.byteLength,U.STORAGE|U.COPY_DST);
        device.queue.writeBuffer(buf,0,arr);return buf;
      });
      const result=allocate(n*32,U.STORAGE|U.COPY_SRC),read=allocate(n*32,U.COPY_DST|U.MAP_READ);
      const cmd=device.createCommandEncoder(),pass=cmd.beginComputePass();
      pass.setPipeline(pipeline);
      pass.setBindGroup(0,device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
        entries:[...data,result].map((buffer,binding)=>({binding,resource:{buffer}}))}));
      pass.dispatchWorkgroups(n);pass.end();
      cmd.copyBufferToBuffer(result,0,read,0,n*32);
      device.queue.submit([cmd.finish()]);
      await read.mapAsync(GPUMapMode.READ);
      const raw=new Float32Array(read.getMappedRange()),out=new Float64Array(n*7);
      for(let i=0;i<n;i++){
        if(raw[i*8+3]!==1||raw[i*8+7]!==1)throw Error('Cálculo incompleto');
        for(let k=0;k<3;k++){
          out[i*7+k]=raw[i*8+k]-.05;
          out[i*7+3+k]=raw[i*8+4+k]+.05;
        }
        out[i*7+6]=Math.min(count,(i+1)*768);
      }
      read.unmap();return out;
    }finally{for(const buffer of buffers)buffer.destroy();}
  };
}
