import {joinLevels} from './junction-levels.js';

// Rasantes de las ampliaciones sin perfil. Se calculan todas sobre el relieve
// original antes de excavar, para que una vía no herede el corte de otra.
function profile(road,heightAt,portals) {
  const values=[], distances=[];
  // En las inmediaciones de un paso superior fijar también la cota
  // de la vía inferior aunque el terreno sea casi horizontal.
  let uneven=road.p.some(([x,z])=>x>-1570&&x< -1430&&z> -3200&&z< -2960);
  for(let i=1;i<road.p.length;i++){
    const [x,z]=road.p[i-1],[u,v]=road.p[i];
    const len=Math.hypot(u-x,v-z), n=Math.max(1,Math.ceil(len/4));
    const dx=(v-z)/(len||1)*road.w/2,dz=(x-u)/(len||1)*road.w/2;
    for(let k=i===1?0:1;k<=n;k++){
      const a=x+(u-x)*k/n,b=z+(v-z)*k/n;
      const y=heightAt(a,b);
      if(!Number.isFinite(y))return;
      if(!uneven){
        const l=heightAt(a-dx,b-dz),r=heightAt(a+dx,b+dz);
        uneven=Math.abs(l-r)>.22||Math.abs(l+r-2*y)>.28;
      }
      distances.push(k?len/n:0);
      values.push(y);
    }
  }
  const start=portals.get(road.p[0].join(',')),end=portals.get(road.p.at(-1).join(','));
  if((!uneven&&start==null&&end==null)||!values.some(y=>y>.4))return;
  // Conservar los extremos compartidos y las rectas inclinadas, incluso si
  // los puntos de la polilínea original no estaban espaciados uniformemente.
  for(let pass=0;pass<3;pass++){
    const prev=values.slice();
    for(let i=1;i<values.length-1;i++){
      const a=distances[i],b=distances[i+1];
      if(a+b)values[i]=.5*(prev[i]+(prev[i-1]*b+prev[i+1]*a)/(a+b));
    }
  }
  // Los últimos metros de la trinchera enlazan con el suelo de la boca.
  for(const [index,level,dir] of [[0,start,1],[values.length-1,end,-1]]){
    if(level==null)continue;
    const delta=level-values[index];
    let d=0;
    for(let i=index;i>=0&&i<values.length&&d<26;i+=dir){
      const t=d/26;
      values[i]+=delta*(1-t*t*(3-2*t));
      d+=distances[dir===1?i+1:i];
    }
  }
  // El acceso al embarcadero empieza bajo el agua. Conservar su
  // inclinación longitudinal y apoyar todo el ancho en el talud.
  if(road.p[0][0]===1446.7&&road.p[0][1]===4410.1){
    for(let i=0;i<3;i++)values[i]+=(3-i)*.18;
  }
  road.e=Float32Array.from(values);
  road.graded=true;
  // Arcén para los hitos y la bionda en vías interurbanas.
  if(/^(primary|secondary|tertiary|unclassified)(_link)?$/.test(road.k))road.shoulder=1.1;
}

// Rebajar solo los vértices del triángulo que invade la plataforma.
// El peso baricéntrico evita excavar la ladera entera al rozar una esquina.
function cut(grid,x,z,y){
  const {x0,z0,nx,nz,h,step}=grid;
  const u=(x-x0)/step,v=(z-z0)/step;
  if(u<0||v<0||u>=nx-1||v>=nz-1)return;
  const i=Math.floor(u),j=Math.floor(v),a=j*nx+i;
  const dx=u-i,dz=v-j,first=dx+dz<=1;
  const p=first?a:a+nx+1,q=a+1,r=a+nx;
  if(h[p]<=3&&h[q]<=3&&h[r]<=3)return;
  const l=Math.abs(1-dx-dz),m=first?dx:1-dz,n=first?dz:1-dx;
  const excess=l*h[p]+m*h[q]+n*h[r]-10*y;
  if(excess<.85)return;
  const weight=(h[p]>3?l*l:0)+(h[q]>3?m*m:0)+(h[r]>3?n*n:0);
  if(!weight)return;
  const delta=(excess+.45)/weight;
  if(h[p]>3)h[p]=Math.max(4,Math.round(h[p]-l*delta));
  if(h[q]>3)h[q]=Math.max(4,Math.round(h[q]-m*delta));
  if(h[r]>3)h[r]=Math.max(4,Math.round(h[r]-n*delta));
}

