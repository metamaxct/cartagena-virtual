// Límites de la consulta de OSM, con margen al norte del paseo y en los muelles.
export const inCentre=(x,z)=>x>=-1400&&x<=1650&&z>=-900&&z<=550;

export function prepareCentre(data,marks,survey,districts){
  for(const r of data.roads){
    if(r.n==='Calle Capitanes Ripoll'&&r.k==='primary'&&r.w===10&&r.o&&r.lanes===2)r.w=7.1;
  }
  if(!marks||(!survey&&!districts))return;
  const controls=new Map(),nodes=new Map();
  for(const entry of survey?.entries??[]){
    const road=data.roads[entry.i];
    if(!road||road.k!==entry.k||road.p[0].some((v,i)=>v!==entry.a[i]))continue;
    const points=entry.points.map(p=>{
      const key=p.slice(0,3).join();
      if(!nodes.has(key))nodes.set(key,[...p]);
      return nodes.get(key);
    });
    controls.set(road,{...entry,points});
  }
  // En las extensiones algunos enlaces tienen 5 m por defecto aunque
  // constan dos carriles. Respetar los caminos estrechos de doble sentido.
  if(districts)for(const r of data.roads){
    if(r.k==='tertiary_link' && r.o && r.lanes===2 && r.w===5)r.w=5.8;
  }
  for(const entry of districts?.entries??[]){
    const road=data.roads[entry.i];
    if(!road||entry.k!==road.k||String(road.p[0])!==String(entry.a)||String(road.p.at(-1))!==String(entry.b))continue;
    if(entry.single)road.o=1;
    if(entry.lanes&&!road.lanes)road.lanes=entry.lanes;
    if(!controls.has(road))controls.set(road,{...entry,points:[]});
  }
  for(const area of districts?.areas??[]){
    const r=data.roads[area.i];
    if(r?.k===area.k&&String(r.p[0])===String(area.a)&&String(r.p.at(-1))===String(area.a))r.areaBoundary=true;
  }
  if(districts)alignDistrictRoads(data,marks);
  marks.controls=controls;
  marks.districts=!!districts;
  // Se conservan las referencias: al desplazar una mediana se mueven también sus nodos.
  const replaces=new Set([...nodes.values()].map(([x,z])=>x+','+z));
  marks.nodes=[...(marks.nodes??[]).filter(([x,z])=>!replaces.has(x+','+z)),...nodes.values()];
}

export function roadCaps(road,i,half,ux,uz){
  const [ax,az]=road.p[i-1],[bx,bz]=road.p[i];
  // En las curvas basta la tangente del semiángulo para cerrar la junta.
  // Evita que el extremo recto del asfalto sobresalga sobre la acera.
  const trim = !road.t && !road.b && !road.span;
  const cap = (p,x,z,dir) => {
    if (!trim) return half*.5;
    if (!p) return .14;
    const dx=p[0]-x,dz=p[1]-z;
    const dot=dir*(ux*dx+uz*dz)/Math.max(.001,Math.hypot(dx,dz));
    return Math.max(.08,half*Math.min(.5,Math.abs(ux*dz-uz*dx)/Math.max(.001,Math.hypot(dx,dz)*(1+dot))));
  };
  return [cap(road.p[i-2],ax,az,-1),cap(road.p[i+1],bx,bz,1)];
}

