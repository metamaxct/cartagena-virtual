// Materiales pintados a mano: pinceladas proyectadas por los tres ejes, sombra de contacto cálida y rostros al pincel.
import * as T from '../../vendor/three.module.js';

let strokes;
// Trama repetible de pinceladas: R manchas anchas, G cerdas finas, B poros y salpicado.
export function brushTexture() {
  if (strokes) return strokes;
  const S = 512, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d', { willReadFrequently: true });
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layers = [];
  for (const [n, len, wide, turn, alpha] of [[1500, 54, 17, 0.9, 0.5], [5200, 40, 2.6, 0.35, 0.5]]) {
    g.globalAlpha = 1; g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = rnd() * S, y = rnd() * S, a = (rnd() - 0.5) * 2 * turn, l = len * (0.4 + rnd()), v = Math.floor(40 + rnd() * 175);
      g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = wide * (0.5 + rnd()); g.globalAlpha = alpha * (0.4 + rnd() * 0.6);
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        if (x + ox < -90 || x + ox > S + 90 || y + oy < -90 || y + oy > S + 90) continue;
        g.beginPath(); g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(x + ox + Math.sin(a) * l * 0.5 + 5, y + oy + Math.cos(a) * l * 0.5, x + ox + Math.sin(a) * l, y + oy + Math.cos(a) * l); g.stroke();
      }
    }
    layers.push(g.getImageData(0, 0, S, S).data);
  }
  g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * S, y = rnd() * S, r = 0.8 + rnd() ** 4 * 8, v = Math.floor(rnd() * 150);
    g.fillStyle = `rgb(${v},${v},${v})`;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * (0.4 + rnd() * 0.4), rnd() * 3, 0, 7); g.fill(); }
  }
  const pits = g.getImageData(0, 0, S, S), d = pits.data;
  for (let i = 0; i < d.length; i += 4) { d[i + 2] = d[i]; d[i] = layers[0][i]; d[i + 1] = layers[1][i]; d[i + 3] = 255; }
  strokes = new T.DataTexture(new Uint8Array(d.buffer.slice(0)), S, S);
  strokes.wrapS = strokes.wrapT = T.RepeatWrapping;
  strokes.magFilter = T.LinearFilter; strokes.minFilter = T.LinearMipmapLinearFilter; strokes.generateMipmaps = true; strokes.anisotropy = 4;
  strokes.needsUpdate = true;
  return strokes;
}
export const dropBrush = () => { strokes?.dispose(); strokes = null; };

const ATRIB = /* glsl */ `attribute vec4 iPiel, iOrla; attribute vec3 iPelo; uniform vec4 uCara; attribute vec4 aHueso;
          #ifdef ANDANTE // la cuarta casilla lleva velocidad y desfase: no caben más atributos
            attribute vec4 iTela, iManto; uniform vec4 uPaso; // zancada, braceo, alzada y soltura del cuerpo
          #else
            attribute vec3 iTela, iManto;
          #endif
          #ifdef CARGA
            uniform vec4 uCarga; // lo que se mueve el trono sobre los hombros: x, y, cabeceo y balanceo
          #endif
          uniform float uT, uAplauso; uniform vec3 uCuello, uTorso, uHombro[2], uCodo[2]; uniform vec4 uGiroA[2], uGiroB[2];
          vec3 qrot(vec4 q, vec3 v){ return v+2.*cross(q.xyz, cross(q.xyz,v)+q.w*v); }
          vec3 giro(vec3 p, vec3 c, vec3 e, float s, float k){ vec3 q=p-c; return c+mix(q, q*k+cross(e,q)*s+e*dot(e,q)*(1.-k), 1.); }`;