// La explanada del muelle y la terraza del molino tienen un suelo modelado
// aparte de la rejilla. Enlazar la rasante con ese suelo en vez de excavar debajo.
function matchPlatform(road,heightAt){
  const east=road.k==='service'&&road.p.some(([x,z])=>x>850&&x<920&&z>140&&z<230);
  const mill=road.n==='Subida al Molino';
  const ramp=road.k==='track'&&road.p[0][0]===-1174.4&&road.p[0][1]===320.2;
  if(!mill && !east && !ramp && (road.k!=='service'&&road.k!=='living_street' ||
      !road.p.some(([x,z])=>x>-175&&x<230&&z>260&&z<480)))return;
  const e=road.e;
  let k=0;
  const step=[];
  for(let i=1;i<road.p.length;i++){
    const [x,z]=road.p[i-1],[a,b]=road.p[i];
    const len=Math.hypot(a-x,b-z),n=Math.max(1,Math.ceil(len/4));
    for(let j=i===1?0:1;j<=n;j++,k++){
      const X=x+(a-x)*j/n,Z=z+(b-z)*j/n;
      step[k]=len/n;
      if(!mill && !(ramp&&Math.abs(Z-361)<6) && !(east&&X>850&&X<920&&Z>140&&Z<230) && !(X>-175&&X<230&&Z>260&&Z<480))continue;
      const side=road.w*.5/(len||1);
      const h=Math.max(heightAt(X,Z),heightAt(X-(b-z)*side,Z+(a-x)*side),heightAt(X+(b-z)*side,Z-(a-x)*side));
      if(h>e[k]&&h-e[k]<(mill?3.5:1.3))e[k]=h;
      // En el último giro la terraza empieza en la cara interior.
      if(mill&&k>=e.length-3)e[k]=Math.max(e[k],heightAt(187,-533.8));
      if(road.k==='living_street'&&Math.hypot(X+127.5,Z-292)<5)e[k]=Math.max(e[k],heightAt(-127.5,292));
      if(ramp&&Math.abs(Z-361)<5)e[k]=Math.max(e[k],1.6);
    }
  }
  for(let j=1;j<k;j++)e[j]=Math.max(e[j],e[j-1]-.14*step[j]);
  for(let j=k-1;j>0;j--)e[j-1]=Math.max(e[j-1],e[j]-.14*step[j]);
}

// Tramos donde el relieve tiene discontinuidades verificadas en la auditoría.
// Limitar la rasante sólo en perfiles generados y sin rebajar la montaña.
// Propagar la nueva cota en los empalmes compartidos a nivel.
const steepSites=new Set(['1286.9,-59.5','1268.2,-3.4','1591.6,1767.1','2676.7,4368.9',
  '2694.4,4344.4','3452.7,4340.4','-12397.9,4524.7','4289.5,-795.5','9687.6,1299.3','13116.1,866.5']);
export function repairGrades(roads){
  const active=new Set(roads.filter(r=>r.graded&&r.p.some(p=>steepSites.has(p.join(',')))));
  if(!active.size)return;
  const levels=new Map();
  for(let pass=0;pass<6;pass++){
    let changed=false;
    for(const road of roads){
      if(!road.graded||(!active.has(road)&&!road.p.some(p=>levels.has(p.join(',')))))continue;
      active.add(road);
      const e=road.e,steps=[0],nodes=[0];
      for(let i=1;i<road.p.length;i++){
        const [x,z]=road.p[i-1],[a,b]=road.p[i];
        const d=Math.hypot(a-x,b-z),n=Math.max(1,Math.ceil(d/4));
        for(let j=0;j<n;j++)steps.push(d/n);
        nodes.push(steps.length-1);
      }
      if(e.length!==steps.length)continue;
      const original=nodes.map(i=>e[i]);
      const limit=road.k==='track' ? .26 : .21;
      for(let i=0;i<nodes.length;i++){
        const at=nodes[i];
        e[at]=Math.max(e[at],levels.get(road.p[i].join(','))??-Infinity);
      }
      for(let i=1;i<e.length;i++)e[i]=Math.max(e[i],e[i-1]-steps[i]*limit);
      for(let i=e.length-1;i>0;i--)e[i-1]=Math.max(e[i-1],e[i]-steps[i]*limit);
      for(let i=0;i<nodes.length;i++){
        const key=road.p[i].join(','),y=e[nodes[i]];
        if(y>original[i]+.001 && y>(levels.get(key)??-Infinity)+.001){levels.set(key,y);changed=true;}
      }
    }
    if(!changed)break;
  }
}

