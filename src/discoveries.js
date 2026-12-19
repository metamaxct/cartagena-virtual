const KEY = 'cartagena-descubrimientos-v1';
const cell = (x,z) => Math.floor(x/20)+','+Math.floor(z/20);

// Sectores de exploración del mapa virtual, en metros locales.
export const neighbourhoods = [
  ['Casco Antiguo', [-360, 620, -570, 175]],
  ['Puerto y paseo marítimo', [-560, 700, 175, 570]],
  ['Ensanche', [-520, 730, -1480, -570]],
  ['San Antón y Alameda', [-1470, -520, -1770, -550]],
  ['Santa Lucía', [730, 1270, -65, 570]],
  ['Barrio de la Concepción', [-1170, -560, -550, 190]],
  ['Los Dolores', [-2370, -1030, -5150, -3990]],
];

function indexNeighbourhoods(roads, districts) {
  const areas = districts.map(([name, bounds]) => ({ name, bounds, lengths: new Map(), total: 0 }));
  for (const { p } of roads) {
    if (!Array.isArray(p)) continue;
    for (let i=1; i<p.length; i++) {
      const [x,z]=p[i-1], [u,v]=p[i];
      const candidates=areas.filter(({bounds:[left,right,top,bottom]})=>
        Math.max(x,u)>=left && Math.min(x,u)<right && Math.max(z,v)>=top && Math.min(z,v)<bottom);
      if (!candidates.length) continue;
      const dx=u-x, dz=v-z, length=Math.hypot(dx,dz);
      const steps=Math.ceil(length/10), step=length/steps;
      for (let j=0; j<steps; j++) {
        const t=(j+.5)/steps, px=x+dx*t, pz=z+dz*t;
        const area=candidates.find(({bounds:[left,right,top,bottom]})=>px>=left && px<right && pz>=top && pz<bottom);
        if (!area) continue;
        const key=cell(px,pz);
        area.lengths.set(key,(area.lengths.get(key)??0)+step);
        area.total+=step;
      }
    }
  }
  return areas;
}

// El recorrido solo registra celdas. La longitud y los trazos se calculan al abrir el plano.
export function createDiscoveries(roads, storage, districts=neighbourhoods) {
  const cells = new Set();
  try {
    if (storage === undefined) storage = globalThis.localStorage;
    const saved = JSON.parse(storage?.getItem(KEY) ?? '[]');
    if (Array.isArray(saved)) for(const key of saved) if(typeof key==='string') cells.add(key);
  } catch { /* El juego también funciona con el almacenamiento bloqueado. */ }
  let pending=false, timer, lastX=Infinity, lastZ=Infinity, cache, districtIndex;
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
  function byNeighbourhood() {
    districtIndex ??= indexNeighbourhoods(roads, districts);
    return districtIndex.filter(({total})=>total>0).map(({name,lengths,total})=>{
      let covered=0;
      for (const [key,length] of lengths) if (cells.has(key)) covered+=length;
      return {name, percentage:Math.min(100,covered/total*100)};
    });
  }
  return {mark,flush,render,byNeighbourhood,get percentage(){return measure().percentage;},get visitedCells(){return cells.size;}};
}
