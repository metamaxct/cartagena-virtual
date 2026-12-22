// Materiales del Palacio: mármol claro, granito, zinc en escamas, teja, latón, cristales encendidos, alfombra y vidriera.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';

export function materiales(uT) {
  const K = 1.634, c = (hex) => new T.Color(hex).multiplyScalar(K);
  const uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;', fragmentHead: 'varying vec2 vPl; float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }' };
  // Sillares: hiladas de alto h y piezas de largo w; hondo 0–1 marca la junta (alto = almohadillado).
  const sillares = (w, h, hondo, ancho, trabada = 0.5) => ({ ...uvs, key: 'ps' + [w, h, hondo, ancho, trabada].join('_'), fragmentColor: `
    { float fila=floor(vPl.y/${h.toFixed(3)}+.001), cx=vPl.x/${w.toFixed(2)}+mod(fila,2.)*${trabada.toFixed(2)}; vec2 id=vec2(floor(cx),fila), f=vec2(fract(cx),fract(vPl.y/${h.toFixed(3)}+.001));
      float g=max(fwidth(vPl.x)+fwidth(vPl.y),.003), ex=min(f.x,1.-f.x)*${w.toFixed(2)}, ey=min(f.y,1.-f.y)*${h.toFixed(3)}, cerca=clamp(.07/g,0.,1.);
      base*=mix(vec3(1.),mix(vec3(.88,.87,.88),vec3(1.1,1.07,1.02),azar(id)),.85*cerca+.1);
      float j=max(1.-smoothstep(${(ancho * 0.45).toFixed(3)},${ancho.toFixed(3)}+g*.6,ey),(1.-smoothstep(.003,.009+g*.6,ex))*.7); base*=mix(vec3(1.),vec3(.4,.36,.4),j*${hondo.toFixed(2)}*mix(.35,1.,cerca));
      base*=1.+.12*smoothstep(${(ancho * 1.2).toFixed(3)},${(ancho * 2.4).toFixed(3)},(1.-f.y)*${h.toFixed(3)})*0.; }` });
  // Zinc en escamas de pez: la uv va en metros sobre la superficie (u en horizontal, v subiendo por la curva).
  const escamas = painted({ sombra2: true, color: c(0x7f8a9c), strokes: 0.9, tone: 0.45, bump: 0.8, rough: 0.36, metal: 0.55, env: 1.8, grime: 0.35, ...uvs, key: 'escamas', fragmentColor: `
    { vec2 p=vPl/vec2(.34,.27); float g=max(fwidth(p.x)+fwidth(p.y),.01), mejor=0., h=0.; vec2 id=vec2(0.);
      for(int k=1;k>=0;k--){ float fila=floor(p.y)+float(k); vec2 q=vec2(p.x+mod(fila,2.)*.5,p.y-fila); float cx=floor(q.x), x=q.x-cx-.5; float punta=-.62+1.45*x*x*1.7; if(q.y>punta){ id=vec2(cx,fila); mejor=q.y-punta; h=1.; } }
      float cerca=clamp(.55/g,0.,1.); base*=mix(vec3(1.),mix(vec3(.72,.76,.86),vec3(1.28,1.24,1.18),azar(id)),cerca); base*=mix(1.,mix(1.35,.8,smoothstep(0.,.9,mejor)),cerca); base*=mix(vec3(1.),vec3(.3,.31,.38),(1.-smoothstep(.02,.1+g*.6,mejor))*cerca); }` });
  // Teja curva: canales a lo largo de la v (pendiente), en metros.
  const tejaP = painted({ sombra2: true, color: c(0xb4492f), strokes: 0.9, tone: 0.65, bump: 1, grime: 0.5, ...uvs, key: 'tejaP', fragmentColor: `
    { float cx=vPl.x/.24, fy=vPl.y/.36; vec2 id=vec2(floor(cx),floor(fy)); float g=max(fwidth(cx)+fwidth(fy),.01), cerca=clamp(.6/g,0.,1.), x=abs(fract(cx)-.5)*2.; base*=mix(vec3(1.),mix(vec3(.75,.68,.66),vec3(1.22,1.14,1.02),azar(id)),cerca); base*=mix(1.,mix(1.22,.42,smoothstep(.2,1.,x)),cerca); base*=mix(1.,.62,(1.-smoothstep(0.,.14+g*.4,fract(fy)))*cerca); }` });
  // Lo que da luz propia: cristales encendidos, globos y vidriera. Lleva la pincelada del resto.
  const luz = (hex, k, op = {}) => { const m = painted({ color: c(0x3a2a1c), strokes: 1, tone: 0.4, rough: 0.12, env: 1.6, ...op }), antes = m.onBeforeCompile; m.emissive = new T.Color(hex); m.emissiveIntensity = k; const { brillo = '1.', key = 'luz' } = op, fk = m.customProgramCacheKey();
    m.customProgramCacheKey = () => fk + 'luz' + key + brillo; m.onBeforeCompile = (s) => { antes(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `{ vec3 e=vec3(1.); ${op.emite || ''} totalEmissiveRadiance*=e*(.72+.56*pin.r)*vDet.rgb*(${brillo}); }`); }; m.userData.noShadow = !!op.sinSombra; return m; };
  const roca = (hex, op) => painted({ color: c(hex), strokes: 0.7, tone: 0.42, bump: 0.6, ...op });
  const m = {
    // Fachada
    marmolS: roca(0xe6dcc8, { strokes: 0.55, veins: 0.5, grime: 0.4, rough: 0.5, ...sillares(1.25, 0.46, 0.55, 0.014) }), // paños de mármol a sillares
    marmolB: roca(0xeae0cd, { veins: 0.35, grime: 0.4, rough: 0.46 }), // mármol labrado: molduras, marcos, balaustres
    granito: roca(0xa7a9ac, { strokes: 0.8, tone: 0.5, grime: 0.5, rough: 0.75, ...sillares(1.3, 0.5, 0.85, 0.03) }), granitoL: roca(0xadaeb0, { strokes: 0.9, tone: 0.5, grime: 0.45, rough: 0.72 }),
    rosada: roca(0xc7a496, { strokes: 0.7, tone: 0.5, veins: 0.4, grime: 0.5, rough: 0.6, ...sillares(1.6, 0.42, 0.5, 0.012) }),
    zinc: escamas, zincL: roca(0x79849a, { strokes: 1, rough: 0.38, metal: 0.55, env: 1.8, grime: 0.4, sombra2: true }), tejaP,
    oscuroP: roca(0x1a1c26, { strokes: 0.8, tone: 0.3, env: 0.2 }),
    hierro: roca(0x262932, { strokes: 1.6, tone: 0.5, rough: 0.42, metal: 0.5, env: 1.6 }), laton: roca(0xb98a3c, { strokes: 1.5, tone: 0.5, rough: 0.28, metal: 0.7, env: 2, grime: 0.35 }), oro: roca(0xd9a441, { strokes: 1.4, tone: 0.45, rough: 0.3, metal: 0.65, env: 1.9 }), plata: roca(0xc3c8d2, { strokes: 1.8, tone: 0.5, rough: 0.2, metal: 0.8, env: 2.2 }),
    caoba: roca(0x7a3320, { strokes: 1.3, tone: 0.55, bump: 0.8, rough: 0.32, env: 1.4, sombra2: true }), nogal: roca(0x54301f, { strokes: 1.4, tone: 0.6, bump: 1, rough: 0.42, env: 1.2, sombra2: true }), pintado: roca(0xf0eadc, { strokes: 1, tone: 0.3, rough: 0.5 }), verdeagua: roca(0x9dbdb8, { strokes: 1.2, tone: 0.4, rough: 0.4, env: 1.2 }),
    cristal: luz(0xff9a3c, 1.15, { emite: 'float al=fract(vObj.y*.31); e=mix(vec3(1.),vec3(1.1,.82,.55),al*.5);', key: 'cristal', sinSombra: true }), cristalOscuro: roca(0x2b3a55, { strokes: 1, rough: 0.08, env: 2.6, tone: 0.4 }), globo: luz(0xffdc9a, 4.2, { key: 'globo', sinSombra: true, color: c(0xfff0d0) }), esfera: luz(0xfff1cf, 1.7, { key: 'esfera', color: c(0xf6efdc) }),
    // Interior
    estucoI: roca(0xe9e0d0, { strokes: 0.5, tone: 0.32, veins: 0.15, rough: 0.6, sombra2: true }), marmolI: roca(0xeee6d8, { strokes: 0.6, tone: 0.32, veins: 0.7, rough: 0.2, env: 1.5 }), marmolN: roca(0x46505f, { strokes: 0.8, tone: 0.5, veins: 0.6, rough: 0.18, env: 1.6 }), marmolO: roca(0xd6bf9c, { strokes: 0.7, tone: 0.45, veins: 0.8, rough: 0.3, env: 1.3 }),
    // Alfombra carmesí: u a lo ancho, de 0 a 1; v en metros. Cadena dorada junto a los bordes.
    alfombra: painted({ color: c(0x8e1220), strokes: 2.2, tone: 0.55, bump: 1.4, rough: 0.95, env: 0.5, ...uvs, key: 'alfombra', fragmentColor: `
      { float x=min(vPl.x,1.-vPl.x), g=max(fwidth(vPl.x)*1.2,.004), y=abs(fract(vPl.y/.22)-.5)*2., gy=fwidth(vPl.y)/.22; float d=abs(length(vec2((x-.15)/.032,y*1.05))-.8), cad=(1.-smoothstep(.16,.3+g*14.+gy,d))*step(abs(x-.15),.045); float hilo=1.-smoothstep(.004,.006+g,abs(x-.035)); base=mix(base,vec3(.95,.58,.16)*1.3,max(cad,hilo)*.92); base*=mix(.75,1.1,smoothstep(0.,.03,x)); }` }),
    terciopelo: roca(0x7f1626, { strokes: 1.6, tone: 0.7, rough: 0.9, env: 0.6, sombra2: true }), tela: roca(0xffffff, { strokes: 1.6, tone: 0.45, rough: 0.9, sombra2: true }), cuero: roca(0x6b3a22, { strokes: 2, tone: 0.5, rough: 0.45 }), papel: roca(0xeadcb8, { strokes: 2, tone: 0.25, rough: 0.85 }), pan: roca(0xffffff, { strokes: 1.2, tone: 0.4, rough: 0.7 }), // pan: color libre por vértice
    vidriera: luz(0x9fc0ff, 1.25, { ...uvs, key: 'vidriera', sinSombra: true, side: T.DoubleSide, emite: `vec2 q=vPl, r=abs(q-.5)*2.; float g=max(fwidth(q.x)+fwidth(q.y),.002); vec3 v=mix(vec3(.62,.78,1.),vec3(.95,.95,.85),azar(floor(q*vec2(16.,12.))));
        float marco=max(r.x,r.y); if(marco>.86) v=mix(vec3(1.5,.75,.2),vec3(1.2,.2,.14),step(.5,fract((q.x+q.y)*18.))); if(marco>.965) v=vec3(.35,.5,1.);
        vec2 k=(q-.5)*vec2(1.35,1.); float esc=max(abs(k.x)-.12,abs(k.y+.01)-.15); if(k.y<-.05) esc=length(vec2(k.x,(k.y+.05)*.9))-.12; if(esc<0.){ v=vec3(1.4,.22,.16); vec2 t=k; float torre=max(abs(t.x)-.035,abs(t.y)-.06); if(torre<0.||(abs(t.x)<.06&&t.y<-.02&&t.y>-.06)) v=vec3(1.7,1.15,.3); if(t.y<-.1) v=vec3(.3,.6,1.5); } else if(esc<.018) v=vec3(1.6,1.05,.3);
        vec2 l=abs(fract(q*vec2(16.,12.))-.5); float plomo=max(l.x,l.y); v*=1.-.85*smoothstep(.45-g*6.,.5,plomo)*step(.018,esc); e=v;` }),
    // Plaza
    losaP: roca(0xb9ab98, { strokes: 0.5, tone: 0.45, grime: 0.55, rough: 0.34, env: 1.7, ...sillares(0.9, 0.45, 0.6, 0.012) }), adoquin: roca(0x5d6068, { strokes: 1, tone: 0.6, bump: 1, grime: 0.4, rough: 0.4, env: 1.5, ...sillares(0.22, 0.13, 0.9, 0.02) }), peana: roca(0x5a3426, { strokes: 0.9, tone: 0.55, rough: 0.42, env: 1.2 }), tierra: roca(0x8a7360, { strokes: 0.28, tone: 1, bump: 2, grime: 0.6 }), hojaP: roca(0x55703a, { strokes: 1.2, tone: 0.8, side: T.DoubleSide }), tronco: roca(0x8a6a48, { strokes: 1.2, tone: 0.8, bump: 1.6 }),
    agua: painted({ color: c(0x1f4468), strokes: 0.8, tone: 0.4, rough: 0.07, env: 2.4, uniforms: { uT }, key: 'aguaP', vertexHead: 'uniform float uT;', fragmentHead: 'uniform float uT;', fragmentColor: '{ vec2 p=vObj.xz; float a=sin(p.x*1.7+uT*.9+2.*sin(p.y*.8+uT*.4)), b=sin(p.y*2.1-uT*.7+2.*sin(p.x*.9-uT*.3)); float r=pow(1.-abs(a*.5+b*.5),5.); base*=1.+.5*r; base+=vec3(.16,.08,.05)*r*r; }' }),
    // Tallas
    tallaMarmol: roca(0xe9dfcb, { strokes: 1.2, tone: 0.36, veins: 0.2, grime: 0.4, rough: 0.5, hondo: 0.6, key: 'tMar' }), tallaLibre: roca(0xffffff, { strokes: 1.6, tone: 0.42, rough: 0.7 }),
  };
  m.agua.userData.noShadow = true;
  return m;
}
