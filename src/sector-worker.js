import { sectorBounds } from './sector-bounds.js';
self.onmessage=({data:{position,index}})=>{
  const boxes=sectorBounds(position,index);
  self.postMessage(boxes,[boxes.buffer]);
};
