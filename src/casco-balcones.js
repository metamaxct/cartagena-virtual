import {Color} from '../vendor/three.module.js';

// Interpretaciones del frente visible, sin modificar huellas ni alturas del mapa.
// Tramos en vanos, revoco, piedra y carpintería. Distribución de miradores por eje.
const fronts=new Map([
  // Referencias tipológicas locales en raw/photos/151, 145, 367 y 557.
  ['w226853346',{edge:1,bays:[2],tones:['#e4d7cb'],trim:'#fff6e3',wood:'#493d37',glass:[0]}],
  ['w273616839',{edge:1,bays:[3,3],tones:['#efdfca','#d9af96'],trim:'#fff4e2',wood:'#4a4240',glass:[1,5]}],
  ['w273618063',{edge:4,bays:[3,3],tones:['#fff1d2','#ebcdb3'],trim:'#fff8eb',wood:'#59696a',glass:[3]}],
  ['w273618049',{edge:4,bays:[4,3,5,4],tones:['#e7ded2','#e1b08a','#efddc9','#efe7de'],trim:'#faf2e2',wood:'#5a5048',glass:[0,6,9,13]}],
  ['w342745982',{edge:0,bays:[4],tones:['#c08f68'],trim:'#f1e4d3',wood:'#fbf5eb',glass:[0,3]}],
  ['w273604019',{edge:7,bays:[5,4,5],tones:['#f5dfbd','#dca58a','#f0c983'],trim:'#fff1d9',wood:'#34494b',glass:[1,8,12]}],
  ['w304390643',{edge:5,stepped:true,bays:[2,4,3],tones:['#e9d1a6','#faf0d7','#dba579'],trim:'#ffefdb',wood:'#466253',glass:[4]}],
  ['w273604006',{edge:0,bays:[4,5,4],tones:['#ecd7c6','#dbc8ad','#e6c6b6'],trim:'#fff7ed',wood:'#554138',glass:[0,3,9,12]}],
  ['w273601671',{edge:3,bays:[3,3],tones:['#efc176','#f7e5cd'],trim:'#fff3df',wood:'#465d62',glass:[1,4]}],
]);
export function cascoFront(id,edge){
  const front=fronts.get(id);
  return front?.edge===edge?front:null;
}

// Los relieves comparten el lote opaco de cornisas. Los cristales usan el
// atlas de ventanas de la ciudad y conservan sus encendidos nocturnos.
export function balconada(style,out,rails,ax,az,ux,uz,ox,oz,len,split,top,step,parcels){
  const trim=new Color(style.trim),wood=new Color(style.wood),shade=wood.clone().multiplyScalar(.62);
  const bay=len/style.bays.reduce((a,b)=>a+b),angle=Math.atan2(ox,oz);
  function face(l,r,b,t,d,color,back=d){
    const vertex=(x,y,k)=>out.vertex(ax+ux*x+ox*k,y,az+uz*x+oz*k,color);
    vertex(l,b,back);vertex(r,b,d);vertex(l,t,back);
    vertex(l,t,back);vertex(r,b,d);vertex(r,t,d);
  }
  function ledge(l,r,y,h,d){
    face(l,r,y-h,y,d,trim);
    for(const level of [y-h,y]){
      const v=(x,k)=>out.vertex(ax+ux*x+ox*k,level,az+uz*x+oz*k,level===y?trim:shade);
      v(l,0);v(r,0);v(l,d);v(l,d);v(r,0);v(r,d);
    }
  }
  let index=0;
  for(const [k,count] of style.bays.entries()){
    if(parcels)({split,step}=parcels[k]);
    const l=bay*index,r=l+bay*count;
    ledge(l,r,split,.21,.23);
    ledge(l,r,top-.46,.1,.25);
    for(const edge of [l,r-.19])face(edge,edge+.19,split,top-.35,.05,trim);
    for(let i=0;i<count;i++,index++){
      const s=(index+.5)*bay;
      const gallery=style.glass.includes(index);
      for(let f=0;split+(f+1)*step<=top+.01 && step>=2.89;f++){
        const y=split+step*f;
        if(gallery && f<3){
          const a=s-.97,b=s+.97;
          ledge(a,b,y+.09,.15,.48);
          face(a,b,y+.09,y+.56,.43,wood);
          face(a,a,y+.1,y+2.75,.43,wood,0);
          face(b,b,y+.1,y+2.75,.43,wood,0);
          for(const dx of [-.97,-.36,.29,.9])face(s+dx,s+dx+.07,y+.56,y+2.72,.43,wood);
          for(const dy of [.56,2.18,2.65])face(a,b,y+dy,y+dy+.08,.43,wood);
          ledge(a-.06,b+.06,y+2.89,.16,.51);
        }else{
          ledge(s-.84,s+.84,y+2.84,.12,.15);
          if(f===0 || (i+f)%3===0)rails.push({x:ax+ux*s,y:y+.1,z:az+uz*s,angle});
          else face(s-.73,s+.73,y+.28,y+.38,.12,trim);
        }
      }
    }
  }
}