const VIDA = /* glsl */ `
        // Cada espectador respira, mira y aplaude a su aire.
        vec2 iVida=vec2(iPiel.w,iOrla.w); float ph=iVida.x, t=uT*(.8+.4*fract(ph*7.3))+ph*40.;
        float entusiasmo = uAplauso*step(fract(ph*13.7), .82);
        float suelto=1.;
        #ifdef ANDANTE
          suelto=uPaso.w;
        #endif
        float tronco=1.;
        #ifdef CARGA // quien lleva la vara al hombro no se balancea por su cuenta
          tronco=0.;
        #endif
        #ifdef VIVO
          tronco=.4;
        #endif
        float mira = iVida.y + .32*suelto*sin(t*.31)*sin(t*.173+ph*9.) ; float cabeceo = .07*sin(t*.47+ph*5.) - .05*entusiasmo;
        float vaiven = suelto*(.035*sin(t*.23+2.*ph) + .02*sin(t*1.15)) + .05*entusiasmo*sin(t*1.7);
        float palma = entusiasmo, choque = entusiasmo*(.17+.17*sin(uT*(8.+3.*fract(ph*3.1))+ph*30.));
        vec3 nn=objectNormal; vec3 pp=position; vec3 ej;
        #ifdef FOTO // nadie es igual a nadie: cambian la cara, la talla de cabeza y el grosor del cuerpo
          { float h1=fract(ph*91.7)-.5, h2=fract(ph*57.3)-.5, h3=fract(ph*23.9)-.5, ca=aHueso.y; vec3 q=pp-uCara.xyz; q.x*=1.+ca*(.14*h1+.12*h2*smoothstep(.02,-.09,q.y)); q.y*=1.+ca*.12*h2; q.z*=1.+ca*(.1*h3+.35*h1*smoothstep(.085,.115,q.z)*step(abs(q.y+.01),.05)); pp=mix(pp,uCara.xyz+q,ca);
            float cu=(1.-ca)*(1.-min(1.,2.*max(aHueso.z,aHueso.w))); pp.xz*=1.+cu*.16*h3; }
        #endif
        #define GIRA(c,e,a,w) { float an=(a)*(w), sa=sin(an), ca=cos(an); pp=giro(pp,c,e,sa,ca); nn=giro(nn,vec3(0.),e,sa,ca); }
        #ifdef ANDANTE
          // Paso: la zancada crece hacia el suelo y arrastra la falda.
          vec2 iPaso=vec2(iTela.w,iManto.w);
          if(iPaso.x>.01){ float k=uT*iPaso.x*4.4+iPaso.y, baja=smoothstep(uTorso.y,0.,pp.y)*(1.-aHueso.x), lado=clamp(pp.x/.09,-1.,1.), s=sin(k)*lado, alza=max(0.,cos(k)*lado);
            pp.z+=.27*uPaso.x*s*baja*baja; pp.y+=.07*uPaso.z*alza*baja*baja; pp.y+=.018*uPaso.z*abs(cos(k))*tronco; nn=normalize(nn+vec3(0.,-.35*uPaso.x*s*baja*nn.z,0.));
            GIRA(uHombro[0], vec3(1.,0.,0.), .2*uPaso.y*sin(k), min(aHueso.z*2.,1.)) GIRA(uHombro[1], vec3(1.,0.,0.), -.2*uPaso.y*sin(k), min(aHueso.w*2.,1.)) GIRA(uTorso, vec3(0.,1.,0.), .07*uPaso.x*sin(k)*tronco, aHueso.x) }
        #endif
        // Aplauso: el brazo gira en el hombro y el antebrazo en el codo hasta enfrentar las palmas.
        if(entusiasmo>.001) for(int i=0;i<2;i++){
          float v=(i==0?aHueso.z:aHueso.w)*2., a=min(v,1.), f=max(v-1.,0.); if(a<.002) continue;
          vec4 id=vec4(0.,0.,0.,1.), qa=normalize(mix(id,uGiroA[i],palma)), qb=normalize(mix(id,uGiroB[i],palma));
          float ab=i==0?choque:-choque, sa=sin(ab), ca=cos(ab); vec3 S=uHombro[i], E=uCodo[i], y=vec3(0.,1.,0.);
          vec3 alto=S+qrot(qa,pp-S), bajo=S+qrot(qa,E-S)+giro(qrot(qb,pp-E),vec3(0.),y,sa,ca);
          vec3 na=qrot(qa,nn), nb=giro(qrot(qb,nn),vec3(0.),y,sa,ca);
          pp=mix(pp,mix(alto,bajo,f),a); nn=mix(nn,mix(na,nb,f),a);
        }
        GIRA(uCuello, vec3(0.,1.,0.), mira, aHueso.y) GIRA(uCuello, vec3(1.,0.,0.), cabeceo, aHueso.y)
        #ifdef VIVO // la cabeza cede despacio, cada una a su ritmo; en un capirote se nota en la punta
          GIRA(uCuello, vec3(1.,0.,0.), .04*sin(t*.83+ph*21.), aHueso.y) GIRA(uCuello, vec3(0.,0.,1.), .05*sin(t*.61+ph*33.)+.018*sin(t*1.37+ph*11.), aHueso.y)
        #endif
        GIRA(uTorso, vec3(1.,0.,0.), vaiven*tronco, aHueso.x) GIRA(uTorso, vec3(0.,0.,1.), .03*suelto*tronco*sin(t*.19+ph*3.), aHueso.x)
        #ifdef VIVO // la brisa recorre la fila: mueve capas y faldas, nunca lo rígido
          { float tela=clamp(aTint.z+aTint.w*1.7,0.,1.7), caida=smoothstep(1.35,.05,pp.y), racha=.45+.55*sin(uT*.55-instanceMatrix[3].x*.45), f=uT*1.25+ph*17.;
            pp.xz+=tela*caida*caida*(.35+racha)*vec2(.046*sin(f+pp.y*3.4+pp.z*5.)+.03*racha,.042*sin(f*.83+pp.y*2.9+pp.x*6.)); }
        #endif
        #ifdef CARGA // el cuerpo sigue a la vara; las piernas absorben la diferencia
          { vec2 b=instanceMatrix[3].xz; vec3 q=vec3(uCarga.x-1.53*uCarga.w,uCarga.y-b.y*uCarga.z+b.x*uCarga.w,1.53*uCarga.z); float w=smoothstep(0.,.92,pp.y), r=(pp.y-.48)/.22; pp+=q*w; pp.z-=min(0.,q.y)*.9*exp(-r*r); }
        #endif
`;
const HEAD = /* glsl */ `
uniform sampler2D uTrama; uniform vec4 uPincel; uniform vec4 uPiedra;
varying vec4 vDet; varying vec3 vObj; varying vec3 vObjN;
vec3 trama(float s){
  vec3 w = pow(abs(normalize(vObjN)), vec3(4.)); w /= max(w.x+w.y+w.z, 1e-5);
  return texture2D(uTrama, vObj.zy*s).rgb*w.x + texture2D(uTrama, vObj.xz*s).rgb*w.y + texture2D(uTrama, vObj.xy*s).rgb*w.z;
}
`;
/* opciones
   strokes  repeticiones de trama por metro     tone   contraste de pincelada     bump   relieve al pincel
   pits     poros (travertino)                  veins  vetas (mármol)             figure pinta como persona */
