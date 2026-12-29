import * as THREE from '../vendor/three.module.js';
import {edgesOf,cap,box,wall} from './landmarks-kit.js';
import {signboard,facing} from './centros-comerciales.js';

const brands={
  Decathlon:'#005cb7',MediaMarkt:'#d01422','Leroy Merlin':'#498d2f',Kiabi:'#13396c',
  ALDI:'#184686','Muebles Rey':'#b42d28','Cash GM':'#24477d','Würth':'#b71920',
  Juguetilandia:'#da3e33',Tuco:'#ed6b24',Mundobici:'#303b40'
};
const names={w225861519:'CABEZO BEAZA',w225861535:'CEEIC',w225861537:'LONJA HORTOFRUTÍCOLA',w229466887:'CEFIC'};
// Ajustado al contorno de cada nave. Los módulos de puertas y lucernarios son aproximados.
export function beaza(building,[n,id,name,front],{base,low,top},out,signs,world){
  const tone=new THREE.Color();
  const m={tri(a,b,c,color){
    tone.set(color);
    for(const p of [a,b,c])out.vertex(...p,tone);
  }};
  const retail=!!brands[name] || /Kids|Toys|Sport|Camina/.test(name);
  const offices=!!names[id] && id!=='w225861537';
  const band=brands[name]||['#365570','#47666c','#914e3b','#344957','#626c7a'][n%5];
  const body=building.editorColor||['#c8cbca','#dddbce','#bec3c2','#e1e3df'][n%4];
  const edges=edgesOf(building.p);
  if(id.startsWith('w255831') && building.p.every(([x,z])=>x+z>182&&x+z<545&&x-z>5600&&x-z<6013)){
    // Pequeños módulos de servicio dentro del aparcamiento.
    top=low+3.45;
    cap(m,building.p,top,'#c7cdce');
    for(const {f,len} of edges){
      wall(m,f,0,len,base,top,'#5e757e');
      wall(m,f,0,len,top-.38,top,'#e6e8df',.05);
      for(let j=.1;j<len;j+=2.6)wall(m,f,j,Math.min(j+.12,len),base,top,'#d7e0e1',.08);
    }
    return;
  }
  const frontEdge=edges[front];
  if(frontEdge){
    low=world.heightAt(...frontEdge.mid);
    top=Math.max(top,low+building.h);
  }
  cap(m,building.p,top,'#b3b9b8',building.holes);
  for(const hole of building.holes||[])for(const e of edgesOf(hole))wall(m,e.f,0,e.len,base,top,body);
  const available=e=>e.len>=6 && !world.buildingAt?.(e.mid[0]+e.out[0]*2,e.mid[1]+e.out[1]*2);
  const face=edges[front]&&available(edges[front])?edges[front]:edges.filter(available).sort((a,b)=>b.len-a.len)[0];
  for(const e of edges){
    const {f,len:L}=e;
    if(L<.01)continue;
    wall(m,f,0,L,base,top,body);
    if(L<3)continue;
    wall(m,f,0,L,base,low+.75,'#787f80',.04);
    wall(m,f,0,L,top-.58,top,band,.05);
    if(e!==face){
      if(L>12 && top-low>5)for(let s=1;s<L-5;s+=7)wall(m,f,s,s+4.8,top-2.1,top-1.1,'#576d76',.05);
      continue;
    }
    if(!retail && L>=9){
      // Solera de acceso dividida en paños sobre el terreno.
      for(let s=0;s<L;s+=3){
        const end=Math.min(s+3,L);
        const point=(u,t)=>{
          const [x,,z]=f.at(u,0,t);
          return [x,world.heightAt(x,z)+.036,z];
        };
        for(let t=0;t<9;t+=3){
          const a=point(s,t),b=point(end,t),c=point(end,t+3),d=point(s,t+3);
          if([c,d].some(([x,,z])=>world.onRoad(x,z)||world.buildingAt(x,z)))break;
          m.tri(a,b,c,'#989994');m.tri(a,c,d,'#989994');
        }
      }
    }
    const H=top-low,mid=L/2,door=Math.min(H*.56,4.7);
    const count=Math.max(1,Math.floor(L/(retail?4:8)));
    const span=L/count;
    for(let i=0;i<count;i++){
      const s=(i+.5)*span,w=Math.min(span*.41,2.1);
      const glass=retail||offices||i===0;
      wall(m,f,s-w,s+w,low-.25,low+door,glass?'#274553':'#3e4246',.08);
      if(glass){
        wall(m,f,s-w+.09,s+w-.09,low+door*.64,low+door-.1,'#7695a3',.115);
        wall(m,f,s-.06,s+.06,low,low+door,'#bbc1bc',.14);
        if(offices)wall(m,f,s-w,s+w,low+H*.62,low+H*.78,'#395569',.11);
      }else{
        wall(m,f,s-w+.2,s+w-.2,low,low+door-.15,'#949ea1',.12);
        for(let y=.45;y<door-.2;y+=.54)wall(m,f,s-w+.2,s+w-.2,low+y,low+y+.05,'#495457',.16);
        // Topes de muelle, luminaria y cuadro de maniobra en fachada.
        box(m,f,s-.74,s+.74,low+door+.27,low+door+.42,.06,.32,'#d7e7e4');
        box(m,f,s-w-.32,s-w-.08,low+1.23,low+1.63,.045,.18,'#394950');
        for(const side of [-1,1]){
          const x=s+side*(w-.43);
          box(m,f,x-.12,x+.12,low+.09,low+.51,.16,.29,'#303335');
        }
        for(const a of [-1,1])box(m,f,s+a*w-.09,s+a*w+.09,low,low+1.05,.17,.35,'#ebac2e');
      }
    }
    const depth=retail?1.8:.72;
    box(m,f,.12,L-.12,low+door,low+door+.22,0,depth,band);
    const h=Math.min(H*.24,L*.15),width=Math.min(L*.82,h*8);
    if(name){
      const y=top-h*.5-.25;
      box(m,f,mid-width*.51,mid+width*.51,y-h*.55,y+h*.55,0,.24,band);
      signboard({add(mesh){mesh.userData.beazaSign=true;signs.push(mesh);}},
        {text:names[id]||name.toUpperCase(),at:f.at(mid,y,.29),angle:facing(e.out),width,height:h,bg:band});
    }
    for(let s=4;s<L-3;s+=12){
      const [x,,z]=f.at(s,top,-5);
      if(world.buildingAt?.(x,z)===building)box(m,f,s-1.6,s+1.6,top,top+.32,-5.7,-4.3,'#dbe5e5');
    }
  }
}