export function gradeRoads(data,heightAt,drivable){
  const {far,terrain}=data,f=far?.fine;
  const roads=data.roads.filter(r=>drivable(r)&&!r.t&&!r.span&&!r.b&&r.k!=='pedestrian'&&r.w>0);
  const portals=new Map();
  for(const r of data.roads)if(r.t&&r.y){
    portals.set(r.p[0].join(','),r.y[0]);
    portals.set(r.p.at(-1).join(','),r.y[1]);
  }
  for(const road of roads)if(!road.e)profile(road,heightAt,portals);
  joinLevels(data.roads);
  repairGrades(roads);
  // Solo rebajar salientes que atraviesan la cara superior del tablero.
  // El cauce y las calzadas inferiores conservan su propia cota.
  for(const r of data.roads){
    if(!r.span||r.t||!drivable(r))continue;
    let length=0,from=0;
    for(let i=1;i<r.p.length;i++)length+=Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]);
    if(!length)continue;
    for(let i=1;i<r.p.length;i++){
      const [x,z]=r.p[i-1],[u,v]=r.p[i],len=Math.hypot(u-x,v-z);
      if(!len)continue;
      const n=Math.ceil(len);
      for(let j=0;j<=n;j++){
        const s=j/n,y=r.span[0]+(r.span[1]-r.span[0])*(from+s*len)/length;
        for(let l=-2;l<=2;l++){
          const side=l*r.w/(4*len),X=x+s*(u-x)-side*(v-z),Z=z+s*(v-z)+side*(u-x);
          const outside=f&&(X<f[0]||X>f[1]||Z<f[2]||Z>f[3]);
          if(y>.4&&heightAt(X,Z)-y<1.5)cut(outside?far:terrain,X,Z,y);
        }
      }
      from+=len;
    }
  }
  for(const road of roads){
    if(!road.e)continue;
    if(!road.bank)matchPlatform(road,heightAt);
    // El ramal de servicio termina en mitad de la curva peraltada.
    // Transición de 14 m hasta el empalme y recuperación progresiva.
    if(road.p[1]?.[0]===-15145.8 && road.p[1][1]===1586.8 &&
       road.bank?.length===34 && Math.abs(road.bank[4]-.044)<1e-5){
      const taper=[1,.84,.59,.32,.18,.32,.59,.84,1];
      for(let j=0;j<taper.length;j++)road.bank[j]*=taper[j];
    }
    const half=road.w/2+(road.shoulder||0);
    let k=0;
    for(let i=1;i<road.p.length;i++){
      const [x,z]=road.p[i-1],[u,v]=road.p[i];
      const len=Math.hypot(u-x,v-z),parts=Math.max(1,Math.ceil(len/4));
      const dx=(u-x)/(len||1),dz=(v-z)/(len||1);
      const across=2*Math.ceil(half/2.5);
      for(let j=0;j<=parts*2;j++){
        const s=j/2,index=k+Math.floor(s),t=s%1;
        const y=t?(road.e[index]+road.e[index+1])/2:road.e[index];
        if(!(y>.4))continue;
        const bank=road.bank?(t?(road.bank[index]+road.bank[index+1])/2:road.bank[index]):0;
        const a=x+(u-x)*s/parts,b=z+(v-z)*s/parts;
        for(let l=0;l<=across;l++){
          const side=(2*l/across-1)*half;
          const X=a-dz*side,Z=b+dx*side;
          const outside=f&&(X<f[0]||X>f[1]||Z<f[2]||Z>f[3]);
          cut(outside?far:terrain,X,Z,y+side*bank);
        }
      }
      k+=parts;
    }
  }
}
