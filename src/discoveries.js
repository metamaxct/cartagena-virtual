const KEY = 'cartagena-descubrimientos-v1';
const cell = (x,z) => Math.floor(x/20)+','+Math.floor(z/20);

// El recorrido solo registra celdas. La longitud y los trazos se calculan al abrir el plano.
export function createDiscoveries(roads, storage) {
  const cells = new Set();
  try {
    if (storage === undefined) storage = globalThis.localStorage;
    const saved = JSON.parse(storage?.getItem(KEY) ?? '[]');
    if (Array.isArray(saved)) for(const key of saved) if(typeof key==='string') cells.add(key);
  } catch { /* El juego también funciona con el almacenamiento bloqueado. */ }
  let pending=false, timer, lastX=Infinity, lastZ=Infinity, cache;
  function flush() {
    clearTimeout(timer);
    timer=undefined;
    if (!pending) return;
    try { storage?.setItem(KEY, JSON.stringify([...cells])); pending=false; } catch { /* en memoria */ }
  }
  function mark(x,z) {
    if (!Number.isFinite(x+z) || (x-lastX)**2+(z-lastZ)**2 < 16) return false;
    lastX=x; lastZ=z;
    const count=cells.size;
    for(const dx of [-6,0,6]) for(const dz of [-6,0,6]) cells.add(cell(x+dx,z+dz));
    if(count===cells.size) return false;
    cache=null;
    pending=true;
    if(timer===undefined) timer=setTimeout(flush,5000);
    return true;
  }
  function measure() {
    if(cache) return cache;
    let total=0, covered=0;
    const lines=[[],[]];
    for(const {p} of roads) {
      if(!Array.isArray(p)) continue;
      for(let i=1;i<p.length;i++){
        const [x,z]=p[i-1], dx=p[i][0]-x, dz=p[i][1]-z;
        const length=Math.hypot(dx,dz), n=Math.ceil(length/10);
        if(!length) continue;
        total+=length;
        let start=0, state;
        for(let j=0;j<n;j++){
          const t=(j+.5)/n;
          const seen=Number(cells.has(cell(x+dx*t,z+dz*t)));
          if(j && state!==seen) {
            lines[state].push(x+dx*start,z+dz*start,x+dx*j/n,z+dz*j/n);
            start=j/n;
          }
          state=seen;
          if(seen) covered+=length/n;
        }
        lines[state].push(x+dx*start,z+dz*start,p[i][0],p[i][1]);
      }
    }
    cache={lines,percentage:total ? Math.min(100,covered/total*100) : 0};
    return cache;
  }
  function render({ctx,toScreen,width,height}) {
    ctx.save();
    measure().lines.forEach((line,seen)=>{
      ctx.beginPath();
      for(let i=0;i<line.length;i+=4){
        const [x,z]=toScreen(line[i],line[i+1]), [u,v]=toScreen(line[i+2],line[i+3]);
        if(Math.max(x,u)<0||Math.max(z,v)<0||Math.min(x,u)>width||Math.min(z,v)>height) continue;
        ctx.moveTo(x,z); ctx.lineTo(u,v);
      }
      ctx.strokeStyle=seen?'#21e4ac':'#8c969e';
      ctx.globalAlpha=seen?1:.5;
      ctx.lineWidth=seen?3:1.5;
      ctx.stroke();
    });
    ctx.restore();
  }
  return {mark,flush,render,get percentage(){return measure().percentage;},get visitedCells(){return cells.size;}};
}
