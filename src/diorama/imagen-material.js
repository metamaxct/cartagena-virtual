// Materia de las tres imágenes: carnación al óleo con barniz, pelo tallado, terciopelo bordado, encaje y metales. Cada pieza trae su clase en aBanda.x.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
import { atlasBordado, LEE } from './bordado.js';
const K = 1, col = (h) => ({ value: new T.Color(h).multiplyScalar(K) });
// Dónde va cada bordado: m en metros; en la falda, x=0 delante; en las mangas x=1 en el eje; en el manto x=0 detrás; en los paños x=−1 en el canto
const TRAZA = {
  jesus: { tela: `float w=m.x; vec2 q=vec2(mod(w+.48,.96),m.y-.135); bordar(b_ramo(q,vec2(1.,0.))); bordar(b_orla(vec2(w,m.y-.012),vec2(1.,0.)));`,
    manga: `if(m.x>.6){ vec2 q=vec2(abs(m.x-1.)+.004,m.y-.03); vec4 r=b_rama(vec2(q.x,m.y-.05),vec2(0.,1.)); bordar(r); if(m.y>.56) bordar(b_greca(vec2(m.x,m.y-.565),vec2(1.,0.))); } else if(m.x>-.2&&m.x<.2){ float x=abs(m.x); bordar(b_rama(vec2(x-.018,m.y-1.075),vec2(0.,1.))); } else bordar(b_campo(m,vec2(1.)));`, manto: '', panel: '' },
  dolorosa: { tela: `vec2 q=vec2(mod(m.x+.48,.96),m.y-.125); bordar(b_ramo(q,vec2(1.,0.))); bordar(b_orla(vec2(m.x,m.y-.01),vec2(1.,0.)));`,
    manga: `if(m.x>.6&&m.y>.42) bordar(b_greca(vec2(m.x,m.y-.44),vec2(1.,0.))); else if(m.x<.6&&m.y>1.25) bordar(b_campo(m*1.6,vec2(1.)));`,
    manto: `if(m.x<-.55&&m.x>-1.01&&vObj.z>-.12){ float e=m.x+1.; bordar(b_rama(vec2(e-.012,m.y),vec2(0.,1.))); if(e>.225) bordar(b_campo(vec2(e,m.y)*1.15,vec2(1.))); if(e<.0125||(e>.215&&e<.2235)) linea(); } else { if(m.y<1.45){ float a=abs(m.x); bordar(b_orla(vec2(m.x*.9,m.y-.01)*.8,vec2(1.,0.))); vec2 q=vec2(mod(m.x+.45,.9),mod(m.y-.17,.675)); if(m.y<1.52) bordar(b_manto(q,vec2(0.))); } else bordar(b_campo(m*2.2,vec2(1.))); }`, panel: '' },
  sanjuan: { tela: `vec2 q=vec2(mod(m.x+.36,.72)*1.333,(m.y-.12)*1.6); bordar(b_ramo(q,vec2(1.,0.))); bordar(b_greca(vec2(m.x,m.y-.014),vec2(1.,0.)));`,
    manga: `if(m.x>.6){ if(m.y>.47) bordar(b_greca(vec2(m.x,m.y-.485),vec2(1.,0.))); } else if(abs(m.x)<.2){ float x=abs(m.x); bordar(b_rama(vec2(x-.012,(m.y-1.1))*1.25,vec2(0.,1.))); }`,
    manto: `if(m.x<-.7&&m.x>-1.01&&vObj.x<-.2){ float e=m.x+1.; vec2 q=vec2(e-.03,mod(m.y-.14,.46)); if(q.y<.17) bordar(b_medalla(q,vec2(0.))); else bordar(b_panel(vec2((e-.115)*.8+.0675,(q.y-.18)*1.5),vec2(0.))); if(e<.012||(e>.222&&e<.232)) linea(); } else { bordar(b_orla(vec2(m.x,m.y-.012),vec2(1.,0.))); if(m.y>.17&&m.y<1.4) { vec2 q=vec2(mod(m.x+.45,.9),m.y-.2); if(abs(m.x)<.45) bordar(b_manto(q,vec2(0.))); else bordar(b_campo(m,vec2(1.))); } }`,
    panel: `if(m.x<.5) bordar(b_panel(vec2(m.x+.0675,m.y),vec2(0.)));` },
  // Crucificado: hilos de sangre finos y secos en las llagas y rozaduras en las rodillas, sin recrearse
  cristo: { tela: '', manga: '', manto: '', panel: '', piel: `{ float s=min(gota(m,vec2(-.099,1.176),.115,.0021),gota(m,vec2(-.092,1.174),.07,.0016)); s=min(s,length((m-vec2(-.0965,1.1785))*mat2(.86,-.5,.5,.86)*vec2(.34,1.))-.0036);
      float a=abs(m.x), l=clamp(.7-a,0.,.17); s=min(s,length(vec2(a-.70+l,m.y-1.546+.33*l+.0022*sin(a*150.)))-.0024*(1.-3.*l)); s=min(s,length(vec2(a-.712,m.y-1.549))-.0125); vec2 e=m-vec2(.004,.215); s=min(s,min(gota(e,vec2(.0),.09,.0024),gota(e,vec2(.012,-.004),.06,.0018)));
      float k=cor(s,.0006+w); vec2 r1=m-vec2(-.142,.655), r2=m-vec2(.052,.68); float rz=max(1.-length(r1)/.034,1.-length(r2)/.034)*step(.4,vObj.z); float roce=smoothstep(.05,.45,rz+.9*(texture2D(uTrama,m*7.).r-.5))*step(.01,rz); base=mix(base,base*vec3(.62,.30,.25),.75*roce); base=mix(base,vec3(.15,.010,.007),.86*k); gRug=mix(gRug,.16,k); gAlt+=k*.0005;
      base=mix(base,base*vec3(.92,.80,.74),.55*smoothstep(.52,.72,texture2D(uTrama,m*1.7+.3).r)); }` },
  // San Pedro: columna bordada delante, ramos en la falda y galón; mangas y manto con roleos propios
  pedro: { tela: `float a=abs(m.x); if(a<.095){ bordar(b_panel(vec2(m.x*.78+.0675,mod(m.y-.10,.54)),vec2(0.))); if(abs(a-.088)<.0028||abs(a-.094)<.0012) linea(); } else { vec2 q=vec2(mod(m.x+.36,.72)*1.333,(m.y-.115)*1.5); if(m.y<.62) bordar(b_ramo(q,vec2(1.,0.))); else bordar(b_campo(m*1.35,vec2(1.))); } bordar(b_orla(vec2(m.x,m.y-.012)*1.15,vec2(1.,0.)));`,
    manga: `if(m.x>.6){ if(m.y>.45) bordar(b_greca(vec2(m.x,m.y-.465),vec2(1.,0.))); else if(m.y>.2) bordar(b_campo(m*1.3,vec2(1.))); } else if(abs(m.x)<.2){ float x=abs(m.x); if(x<.068){ bordar(b_panel(vec2(m.x+.0675,m.y-1.0),vec2(0.))); if(abs(x-.065)<.002) linea(); } else bordar(b_campo(m*1.5,vec2(1.))); }`,
    manto: `if(m.x<-.7&&m.x>-1.01){ float e=m.x+1.; bordar(b_panel(vec2(e-.026,mod(m.y-.05,.54)),vec2(0.))); if(e>.17&&e<.176) linea(); if(e<.010||(e>.018&&e<.0215)) linea(); } else { bordar(b_orla(vec2(m.x,m.y-.012),vec2(1.,0.))); if(m.y>.17&&m.y<1.4){ vec2 q=vec2(mod(m.x+.45,.9),m.y-.2); if(abs(m.x)<.45) bordar(b_manto(q,vec2(0.))); } }`,
    panel: `if(m.x<.5&&m.y<.24){ if(abs(m.y-.03)<.004||abs(m.y-.045)<.002||abs(m.y-.205)<.004) linea(); bordar(b_greca(vec2(m.x,(m.y-.07)*.9),vec2(1.,0.))); }` },
  gallo: { tela: '', manga: '', manto: '', panel: '' },
  // Resucitado: manto estofado, con roleos y punteado de oro; llagas secas y pequeñas
  resucitado: { tela: '', manga: '', manto: '', panel: '', pano: `if(cl!=2){ vec4 b=b_campo(m*1.5,vec2(1.)); base=mix(base,uOro*(.75+.45*b.r),.75*smoothstep(.3,.6,b.a)); vec2 g=abs(fract(m/.011)-.5)*.011; float v2=clamp(.0012/max(w,1e-6),0.,1.); base=mix(base,uOro*.9,.42*cor(length(g)-.0016,.0004+w)*v2+.12); gMet=.32; gRug=min(gRug,.36); }`,
    piel: `{ float s=min(length((m-vec2(-.098,1.176))*mat2(.86,-.5,.5,.86)*vec2(.34,1.))-.0034,min(length(m-vec2(-.103,.125))-.0045,length(m-vec2(.165,.13))-.0045)); s=min(s,min(length(m-vec2(-.342,1.79))-.0048,length(m-vec2(.496,.962))-.0048)); float k=cor(s,.0008+w); base=mix(base,vec3(.20,.022,.014),.8*k); gRug=mix(gRug,.25,k); }` },
  amor: { tela: `vec2 q=vec2(mod(m.x+.48,.96),m.y-.125); bordar(b_ramo(q,vec2(1.,0.))); if(m.y>.5) bordar(b_campo(m*1.3,vec2(1.))); bordar(b_orla(vec2(m.x,m.y-.01),vec2(1.,0.)));`,
    manga: `if(m.x>.6){ if(m.y>.42) bordar(b_greca(vec2(m.x,m.y-.44),vec2(1.,0.))); else bordar(b_campo(m*1.4,vec2(1.))); } else bordar(b_campo(m*1.5,vec2(1.)));`,
    manto: `if(m.x<-.7&&m.x>-1.01&&vObj.z>-.55){ float e=m.x+1.; bordar(b_rama(vec2(e-.014,m.y),vec2(0.,1.))); if(e<.0125||(e>.20&&e<.2085)) linea(); } else if(m.y<1.45){ bordar(b_orla(vec2(m.x*.9,m.y-.01)*.8,vec2(1.,0.))); vec2 q=vec2(mod(m.x+.45,.9),mod(m.y-.17,.675)); bordar(b_manto(q,vec2(0.))); } else bordar(b_campo(m*2.2,vec2(1.)));`,
    panel: `if(m.x<.5&&m.y<.24){ if(abs(m.y-.03)<.004||abs(m.y-.045)<.002||abs(m.y-.205)<.004) linea(); bordar(b_greca(vec2(m.x,(m.y-.07)*.9),vec2(1.,0.))); }` },
  // Soledad: madera pintada, con filete de oro en el borde del manto
  soledad: { tela: '', manga: '', manto: '', panel: '' },
};
// Telas que son madera pintada y barnizada: el color se aclara en la arista, se oscurece en el fondo del pliegue y brilla
const TALLA = { soledad: 1, cristo: 1, gallo: 1, resucitado: 1 };
const CARA = /* glsl */ `
  float cor(float d, float w){ return 1.-smoothstep(-w,w,d); }
  vec3 carnacion(vec3 c, vec2 q, float w){ float x=abs(q.x), y=q.y; vec3 rojo=c*vec3(1.04,.66,.56), k=c;
    k=mix(k,rojo,uCarne.x*cor(length(vec2(x-.043,(y+.030)*1.15))-.010,.020)); k=mix(k,rojo,.36*cor(length(vec2(x*.8,y+.034))-.004,.012)); k=mix(k,rojo,.20*cor(length(vec2(x,y+.1))-.007,.014)); k=mix(k,rojo,.30*cor(abs(x-.074)-.005,.006));
    k=mix(k,k*vec3(.70,.55,.52),uCarne.y*cor(length(vec2((x-.031)*.6,y+.002))-.010,.010)); k=mix(k,k*vec3(.86,.62,.60),uCarne.y*.8*cor(length(vec2((x-.032)*.5,y+.013))-.004,.006));
    k=mix(k,k*vec3(.66,.60,.58),uCarne.w*smoothstep(-.020,-.055,y+.42*max(0.,.03-x))*smoothstep(-.135,-.105,y));
    // Labios: arco marcado y comisura en sombra
    float arco=.0052*(1.-smoothstep(.0,.0245,x))+.0016*smoothstep(0.,.006,x)*(1.-smoothstep(.006,.015,x)), yb=y-uOjos.w*smoothstep(.006,.026,x)+.0665+.0035*smoothstep(.012,.025,x), lab=max(yb-arco-.0022,-yb-(.0088+uCarne.z*.5)*(1.-pow(min(1.,x/.0225),2.)))+step(.0235,x); float l=cor(lab,.0009+w); k=mix(k,k*vec3(.80,.40,.37),.78*l); gRug=mix(gRug,.24,l);
    // Borde del párpado, pestañas pintadas y ceja a pincel, pelo a pelo
    float u=q.x>0.?q.x-.032:-(q.x+.032), v=y, ar=uOjos.x*(1.-u*u/.00024964)-.0008+.06*u, ab=-uOjos.y*(1.-u*u/.00024964)-.0008+.06*u, cerca=step(abs(u),.0172);
    k=mix(k,vec3(.030,.016,.010),cerca*.88*cor(abs(v-ar-.0006)-.0007,.0006+w)); k=mix(k,k*vec3(.55,.36,.33),cerca*.7*cor(abs(v-ab+.0005)-.0005,.0006+w)); float pes=step(.45,fract(u*820.+v*200.+.6*texture2D(uTrama,vec2(u*9.,.3)).r)); k=mix(k,vec3(.05,.028,.02),cerca*.55*pes*cor(abs(v-ab+.0022)-.0012,.0004+w)*step(-.004,u));
    float t=clamp((x-.0095)/.041,0.,1.), ce=.0205+uOjos.z*.0062*(1.-t)*(1.-t)+.0052*sin(t*2.7)-.0032*t, e=v-ce, an=.0036*(1.-.55*t)*smoothstep(-.02,.12,t); float pel=.35+.9*texture2D(uTrama,vec2(x*46.-v*(34.-46.*t),v*7.+x*3.)).r; k=mix(k,uPelo*.55,.9*mix(.75,pel,clamp(.0006/w,0.,1.))*cor(abs(e)-an,.0011+w)*step(.0075,x)*step(x,.0525));
    return k; }
  float gota(vec2 q, vec2 a, float l, float g){ q-=a; float y=clamp(-q.y,0.,l); return length(vec2(q.x+.0012*sin(y*160.),q.y+y))-g*(.45+.75*smoothstep(l*.55,l,y)); }`;