export function painted(options = {}) {
  const foto = painted.foto; // se decide al crear el material: el sombreador se compila más tarde
  const o = { color: 0xffffff, rough: 0.82, metal: 0, strokes: 0.35, tone: 0.3, bump: 0.6, pits: 0, veins: 0, grime: 0, figure: null, instanced: false, ...options };
  const m = new T.MeshStandardMaterial({ color: o.color, roughness: o.rough, metalness: o.metal, side: o.side || T.FrontSide, envMapIntensity: o.env ?? 1 });
  if (o.sombra2) m.shadowSide = T.DoubleSide;
  m.userData.uniforms = {
    uTrama: { value: foto ? foto.trama() : brushTexture() }, uPincel: { value: new T.Vector4(o.strokes, o.tone, o.bump, 0) }, uPiedra: { value: new T.Vector4(o.pits, o.veins, o.grime, 0) },
    ...(o.figure || {}), ...(o.uniforms || {}),
  };
  const F = !!o.figure, I = o.instanced;
  m.defines = { ...(F ? { FIGURA: '' } : {}), ...(I ? { MULTITUD: '' } : {}), ...(foto ? { FOTO: '' } : {}), ...(o.defines || {}) };
  m.customProgramCacheKey = () => (foto ? 'foto' : 'pintura') + F + I + JSON.stringify(o.defines || {}) + (o.key || '') + (o.calle ? 'calle' + o.calle.n : '');
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aDet; varying vec4 vDet; varying vec3 vObj; varying vec3 vObjN;
      #ifdef FIGURA
        attribute vec4 aTint, aBanda; varying vec4 vTint, vBanda; varying vec3 vPiel, vPelo, vTela, vManto;
        #ifdef MULTITUD
  varying vec3 vOrla; varying float vAzar; ${ATRIB}
        #else
          uniform vec3 uPiel, uPelo, uTela, uManto, uOrla; varying vec3 vOrla;
        #endif
      #endif
      ${o.vertexHead || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>${foto ? '\n if(dot(objectNormal,objectNormal)<1e-6) objectNormal=vec3(0.,1.,0.);' : ''}
      #ifdef MULTITUD
${VIDA}        objectNormal=nn;
      #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vDet=aDet; vObj=position; vObjN=${foto ? 'dot(normal,normal)<1e-6?vec3(0.,1.,0.):' : ''}normal;
      #ifdef USE_INSTANCING
        #ifndef MULTITUD
          vObj=(instanceMatrix*vec4(position,1.)).xyz; vObjN=mat3(instanceMatrix)*normal;
        #endif
      #endif
      #ifdef FIGURA
        vTint=aTint; vBanda=aBanda;
        #ifdef MULTITUD
          transformed=pp; vPiel=iPiel.rgb; vPelo=iPelo; vTela=iTela.rgb; vManto=iManto.rgb; vOrla=iOrla.rgb; vAzar=iPiel.w;
        #else
          vPiel=uPiel; vPelo=uPelo; vTela=uTela; vManto=uManto; vOrla=uOrla;
        #endif
      #endif
      ${o.vertexBody || ''}`);
    if (foto) { foto.revela(s, o, HEAD); if (I) m.userData.shader = s; return; }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      ${HEAD}
      #ifdef FIGURA
        varying vec4 vTint, vBanda; varying vec3 vPiel, vPelo, vTela, vManto, vOrla; uniform vec4 uCara;
        #ifdef MULTITUD
          varying float vAzar;
        #else
          const float vAzar=.37;
        #endif
        uniform vec2 uRostro; uniform vec3 uCinto;
        float borde(float d, float w){ return 1.-smoothstep(-w, w, d); }
        vec3 rostro(vec3 c, float piel){
          vec3 q=(vObj-uCara.xyz)/uCara.w; float x=abs(q.x), y=q.y, w=max(fwidth(q.y),.0004)*.8;
          float delante=smoothstep(.035,.06,q.z)*piel*step(length(q),.19); if(delante<=0.) return c;
          vec3 k=c;
          k=mix(k, k*vec3(1.1,.72,.66), .5*borde(length(vec2(x-.041,y+.026))-.012, .014));       // mejillas
          k=mix(k, k*vec3(1.08,.76,.7), .4*borde(length(vec2(x*.8,y+.03))-.005, .009));            // nariz
          k=mix(k, k*vec3(.74,.62,.62), .5*borde(length(vec2((x-.0305)*.7,(y-.006)))-.009, .008)); // cuencas
          float ry=y-.35*x*uRostro.x*.35;
          k=mix(k, vec3(.55,.17,.14)*(.6+.6*length(c)), .75*borde(length(vec2(x/.0205,(ry+.0575)/.0098))-1., .22));
          k=mix(k, vec3(.2,.05,.05), .8*min(1.,.0011/w)*borde(max(x-.019,abs(ry+.0572)-.0011), .0009+w));
          vec2 e=vec2(x-.0305,y); float ojo=borde(length(e/vec2(.0148,.0062))-1., .12+w*60.);
          k=mix(k, vec3(.12,.06,.045), .9*min(1.,.0016/w)*borde(length((e-vec2(.0004,.0006))/vec2(.0172,.0082))-1., .1+w*60.));
          k=mix(k, vec3(.9,.86,.79), ojo);
          vec2 g=vec2(q.x-sign(q.x)*.0305,y-.0006);
          k=mix(k, vec3(.21,.11,.05), ojo*borde(length(g)-.0058, .0006+w));
          k=mix(k, vec3(.025), ojo*borde(length(g)-.0027, .0005+w));
          k=mix(k, vec3(1.), ojo*borde(length(g-vec2(.0019,.0022))-.0011, .0004+w));
          float ceja=abs(y-(.0205+.0045*sin(clamp((x-.012)/.036,0.,1.)*2.6))); 
          k=mix(k, vPelo*.55, .85*borde(max(ceja-.0026,abs(x-.0295)-.0175), .0012+w));
          k=mix(k, vec3(.62,.1,.1), uRostro.y*.55*borde(length(vec2(x/.019,(ry+.0575)/.009))-1., .22));
          return mix(c,k,delante*(1.-smoothstep(.0035,.009,w)));
        }
      #endif
      ${o.fragmentHead || ''}`)
      .replace('#include <color_fragment>', `
      vec3 pin=trama(uPincel.x), pin2=trama(uPincel.x*3.7);
      vec3 base=diffuseColor.rgb*pow(vDet.rgb,vec3(2.2));
      #ifdef FIGURA
        float resto=max(0.,1.-dot(vTint,vec4(1.)));
        base=diffuseColor.rgb*pow(vDet.rgb,vec3(2.2))*(vPiel*vTint.x+vPelo*vTint.y+vTela*vTint.z+vManto*vTint.w+vec3(resto));
        float banda=vBanda.x*4., paso=max(fwidth(banda),.05), tela=smoothstep(.5,.9,vTint.z+vTint.w);
        // Cenefa bordada: dos filetes y un motivo entre ellos.
        float hilo=.5+.5*sin((vObj.x+vObj.z*.7+vObj.y)*210.); vec3 orla=vOrla*mix(.62,1.12,smoothstep(.35,.65,mix(hilo,1.,smoothstep(.45,.6,banda))));
        base=mix(base, orla*pow(vDet.rgb,vec3(2.2)), tela*(1.-smoothstep(1.-paso,1.+paso,banda)));
        float cinto=vBanda.y*4.; base=mix(base, uCinto, smoothstep(.5,.9,vTint.z)*(1.-smoothstep(.9,1.1,cinto)));
        base=rostro(base, smoothstep(.5,.9,vTint.x));
      #endif
      ${o.fragmentColor || ''}
      float man=(pin.r-.5)*.75+(pin2.r-.5)*.35+(pin.g-.5)*.35+(pin2.g-.5)*.25;
      if(uPiedra.x>0.){ float po=(1.-smoothstep(.35,.8,trama(uPincel.x*.8).b))*uPiedra.x; base*=mix(vec3(1.),vec3(.5,.36,.33),po); man+=(trama(uPincel.x*.31).r-.5)*.9; }
      if(uPiedra.y>0.){ vec3 a=trama(uPincel.x*.27); float ve=abs(sin((vObj.x*.7+vObj.y+vObj.z*.6)*1.9+a.r*9.+pin.r*2.)); base*=mix(vec3(1.),vec3(.7,.72,.78),uPiedra.y*(1.-smoothstep(.0,.2,ve))); }
      if(uPiedra.z>0.){ // Pátina: manchas grandes y chorreras de lluvia
        vec3 w=abs(normalize(vObjN)); float cae=texture2D(uTrama,vec2(vObj.x+vObj.z,vObj.y*.13)*.16).r, ma=trama(.075).r; float su=smoothstep(.56,.36,cae)*(1.-w.y)*.7+smoothstep(.54,.34,ma)*.75;
        base*=mix(vec3(1.),vec3(.66,.55,.44),clamp(su,0.,1.)*uPiedra.z); }
      // La pincelada varía el valor y también el matiz: cálido en lo claro, fresco en lo hondo.
      base*=exp(man*uPincel.y*1.7);
      base=mix(base, base*vec3(1.09,.99,.86), clamp(man*uPincel.y*3.,0.,1.));
      base=mix(base, base*vec3(.9,.96,1.12), clamp(-man*uPincel.y*3.,0.,1.));
      float hondo=${o.hondo ? `mix(${(1 - o.hondo).toFixed(2)},1.,vDet.a)` : 'vDet.a'}; base*=mix(vec3(.42,.27,.25), vec3(1.), smoothstep(0.,.95,hondo));
      diffuseColor.rgb=base;`)
      .replace('#include <normal_fragment_maps>', `
      { // Relieve de cerda: gradiente de la trama en pantalla.
        float h=(pin2.r*.5+pin.r+pin2.g*.35)*.02*uPincel.z/uPincel.x*.1 - uPiedra.x*(1.-smoothstep(.35,.8,trama(uPincel.x*.8).b))*.006;
        vec3 sx=dFdx(vViewPosition), sy=dFdy(vViewPosition); vec3 r1=cross(sy,normal), r2=cross(normal,sx);
        float det=dot(sx,r1); vec3 gr=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
        normal=normalize(abs(det)*normal+gr);
      }`);
    if (I) {
      // La sombra usa la misma vida que el cuerpo.
      m.userData.shader = s;
    }
  };
  // La sombra de cada persona sigue su postura
  if (foto && I) { const d = (m.userData.sombra = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })); d.defines = { ...m.defines }; d.customProgramCacheKey = () => 'sombraViva' + JSON.stringify(m.defines); d.onBeforeCompile = (s) => { Object.assign(s.uniforms, m.userData.uniforms); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifdef VIVO\nattribute vec4 aTint;\n#endif\n' + ATRIB).replace('#include <begin_vertex>', 'vec3 objectNormal=normal;\n' + VIDA + '\nvec3 transformed=pp;'); }; m.addEventListener('dispose', () => d.dispose()); }
  return m;
}
