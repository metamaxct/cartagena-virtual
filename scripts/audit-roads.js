// Ejecutar con audit-clearance.py. Muestreo transversal cada 5 m como máximo.
// Las alertas excluyen peraltes explícitos y los bordes exteriores del mapa.
async()=>{
 const {world:w}=__debug,{isDrivable}=await import('./src/world.js'), {halfLane}=await import('./src/street-plan.js');
 let clear=0,usable=0,intrusions=[],gaps=0;let counts={},bad={},top=[],total=0,blocked=0,tilt=0,missing=0;
 for(const r of w.data.roads){
 if(!isDrivable(r)||r.k==='pedestrian')continue;
 const cat=r.e?'perfil':'sin '+r.k;counts[cat]=(counts[cat]||0)+1;
 const h=halfLane(r);
 for(let i=1;i<r.p.length;i++){
 const [a,b]=r.p[i-1],[x,z]=r.p[i],l=Math.hypot(x-a,z-b);if(l<.1)continue;
 for(let j=0;j<Math.ceil(l/5);j++){
 const t=(j+.5)/Math.ceil(l/5),u=a+(x-a)*t,v=b+(z-b)*t;
 let worst=-100,heights=[];
 for(const o of [-.98,0,.98]){
 const X=u-(z-b)*o*h/l,Z=v+(x-a)*o*h/l,y=w.heightAt(X,Z),e=w.decks.own(r,X,Z);
 heights.push(w.groundAt(X,Z,null,e));if(e!=null)worst=Math.max(worst,y-e)
 }
 total++;if(worst>.17)blocked++;
 if(!w.data.limits.some(([a,b,c,d])=>u>=a+4&&u<=b-4&&v>=c+4&&v<=d-4)||r.bank)continue;
 usable++;
 if(worst>.17){clear++;intrusions.push([worst,r.n||r.k,u,v,heights,r.graded])}
 if(Math.max(...heights)-w.heightAt(u,v)>1.8)gaps++;
 const diff=Math.abs(heights[0]-heights[2]);
 if(diff>.5&&diff/h>.12){tilt++;if(!r.e)missing++;
 const k=(r.n||r.k)+' '+!!r.e;bad[k]=(bad[k]||0)+1;top.push([diff,k,u,v,worst,h,heights,!!r.span,!!r.b,!!r.graded,w.data.roads.indexOf(r),w.decks.at(u,v)?.road.n])}
 }
 }
 }
 const portals=[];
 for(const tunnel of w.tunnels){
 const {a,u,length}=tunnel;
 for(const sign of [-1,1]){
 const s=sign>0?length:0, X=a[0]+u[0]*(s+sign*.25), Z=a[1]+u[1]*(s+sign*.25);
 const y=tunnel.y[sign>0?1:0];portals.push([tunnel.n,X,Z,y,w.groundAt(X,Z,null,y)-y]);
 }}
 const {graph,signals}=__debug.traffic;
 const edges=graph.edges;
 const traffic={edges:edges.length,oneway:edges.filter(e=>e.oneway).length,ring:edges.filter(e=>e.road.r).length,
 reverseRing:edges.filter(e=>e.road.r&&!e.oneway).length,
 reverseSignals:signals.filter(s=>s.dir<0&&s.edge.oneway).length,
 invalidSignals:signals.filter(s=>s.stopAt<0||s.stopAt>s.edge.len).length,signals:signals.length,
 bridges:w.decks.bridges.length};
 return {
   traffic, portals, usable, clear, gaps, total, blocked, tilt, missing, counts,
   bareBridges:w.data.roads.filter(r=>r.b&&!r.span&&!r.t&&isDrivable(r))
     .map(r=>[r.n,r.k,r.p[0],r.p.at(-1),r.w,!!r.e]),
   intrusions:intrusions.sort((a,b)=>b[0]-a[0]),
   bad:Object.entries(bad).sort((a,b)=>b[1]-a[1]),
   top:top.sort((a,b)=>b[0]-a[0])
 };
}
