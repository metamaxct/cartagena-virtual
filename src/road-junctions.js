// Ajustes locales de ejes al ancho libre entre las construcciones del modelo.
// Identificar por sus puntos, no por el índice (cambia al cargar ampliaciones).
function reshape(r,p){
  // Conservar cotas de los nudos al cambiar el número de muestras de 4 m.
  for(const field of ['e','bank']){
    const old=r[field];
    if(!old)continue;
    const out=[old[0]];
    const count=(line,i)=>Math.max(1,Math.ceil(Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])/4));
    let offset=0;
    for(let i=1;i<p.length;i++){
      const n=count(p,i),m=count(r.p,i);
      for(let j=1;j<=n;j++){
        const s=j*m/n,k=Math.floor(s);
        out.push(k===m?old[offset+m]:old[offset+k]+(old[offset+k+1]-old[offset+k])*(s-k));
      }
      offset+=m;
    }
    r[field]=out;
  }
  r.p=p;
}

export function prepareJunctions(roads){
  for(const r of roads.slice()){
    const p=r.p;
    if(!p?.length)continue;
    const at=(i,x,z)=>p[i]?.[0]===x&&p[i][1]===z;
    if(r.k==='service'&&at(3,512.2,-399.7)&&p.length===5){
      // La Milagrosa: luz entre jambas de 2,54 m.
      reshape(r,[...p.slice(0,3),[509.4,-400.6],p[4]]);
      r.w=2.2;
    }else if(r.k==='service'&&at(1,-302.1,-104.6)){
      // Dos fondos de saco ante la verja privada de Capitanía, sin paso a través.
      if(r.access==='private'){
        const rear={...r,p:[[-303.1,-104.4],...p.slice(2)]};
        r.p=[p[0],[-297.2,-105.75]];
        delete rear.e; delete rear.bank; delete r.e; delete r.bank;
        roads.push(rear);
      }
    }else if(r.k==='living_street'&&at(4,185,75.7)){
      // El vial rodea la grada exterior del auditorio.
      reshape(r,[...p.slice(0,3),[181.3,79.1],[185.7,79],...p.slice(5)]);
    }else if(r.n==='Calle Sor Francisca Armendáriz'&&at(0,417.7,-413.5)){
      r.w=Math.min(6.5,r.w);
    }else if(r.n==='Plaza de la Iglesia'&&at(0,-1123.9,-1883.5)){
      r.w=Math.min(5,r.w);
      reshape(r,[p[0],[-1115.6,-1862.2],...p.slice(2)]);
    }
    if(r.r&&!r.o)r.o=1;
  }
}

// Los tableros marcados como puente en las ampliaciones no tenían cotas.
// Interpolar entre estribos, sin rebajar la vía ni el cauce inferior.
export function spanMissingBridges(roads,heightAt,drivable){
  for(const r of roads){
    if(!r.b||r.span||r.e||!drivable(r)||r.p.length<2)continue;
    const a=r.p[0],b=r.p.at(-1);
    const y=heightAt(...a),h=heightAt(...b);
    if(Math.min(y,h)>.3&&Math.hypot(a[0]-b[0],a[1]-b[1])>1){
      r.span=[y,h];
      r.inferredSpan=true;
    }
  }
}

// Los dos tramos llegan a la misma sección en bisectriz, sin tapas superpuestas.
// Si la bisectriz invertiría un triángulo se conserva el cierre convencional.
export function roadJoin(road,i,half){
  if(i<1||i>=road.p.length-1||!road.e||road.span||road.t||road.areaBoundary)return null;
  const [x,z]=road.p[i],[a,b]=road.p[i-1],[c,d]=road.p[i+1];
  const l=Math.hypot(x-a,z-b),r=Math.hypot(c-x,d-z);
  if(Math.min(l,r)<.3)return null;
  const ux=(x-a)/l,uz=(z-b)/l,vx=(c-x)/r,vz=(d-z)/r;
  const dot=ux*vx+uz*vz;
  if(dot<.25||half*Math.abs(ux*vz-uz*vx)>.42*Math.min(l,r,4)*(1+dot))return null;
  const f=half/(1+dot);
  return {x,z,nx:-(uz+vz)*f,nz:(ux+vx)*f};
}
