import {decode,inflate} from './geometry-data.js';
self.onmessage=async({data:{id,buffer}})=>{
  try{
    const pieces=decode(await inflate(buffer));
    const transfers=pieces.flatMap(p=>[p.index.buffer,...Object.values(p.attrs).map(([v])=>v.buffer)]);
    self.postMessage({id,pieces},transfers);
  }catch(e){self.postMessage({id,error:e.message});}
};