// Resta el polígono de la calzada a cada losa, incluidos los bordillos verticales.
// El índice solo se usa al construir las aceras. Las alturas se interpolan en los cortes.
export function curbClipper(roads,platforms){
  const grid=new Map(), key=(x,z)=>Math.floor(x/24)*10000+Math.floor(z/24);
  for(const road of roads){
    if(road.t||road.b||platforms.has(road)||!['primary','secondary','tertiary','unclassified','residential','living_street','service','primary_link','secondary_link','tertiary_link','cycleway'].includes(road.k))continue;
    const half=road.w/2+.03;
    for(let i=1;i<road.p.length;i++){
      const [x,z]=road.p[i-1],[u,v]=road.p[i],len=Math.hypot(u-x,v-z);
      if(!len||road.span)continue;
      const a=(u-x)/len,b=(v-z)/len,margin=half*1.6+10;
      const [before,after]=roadCaps(road,i,road.w/2,a,b);
      const seg={road,x:x-a*before,z:z-b*before,a,b,len:len+before+after,half};
      for(let j=Math.floor((Math.min(x,u)-margin)/24);j<=Math.floor((Math.max(x,u)+margin)/24);j++)
        for(let l=Math.floor((Math.min(z,v)-margin)/24);l<=Math.floor((Math.max(z,v)+margin)/24);l++){
          const k=j*10000+l;
          if(!grid.has(k))grid.set(k,[]);
          grid.get(k).push(seg);
        }
    }
  }
  return (poly,own)=>{
    let parts=[poly];
    const cx=(poly[0][0]+poly[2][0])/2,cz=(poly[0][2]+poly[2][2])/2;
    const radius=Math.max(...poly.map(p=>Math.hypot(p[0]-cx,p[2]-cz)));
    for(const seg of grid.get(key(cx,cz))??[]){
      if(seg.road===own)continue;
      const {x,z,a,b,len,half}=seg,dx=cx-x,dz=cz-z;
      const longitudinal=dx*a+dz*b;
      if(Math.abs(dz*a-dx*b)>half+radius||longitudinal< -radius||longitudinal>len+radius)continue;
      const planes=[[a,b,0],[-a,-b,len],[-b,a,half],[b,-a,half]];
      const output=[];
      for(let p of parts){
        for(const [nx,nz,c] of planes){
          const d=p.map(q=>(q[0]-x)*nx+(q[2]-z)*nz+c);
          if(d.every(v=>v<=1e-6)){output.push(p);break;}
          if(d.every(v=>v>=-1e-6))continue;
          const outside=[],inside=[];
          for(let j=0;j<p.length;j++){
            const k=(j+1)%p.length;
            (d[j]<0?outside:inside).push(p[j]);
            if((d[j]<0)!==(d[k]<0)){
              const t=d[j]/(d[j]-d[k]);
              const q=p[j].map((v,m)=>v+(p[k][m]-v)*t);
              inside.push(q);outside.push(q);
            }
          }
          if(outside.length>=3)output.push(outside);
          p=inside;
          if(p.length<3)break;
        }
      }
      parts=output;
      if(!parts.length)break;
    }
    return parts;
  };
}

// Ajustes locales de la simulación para salvar fachadas. Mover el nudo
// completo, incluidos sus ramales, sin modificar los datos originales de OSM.
const adjustments=new Map([
  ['8416.9,-2135.5',[8418.7,-2139.3]],
  ['8460.9,-2115.2',[8462.7,-2119.2]],
  ['-16715.5,3871',[-16716.9,3873.2]],
  ['-16772.1,3828.7',[-16774.5,3832.1]],
  ['-16786.2,3816.3',[-16788.6,3818.9]],
  ['9543.1,-2270.3',[9545.3,-2270.5]],
  ['9548.8,-2237.6',[9550.8,-2238]],
  ['-16798.3,3806',[-16799.9,3807.6]],
  ['9635.2,-2044.9',[9635.8,-2043.5]],
  ['9689.6,-2058.8',[9689.6,-2057.4]],
  ['9371.2,-1809.8',[9373.8,-1810.4]],
  ['9393.8,-1760.8',[9393.6,-1760.8]],
  ['9094.9,-2308.2',[9098.7,-2309]],
  ['9112.7,-2318.1',[9114.3,-2317.1]],
  ['8769.8,-1600',[8774.2,-1602.2]],
  ['8803.3,-1546.4',[8804.9,-1547.2]],
  ['-2240.9,-4394.7',[-2240.3,-4394.3]],
  ['-2257.9,-4419.2',[-2255.3,-4421.2]],
  ['9479.8,-2270.1',[9482.4,-2269.1]],
  ['9477,-2248.3',[9478.4,-2247.5]],
  ['-16299.2,5362.1',[-16297.8,5362.7]],
  ['-16755,3806',[-16758.4,3809]],
]);
function alignDistrictRoads(data,marks){
  // El fondo de saco se solapaba con el restaurante Mares Bravas.
  const approach=data.roads.find(r=>r.n==='Cala Cortina'&&String(r.p.at(-1))==='930,2090'&&String(r.p.at(-2))==='940,2089');
  if(approach){
    // Mantener dos intervalos de 4 m y luego tres para el perfil de alturas.
    approach.p.splice(-2,2,[943,2091.7],[932,2094]);
  }
  const move=p=>{
    const [x,z]=p;
    if(x>-2200&&x<8400)return;
    const dest=adjustments.get(x+','+z);
    if(dest)[p[0],p[1]]=dest;
  };
  for(const r of data.roads)for(const p of r.p)move(p);
  for(const p of marks.nodes??[])move(p);
}