export function materialImagen(tipo, c, { uT, plano = 0 } = {}) {
  const Z = TRAZA[tipo], m = painted({ color: 0xffffff, strokes: 2, tone: 0.16, bump: 0.35, rough: 0.6, metal: 0, env: 1.15, side: T.DoubleSide, key: 'imagen' + tipo, defines: { IMAGEN: '' },
    uniforms: { uBor: { value: atlasBordado() }, uPiel: col(c.piel), uPelo: col(c.pelo), uTela: col(c.tela), uManto: col(c.manto), uPanel: col(c.panel ?? c.manto), uIris: col(c.iris ?? 0x3a1f10), uOro: { value: new T.Color(0.86, 0.56, 0.2) }, uCarne: { value: new T.Vector4(...c.carne) }, uOjos: { value: new T.Vector4(...c.ojos) } },
    vertexHead: 'attribute vec2 aUv; attribute vec4 aBanda; varying vec2 vM; varying float vClase; varying float vFrente;', vertexBody: 'vM=(aUv-.5)*4.; vClase=aBanda.x*255.;',
    fragmentHead: `varying vec2 vM; varying float vClase; uniform vec3 uPiel, uPelo, uTela, uManto, uPanel, uIris, uOro; uniform vec4 uCarne, uOjos; ${LEE} ${CARA}
      vec4 gB; ${TALLA[tipo] ? 'float gMad=1.;' : ''} void bordar(vec4 b){ gB=mas(gB,b); } void linea(){ gB=vec4(.8,1.,.5,1.); }`,
    fragmentColor: `{ int cl=int(floor(vClase+.5)); vec2 m=vM; vec3 d=pow(vDet.rgb,vec3(2.2)); float w=max(fwidth(m.x),fwidth(m.y))*.7; gB=vec4(0.,.5,.5,0.); gMet=0.; base=vec3(.5);
      if(cl==0||cl==9){ base=uPiel; gRug=.37; base*=1.+.16*(pin2.r-.5); base=mix(base,base*vec3(1.03,.82,.76),.5*smoothstep(.45,.75,pin.r)); if(cl==9){ base=carnacion(base,m,w); ${tipo === 'jesus' || tipo === 'cristo' ? `float s=min(min(gota(m,vec2(-.021,.052),.030,.0016),gota(m,vec2(.034,.050),.040,.0018)),min(gota(m,vec2(.008,.056),.017,.0014),gota(m,vec2(-.052,.040),.036,.0015))); float k=cor(s,.0004+w); base=mix(base,vec3(.16,.008,.006),.85*k); gRug=mix(gRug,.12,k); gAlt+=k*.0006;` : ''} ${tipo === 'dolorosa' || tipo === 'soledad' ? `float s=min(gota(m,vec2(-.030,-.012),.022,.0008),gota(m,vec2(.037,-.012),.030,.0009)); float k=cor(s,.0005+w); gRug=mix(gRug,.03,k); base*=1.+.12*k; gAlt+=k*.0010;` : ''} } ${TALLA[tipo] ? 'gRug*=.82;' : ''} ${Z.piel || ''} gPielI=1.; }
      else if(cl==1){ float v=clamp(.0006/max(w,1e-6),0.,1.), a=texture2D(uTrama,vec2(m.x*34.,m.y*1.6)).r, b=texture2D(uTrama,vec2(m.x*110.,m.y*3.)).r; base=uPelo*(.55+.95*a)*mix(1.,.62+.8*b,v); gRug=.50-.06*b; gAlt+=(.0011*a+.0006*b)*clamp(.002/max(w,1e-6),0.,1.); }
      ${TALLA[tipo] ? `else if(cl==2||cl==12||cl==3||cl==19){ base=cl==3?uManto:cl==19?uPanel:uTela; float a=texture2D(uTrama,m*2.3).r, b=texture2D(uTrama,vec2(m.x*9.,m.y*1.7)).r, v=clamp(.0012/max(w,1e-6),0.,1.); base*=.80+.42*a; base=mix(base,base*1.18+.006,.35*v*smoothstep(.55,.8,b)); gRug=(cl==19?.55:.33)+.08*b*v; gAlt+=.00022*b*v; base*=mix(1.,smoothstep(.0,.9,gMad),.35); ${Z.pano || ''} }` : ''}
      else if(cl==2||cl==12){ base=uTela; gRug=.86; gSeda=${tipo === 'sanjuan' ? '.25' : '1.'}; if(cl==2){ ${Z.tela} } else { ${Z.manga} } }
      else if(cl==3){ base=uManto; gRug=.86; gSeda=1.; ${Z.manto} }
      else if(cl==11){ base=uPanel; gRug=.84; gSeda=1.; ${Z.panel} }
      else if(cl==4||cl==14){ base=uOro*(cl==14?1.15:1.); gMet=1.; gRug=.30+.16*pin2.r; }
      else if(cl==5){ base=vec3(.80,.81,.83); gMet=1.; gRug=.24+.18*pin2.r; }
      else if(cl==6){ vec4 e=b_encaje(m,vec2(1.)); float v=clamp(.0011/max(w,1e-6),0.,1.), h=mix(.55,smoothstep(.25,.6,e.a),v); base=vec3(.86,.82,.74)*mix(.30,1.,h); gRug=.8; gAlt+=${tipo === 'amor' ? '.00025' : '.0010'}*e.r*v; gEnc=1.; }
      else if(cl==7){ float r=length(m); vec3 bl=mix(vec3(.62,.55,.48),vec3(.55,.30,.25),smoothstep(.0075,.0125,abs(m.x))*.7); vec2 g=m; float an=atan(g.y,g.x); vec3 ir=uIris*(.5+1.1*smoothstep(.0022,.0052,r))*(.75+.5*texture2D(uTrama,vec2(an*1.9,r*40.)).r); base=mix(bl,ir,cor(r-.0060,.00025+w)); base*=1.-.7*cor(abs(r-.0060)-.0003,.0004+w); base=mix(base,vec3(.004),cor(r-.0024,.00025+w)); base*=mix(.45,1.,smoothstep(.0052,.0005,m.y)); gRug=.045; }
      else if(cl==8){ base=vec3(.13,.066,.028)*(.6+.8*pin2.r); gRug=.42; }
      else if(cl==13){ base=vec3(.52,.44,.34); gRug=.2; }
      ${TALLA[tipo] ? `else if(cl==15){ float a=texture2D(uTrama,vec2(m.x*9.,m.y*1.1)).r, b=texture2D(uTrama,vec2(m.x*34.,m.y*5.)).r; base=mix(vec3(.055,.028,.014),vec3(.20,.105,.052),a)*(.6+.8*b); gRug=.62-.14*b; gAlt+=(.0016*a+.0008*b)*clamp(.003/max(w,1e-6),0.,1.); }
      else if(cl==16){ float b=texture2D(uTrama,m*40.).r; base=vec3(.52,.40,.24)*(.62+.7*b); gRug=.9; gAlt+=.0006*b; }
      else if(cl==17){ float a=texture2D(uTrama,m*1.3).r, b=texture2D(uTrama,m*9.).r; base=mix(vec3(.17,.155,.145),vec3(.42,.385,.35),a)*(.62+.72*b); gRug=.55; gAlt+=.0016*b*clamp(.004/max(w,1e-6),0.,1.); }
      else if(cl==18){ base=vec3(.10,.095,.09)*(.7+.6*pin2.r); gMet=.7; gRug=.5; }` : ''}
      if(gB.a>.02){ base*=1.-.45*smoothstep(.05,.45,gB.a); borda(base,gB,m,uOro); }
      antes=base; }` });
  return m;
}
