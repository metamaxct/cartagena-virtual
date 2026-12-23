// Bordados y telas de las imágenes: el oro se pinta en el material, así no se deshace al acercarse. Los dibujos son propios, no calcan los de la cofradía.
export const BORDADO = /* glsl */ `
  // Roleo vegetal en una celda de −1 a 1: tallo en espiral, hojas alrededor y flor en el centro
  float roleo(vec2 q){ float r=length(q), a=atan(q.y,q.x), w=max(fwidth(r),.004); float tallo=abs(fract(r*2.1-a/6.2832+.5)-.5)/2.1; float gr=.028+.05*pow(abs(sin(a*5.+r*7.)),3.)*smoothstep(.15,.4,r); float d=1.-smoothstep(gr,gr+.02+w,tallo+max(0.,r-.93)*2.);
    float ho=abs(sin(a*4.5+.6)), hoja=.76+.22*ho; d=max(d,(1.-smoothstep(hoja-w,hoja+w,r))*smoothstep(.76,.79+w,r)*smoothstep(.45,.6,ho)); float fl=.2+.07*abs(cos(a*2.5)); d=max(d,1.-smoothstep(fl-w,fl+w,r)); return d; }
  float cenefa(vec2 q){ float i=floor(q.x); vec2 f=vec2(fract(q.x)*2.-1.,q.y*2.-1.); if(mod(i,2.)>.5) f.x=-f.x; return roleo(f*1.02)*step(0.,q.y)*step(q.y,1.); }
  float filete(float d, float g){ float w=max(fwidth(d),.0012); return 1.-smoothstep(g,g+w,abs(d)); }
  void dora(inout vec3 b, float k, float luz){ b=mix(b, vec3(1.25,.80,.27)*luz, clamp(k,0.,1.)); }
`;
const luzHilo = 'float hl=.72+.5*abs(sin((vObj.x*1.3+vObj.y+vObj.z*.8)*520.))*clamp(.004/max(fwidth(vObj.y),.0001),0.,1.);';
const uT = 'vTint.z>.5', uM = 'vTint.w>.5';
export const opciones = {
  // Túnica morada: cenefa ancha en el bajo que sube por el centro, pechera y puños
  s_jesus: { fragmentHead: BORDADO, key: 'bJesus', rough: 0.7, fragmentColor: `if(${uT}){ ${luzHilo} vec3 p=vObj; float a=atan(p.x,p.z+.03), k=0.;
      if(p.y<1.02&&abs(p.x)<.42){ float u=a*1.9; k=max(k,cenefa(vec2(u*2.,(p.y-.07)/.26))); k=max(k,filete(p.y-.05,.012)); k=max(k,filete(p.y-.355,.007)); float alto=.40+.42*smoothstep(1.1,.0,abs(a)); float v=(p.y-.38)/.2; if(p.y<alto) k=max(k,cenefa(vec2(v,(a*.36+.5*.2*1.)/.2*1.))*step(abs(a*.36),.1)); k=max(k,cenefa(vec2(v,(a*.30-.12)/.17))*step(p.y,alto-.08)); k=max(k,cenefa(vec2(v,(-a*.30-.12)/.17))*step(p.y,alto-.08)); float m=sin(p.y*70.)*cos(a*24.); k=max(k,smoothstep(.93,.97,m)*step(alto,p.y)*.9); }
      else if(p.y>=1.02){ float x=abs(p.x); if(p.z>0.&&x<.13) k=max(k,cenefa(vec2((p.y-1.05)/.085,fract(x/.065)))*step(x,.13)); k=max(k,filete(x-.135,.005)*step(0.,p.z)); vec2 m=vec2(length(p-vec3(sign(p.x)*.22,1.36,.26)),0.); if(m.x<.17){ float an=atan(p.y-1.32,p.z-.2); k=max(k,cenefa(vec2(an*1.6,(m.x-.04)/.1))); } }
      dora(base,k,hl*pow(vDet.r,1.6)); }` },
  // Túnica granate con frontal bordado; manto azul con orla ancha y ramos sueltos
  s_dolorosa: { fragmentHead: BORDADO, key: 'bDolo', rough: 0.68, fragmentColor: `{ ${luzHilo} vec3 p=vObj; float k=0.; if(${uM}){ float a=atan(p.x,p.z+.1+.5*clamp(1.-p.y,0.,1.)), r=length(vec2(p.x,p.z+.1+.5*clamp(1.-p.y,0.,1.))), s=(1.77-p.y)*1.25; float u=a*2.2;
        k=max(k,cenefa(vec2(u*2.1,(p.y-.05)/.24))); k=max(k,filete(p.y-.025,.012)); k=max(k,filete(p.y-.315,.008)); float bo=(abs(atan(p.x,p.z+.02))-1.32)*length(vec2(p.x,p.z+.02)); if(p.y<1.4&&bo<.2) k=max(k,cenefa(vec2(p.y/.15,(bo-.015)/.14))); k=max(k,filete(bo-.012,.009)*step(p.y,1.5)); vec2 g=vec2(u*1.7,p.y*4.2); vec2 id=floor(g), f=(fract(g)-.5)*2.; f.x+=.0; if(mod(id.x+id.y,2.)>.5) f.x=-f.x; if(p.y>.36&&p.y<1.42&&bo>.2) k=max(k,roleo(f*mix(1.5,1.18,smoothstep(1.3,.5,p.y)))); if(p.y>=1.42) k=max(k,smoothstep(.9,.95,sin(p.y*85.)*cos(a*16.))*.9); }
      else if(${uT}){ float a=atan(p.x,p.z); if(p.y<1.){ if(abs(a)<.62){ k=max(k,cenefa(vec2(p.y/.13,abs(a)*.42/.13))); k=max(k,cenefa(vec2(p.y/.13+.5,abs(a)*.42/.13-1.))); } k=max(k,cenefa(vec2(a*4.2,(p.y-.04)/.2))); k=max(k,filete(p.y-.03,.01)); } else k=max(k,smoothstep(.86,.92,sin(p.y*90.)*sin(p.x*90.))*.9); }
      if(dot(vTint,vec4(1.))<.3&&p.y>1.2&&base.b>.4*base.r) { float q=p.x+p.z*.6, m=sin((p.y+q)*175.)*sin((p.y-q)*175.), v=sin(p.y*62.+2.2*cos(q*62.)); base*=1.02-.24*smoothstep(.35,.75,m)*smoothstep(-.5,.3,v)-.1*(1.-smoothstep(.0,.25,abs(v))); } dora(base,k,hl*pow(vDet.r,1.4)); }` },
  // Túnica crema y capa granate con cenefa
  s_sanjuan: { fragmentHead: BORDADO, key: 'bJuan', rough: 0.75, fragmentColor: `{ ${luzHilo} vec3 p=vObj; float k=0.; if(${uM}){ float a=atan(p.x,p.z+.05), r=length(vec2(p.x,p.z+.05)), bo=(abs(a)-1.2)*r; k=max(k,cenefa(vec2(a*3.4,(p.y-.05)/.2))); k=max(k,filete(p.y-.03,.01)); k=max(k,filete(p.y-.27,.007)); if(abs(p.z)<9.&&abs(a)<1.7&&p.y<1.3) { k=max(k,cenefa(vec2(p.y/.15,(bo-.012)/.13))); k=max(k,filete(bo-.008,.007)); } } else if(${uT}&&p.y<.95){ float a=atan(p.x,p.z); k=max(k,cenefa(vec2(a*2.8,(p.y-.05)/.17))*.95); k=max(k,filete(p.y-.035,.008)); if(abs(a)<.3) k=max(k,cenefa(vec2(p.y/.16,(a*.28+.075)/.15))*.9); }
      dora(base,k,hl*pow(vDet.r,1.4)); }` },
};
// Oro sobre terciopelo para paños lisos: u, v en metros desde el centro. Se usa en estandarte, sudario y faldones
export const pano = (tono, borde = '.5', alto = '.8') => `{ vec2 p=vPl; float k=0., hl=.72+.5*abs(sin((p.x+p.y)*620.))*clamp(.004/max(fwidth(p.y),.0001),0.,1.); vec2 e=vec2(${borde}-abs(p.x),${alto}-abs(p.y)); if(e.x<.13) k=max(k,cenefa(vec2(p.y/.14,(e.x-.015)/.11))); else if(e.y<.13) k=max(k,cenefa(vec2(p.x/.14,(e.y-.015)/.11))); k=max(k,filete(min(e.x,e.y)-.008,.007)); k=max(k,filete(min(e.x,e.y)-.14,.004)); ${tono} dora(base,k,hl); }`;
