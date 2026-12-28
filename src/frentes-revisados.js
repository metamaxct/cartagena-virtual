import {Color} from '../vendor/three.module.js';
import {arch,box,edgesOf,frame,quad,wall} from './landmarks-kit.js';
import {balcony,carvedCrest,gallery,moulding,windowFrame} from './facade-kit.js';

// Referencias de trabajo raw/photos/{367,557,19,177}.jpg. Se construyen
// las formas de la fotografía dentro del lote de la manzana, sin mapas nuevos.
const fronts=new Map([
  ['r4856864',[5]],['w266910443',[0,1,3]],['w266910450',[0,1,3]],
  ['w273617182',[1,2]],['w342745983',[0,1,2]],
  ['w49261232','all'],['w226000065','all'],
]);
export const hasReference=id=>fronts.has(id);

// El talud de la malla de 5 m atravesaba la fachada y la explanada.
// Tocar solo las muestras del acceso, manteniendo el cerro tras el muro.
export function clearGisbert(map){
  const b=map.buildings.find(b=>b.id==='w226000065');
  if(!b||b.gone||b.p[18]?.[0]!==369.9||b.p[18][1]!==-6.1)return;
  const {x0,z0,nx,nz,h,step}=map.terrain;
  if(step!==5)return;
  for(let i=Math.ceil((355-x0)/step);i*step+x0<=389;i++){
    for(let j=Math.ceil((-21-z0)/step);j*step+z0<=11;j++){
      if(i<0||j<0||i>=nx||j>=nz)continue;
      const dx=x0+i*step-369.9,dz=z0+j*step+6.1;
      const s=.68514*dx+.72841*dz,t=.72841*dx-.68514*dz;
      if(s>=-10&&s<=20&&t>=-5.8&&t<7.5)h[j*nx+i]=Math.min(h[j*nx+i],64);
    }
  }
}

export function referenceFront(id,i){
  const list=fronts.get(id);
  return list==='all'||!!list?.includes(i);
}
const ivory='#f3ead7', iron='#35393d',stone='#decfb8';
export function flatBatch(out){
  const tone=new Color();
  return {tri(a,b,c,col){
    tone.set(col);
    for(const p of [a,b,c])out.vertex(p[0],p[1],p[2],tone);
  }};
}

function gloria(m,{f,len,i},y,top){
  const n=i===2?3:6,bay=len/n,first=y+3.7,step=(top-first-.38)/3;
  wall(m,f,0,len,y-1,top,'#e1cfb8');
  for(const a of [0,len-.32]){
    box(m,f,a,a+.32,y,top+.42,0,.13,ivory);
    moulding(m,f,a-.04,a+.36,top-.24,.26,stone);
  }
  for(const h of [first-.14,top-.23,top])moulding(m,f,0,len,h,.23,ivory);
  for(let j=0;j<n;j++){
    const s=(j+.5)*bay;
    box(m,f,s-bay*.38,s+bay*.38,y+.06,first-.37,.02,.08,iron);
    wall(m,f,s-bay*.35,s+bay*.35,y+.13,first-.52,j===0?'#423e38':'#848786',.095);
    for(let k=1;k<6;k++)wall(m,f,s-bay*.34,s+bay*.34,y+.12+k*.49,y+.16+k*.49,'#555654',.11);
    for(let l=0;l<3;l++){
      const b=first+l*step+.13,h=step*.69;
      if(i===2&&j===1){
        gallery(m,f,s,b-.1,bay*.88,step-.12,ivory,'#738083',.47);
      }else{
        windowFrame(m,f,s,b,1.34,h,ivory,{glass:'#667072'});
        balcony(m,f,s,b-.06,1.97,.59,stone,iron);
        carvedCrest(m,f,s,b+h+.19,1.56,ivory,.13);
      }
    }
  }
  const sc=i===2?len/2:bay*.53;
  arch(m,f,sc,top-.34,1.06,1.27,0,.2,ivory,14);
  for(const sign of [-1,1])arch(m,f,sc+.79*sign,top+.05,.19,.3,.2,.26,stone,10,true);
}

function maranon(m,{f,len,i},y,top){
  const n=i===0?11:i===1?5:3,bay=len/n,first=y+4.4,step=(top-first-.25)/3;
  wall(m,f,0,len,y-1,first,'#efe6d4');
  wall(m,f,0,len,first,top,'#b4beb9');
  wall(m,f,0,len,y-.5,y+.51,'#aa9c83',.03);
  if(i===1){
    box(m,f,len*.22,len*.78,y+.04,first-.48,.02,.085,'#293038');
    for(let k=0;k<30;k++){
      const s=len*(.235+.53*k/30);
      wall(m,f,s,s+.033,y+.09,first-.55,'#49515a',.1);
    }
    for(const s of [.12,.88])windowFrame(m,f,len*s,y+1.12,.52,1.48,'#ccc6b8');
  }else for(let j=0;j<n;j++)windowFrame(m,f,(j+.5)*bay,y+1.28,.72,1.54,'#cec9bd');
  for(let l=0;l<3;l++){
    const b=first+step*l;
    for(let j=0;j<n;j++){
      const s=(j+.5)*bay,w=Math.min(bay*.7,1.55);
      windowFrame(m,f,s,b+.64,w,step*.56,'#e6e5de',{glass:'#50616b'});
      const shutter=(j*7+l*3)%5;
      if(shutter)box(m,f,s-w*.46,s+w*.46,b+step*.73-shutter*.39,b+step*.74,.08,.105,l===0?'#70604b':'#d8d8d1');
    }
    if(i===1){
      for(const s of [bay*.5,len-bay*.5])balcony(m,f,s,b+.04,bay,.71,ivory,'#615746');
    }else balcony(m,f,len/2,b+.04,len-.05,.68,ivory,'#615746');
    moulding(m,f,0,len,b,.18,ivory);
  }
  balcony(m,f,len/2,top,len-.03,.29,ivory,'#6e6b62');
}

