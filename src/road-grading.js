import {joinLevels} from './junction-levels.js';

// Rasantes de las ampliaciones sin perfil. Se calculan todas sobre el relieve
// original antes de excavar, para que una vía no herede el corte de otra.
function profile(road,heightAt,portals) {
  const values=[], distances=[];
  let uneven=false;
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
  for(const road of roads){
    if(!road.e)continue;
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