function marina(m,{f,len,i},y,top){
  wall(m,f,0,len,y-1,top,'#cabbab');
  const n=Math.max(1,Math.round(len/3.6));
  for(let j=0;j<n;j++){
    const l=j*len/n,r=(j+1)*len/n;
    wall(m,f,l+.12,r-.12,y+.32,top-.56,'#3c4c51',.025);
    box(m,f,l,l+.21,y,top-.4,0,.32,stone);
  }
  moulding(m,f,0,len,top-.2,.31,ivory);
  if(i!==12)return;
  // Dos cuerpos retranqueados sobre el porche. Ejes locales de la parcela.
  for(const [a,b,back,front,floors] of [[.25,15.7,-28,-4,5],[16,29.5,-29,-1.7,4]]){
    const high=top+floors*3.13;
    box(m,f,a,b,top-.04,high,back,front,'#c8b7a3');
    const faces=[frame([f.at(a,0,front)[0],f.at(a,0,front)[2]],f.along,f.out),
      frame([f.at(b,0,front)[0],f.at(b,0,front)[2]],f.out.map(v=>-v),f.along),
      frame([f.at(a,0,back)[0],f.at(a,0,back)[2]],f.out,f.along.map(v=>-v))];
    for(const [j,g] of faces.entries()){
      const span=j===0?b-a:front-back,count=j===0?3:6;
      for(let k=0;k<floors;k++){
        for(let l=0;l<count;l++){
          const s=(l+.5)*span/count;
          windowFrame(m,g,s,top+3.13*k+.81,1.57,1.47,'#d7c6b3',{glass:(k+l)%4?'#50606a':'#a8a4a0'});
        }
      }
      balcony(m,g,span/2,high-2.61,span*.81,.82,stone,'#dedede');
      moulding(m,g,0,span,high,.22,ivory);
    }
  }
}

// Ritmo de paños y terrazas inspirado en Soldado Rosique 1 y 3
// (raw/photos/cand) y en el bloque escalonado de raw/photos/837.jpg.
function torre(m,{f,len,i},y,top,id){
  const red=id==='r4856864',side=i!==0&&!red;
  const levels=Math.max(1,Math.round((top-y-3.6)/3.1)),step=(top-y-3.6)/levels;
  const brick=red?'#a95b48':id==='w266910443'?'#d9b786':'#e2cbad';
  const n=red?14:side?4:10,bay=len/n;
  wall(m,f,0,len,y,top,brick);
  for(let j=0;j<n;j++){
    const s=(j+.5)*bay,a=j*bay,b=a+bay;
    const terrace=!side&&(red?[1,2,4,5,8,9,11,12]:[0,1,4,5,8,9]).includes(j);
    wall(m,f,a+.13,b-.13,y+.1,y+3.24,j%4?'#41515a':'#686257',.04);
    box(m,f,a,a+.18,y,y+3.6,0,.24,stone);
    if(terrace)wall(m,f,a+.03,b-.03,y+3.6,top,'#6e6861',.03);
    for(let k=0;k<levels;k++){
      const h=y+3.6+k*step;
      const w=terrace?bay*.86:bay*.53,t=terrace?.13:.85;
      const glass=(j*7+k*3)%9===0?'#ada9a0':'#485b64';
      wall(m,f,s-w/2,s+w/2,h+t,h+step-.56,ivory,.07);
      wall(m,f,s-w/2+.07,s+w/2-.07,h+t+.08,h+step-.65,glass,.085);
      wall(m,f,s-.03,s+.03,h+t,h+step-.55,ivory,.094);
      if(terrace){
        box(m,f,a,b,h,h+.16,0,.72,ivory);
        wall(m,f,a,b,h+.17,h+.91,(j+k)%4?'#bdbeb5':'#8c999b',.68);
        wall(m,f,a,b,h+.91,h+.99,iron,.69);
        if((j+3*k)%7===0)box(m,f,a,b,h+step-.7,h+step-.56,.1,.76,'#668474');
      }
    }
  }
  moulding(m,f,0,len,top,.26,ivory);
  moulding(m,f,0,len,y+3.45,.24,stone);
}

export function drawReference(m,building,i,base,low,top){
  const edge=edgesOf(building.p)[i],{f,len}=edge;
  wall(m,f,0,len,base,low,'#aa9b85');
  if(['r4856864','w266910443','w266910450'].includes(building.id))return torre(m,edge,low,top,building.id);
  if(building.id==='w273617182')return gloria(m,edge,low,top);
  if(building.id==='w342745983')return maranon(m,edge,low,top);
  if(building.id==='w49261232')return marina(m,edge,low,top);
  // El pabellón y el ascensor tienen modelo propio en lift-area.js.
  wall(m,f,0,len,base,top,'#aa806d');
  if(i<14)return;
  const count=Math.ceil(len/3.25);
  for(let k=0;k<count;k++){
    const a=k*len/count,b=(k+1)*len/count;
    if(i===18 && k===2){
      wall(m,f,a,b,low,top,'#312827',.09);
      box(m,f,a+.24,b-.24,low,low+2.32,.1,.15,'#272d30');
      wall(m,f,a+.32,b-.32,low+1.3,low+2.21,'#546064',.16);
      continue;
    }
    box(m,f,a+.055,b-.055,low+1.36,top,.01,.16,'#c09783');
    quad(m,f.at(a+.055,low,.68),f.at(b-.055,low,.68),f.at(b-.055,low+1.36,.16),f.at(a+.055,low+1.36,.16),'#be917a');
  }
}
