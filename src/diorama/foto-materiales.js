// Materiales del modo fotográfico: mismo dibujo de ladrillo, piedra o bordado que en los demás dioramas, pero sin pincelada.
// Cada punto lleva su brillo (piel, pelo, ojo, paño, raso, metal), grano fino de cerca y relieve sacado del propio dibujo.
import { ShaderChunk } from '../../vendor/three.module.js';
import { ruidoFoto } from './foto.js';

// Los puntos de luz se recorren en un bucle de verdad: desplegados, compilar cada material tardaba diez veces más.
const LUCES = ShaderChunk.lights_fragment_begin.replace(/#pragma unroll_loop_start(\s*for \( int i = 0; i < NUM_POINT_LIGHTS; i \+\+ \) \{)([\s\S]*?)#pragma unroll_loop_end/, (_, cab, cuerpo) => cab + cuerpo.replace(/#if defined\( USE_SHADOWMAP \)[\s\S]*?#endif/, ''));

const GENTE = /* glsl */ `
  varying vec4 vTint, vBanda; varying vec3 vPiel, vPelo, vTela, vManto, vOrla; uniform vec4 uCara; uniform vec2 uRostro; uniform vec3 uCinto;
  #ifdef MULTITUD
    varying float vAzar;
  #else
    const float vAzar=.37;
  #endif
  float gOjo=0., gLabio=0.;
  float borde(float d, float w){ return 1.-smoothstep(-w, w, d); }
  vec3 rostro(vec3 c, float piel){
    vec3 q=(vObj-uCara.xyz)/uCara.w; float x=abs(q.x), y=q.y, w=max(fwidth(q.y),.0003)*.8, h1=fract(vAzar*41.3), h2=fract(vAzar*77.7), h3=fract(vAzar*13.1);
    float delante=smoothstep(.02,.055,q.z)*piel*step(length(q),.19); if(delante<=0.) return c;
    vec3 k=c, rojo=k*vec3(1.05,.70,.62);
    // Sangre bajo la piel: mejillas, nariz, párpados y barbilla; luego ojeras y sombra de barba
    k=mix(k, rojo, .42*borde(length(vec2(x-.042,(y+.028)*1.1))-.010, .018)); k=mix(k, rojo, .38*borde(length(vec2(x*.8,y+.03))-.004, .011)); k=mix(k, rojo, .2*borde(length(vec2(x,y+.092))-.008,.014));
    k=mix(k, k*vec3(.70,.56,.55), .5*borde(length(vec2((x-.0305)*.62,(y-.002)))-.0085, .009)); k=mix(k, k*vec3(.80,.68,.70), .35*borde(length(vec2((x-.029)*.55,y+.0125))-.0045,.005));
    float barba=(1.-uRostro.y)*step(.35,h1)*(.18+.4*h2); k=mix(k, k*vec3(.60,.60,.64), barba*smoothstep(-.018,-.045,y+.35*max(0.,.03-x))*smoothstep(-.135,-.10,y));
    float ry=y-.35*x*uRostro.x*.35, bl=length(vec2(x/.0215,(ry+.0575)/(.0088+.0015*h3)))-1.; gLabio=borde(bl,.3)*delante; vec3 tl=mix(k*vec3(.86,.52,.50), vec3(.36,.05,.06), uRostro.y*step(.55,h2)*.75); k=mix(k, tl, .8*gLabio);
    k=mix(k, k*vec3(.30,.18,.17), .85*min(1.,.0013/w)*borde(max(x-.0195,abs(ry+.0572)-.0007), .0010+w));
    k=mix(k, k*vec3(.35,.25,.24), .7*borde(length(vec2((x-.0068)*1.,(y+.0372)*1.6))-.0021,.0014+w));                      // ventanas de la nariz
    vec2 e=vec2(x-.0305,y); float ov=length(e/vec2(.0146,.0060))-1., ojo=borde(ov, .10+w*60.);
    float pest=borde(abs(ov-.10)-.10,.10+w*50.)*smoothstep(-.0015,.003,y); k=mix(k, vec3(.022,.015,.013), .88*min(1.,.0020/w)*pest); k=mix(k, k*.62, .5*borde(abs(length(e/vec2(.0175,.0098))-1.)-.03,.12+w*50.)*step(0.,y)); // pestañas y pliegue del párpado
    vec3 blanco=vec3(.60,.55,.51)*(1.-.45*smoothstep(-.001,.0055,y))*(1.-.35*smoothstep(.6,1.,ov+1.)); k=mix(k, blanco, ojo);
    vec2 g=vec2(q.x-sign(q.x)*.0305,y-.0004); float r=length(g); vec3 iris=h3<.72?mix(vec3(.075,.035,.016),vec3(.15,.075,.03),smoothstep(.002,.005,r)):mix(vec3(.10,.13,.10),vec3(.20,.24,.22),smoothstep(.002,.005,r)); iris*=.65+.6*fract(sin(floor(atan(g.y,g.x)*9.)*12.9)*437.5); iris*=1.-.75*smoothstep(.0046,.0060,r);
    k=mix(k, iris, ojo*borde(r-.0059, .0004+w)); k=mix(k, vec3(.004), ojo*borde(r-.0025, .0004+w)); gOjo=ojo*delante;
    float pelillo=.55+.6*fract(sin(dot(floor(vec2(q.x*1700.+y*900.,y*260.)),vec2(12.9,78.2)))*437.5), ceja=abs(y-(.0212+.0045*sin(clamp((x-.012)/.036,0.,1.)*2.6)+.002*(h2-.5))); k=mix(k, vPelo*.5, mix(.62,1.,1.-uRostro.y)*.9*pelillo*borde(max(ceja-.0032*(1.1-.5*smoothstep(.02,.048,x)),abs(x-.0295)-.0175), .0018+w));
    return mix(c,k,delante*(1.-smoothstep(.005,.012,w)));
  }
`;
export const modo = {
  trama: ruidoFoto,
  revela(s, o, HEAD) {
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      ${HEAD}
      float gRug=-1., gAlt=0., gSeda=0., gPiel=0., gGrano=0., gMet=-1., gPielI=0., gEnc=0.; vec3 gEmi=vec3(0.);
      ${o.calle ? `uniform float uFunde; uniform vec3 uFar[${o.calle.n}];` : ''}
      ${this.focos ? `uniform vec4 uFocoP[${this.focos.n}]; uniform vec3 uFocoC[${this.focos.n}];` : ''}
      #ifdef FIGURA
        ${GENTE}
      #endif
      ${o.fragmentHead || ''}`)
      .replace('#include <color_fragment>', `
      ${o.calle ? 'if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=uFunde) discard;' : ''}
      vec3 pin=trama(uPincel.x), pin2=trama(uPincel.x*3.7), pin3=trama(uPincel.x*14.3);
      vec3 base=diffuseColor.rgb*pow(vDet.rgb,vec3(2.2));
      #ifdef FIGURA
        float resto=max(0.,1.-dot(vTint,vec4(1.))), hz=fract(vAzar*29.7);
        vec3 suelta=vec3(resto);
        #ifdef PUEBLO // pantalón y falda van sin tinte: cada cual, el suyo
          { float baja=smoothstep(.86,.80,vObj.y)*smoothstep(.10,.14,vObj.y); vec3 pt=hz<.38?vec3(.75,.85,1.05):hz<.7?vec3(.42,.40,.40):hz<.85?vec3(1.5,1.25,.95):vec3(.30,.33,.42); suelta*=mix(vec3(1.),pt,baja*(1.-step(.5,vTint.x))); }
        #endif
        base=diffuseColor.rgb*pow(vDet.rgb,vec3(2.2))*(vPiel*vTint.x+vPelo*vTint.y+vTela*vTint.z+vManto*vTint.w+suelta);
        float tela=smoothstep(.5,.9,vTint.z+vTint.w), banda=vBanda.x*4., paso=max(fwidth(banda),.05); gPiel=smoothstep(.5,.9,vTint.x); float gPelo=smoothstep(.5,.9,vTint.y);
        base=mix(base, vOrla*pow(vDet.rgb,vec3(2.2)), tela*(1.-smoothstep(1.-paso,1.+paso,banda))); float cinto=vBanda.y*4.; base=mix(base, uCinto, smoothstep(.5,.9,vTint.z)*(1.-smoothstep(.9,1.1,cinto)));
        base=rostro(base, gPiel);
        #ifdef PUEBLO // géneros: liso, acolchado con brillo, raya fina, cuadro y punto grueso
          { float cerca=clamp(.0035/max(fwidth(vObj.y),1e-5),0.,1.), g=vTint.w>.5?hz:fract(hz*7.1); vec3 p=vObj; if(tela>.5){ if(g>.80&&g<.90){ float a=smoothstep(.75,.85,fract(p.y*9.)),b=smoothstep(.75,.85,fract((p.x+p.z)*9.)); base*=1.-.35*(a+b)*.5; base+=vec3(.06,.01,.01)*a*b; } else if(g>.90) base*=1.-.25*smoothstep(.45,.55,fract(p.y*16.))*clamp(.02/max(fwidth(p.y),1e-5),0.,1.); base*=1.-.10*cerca*smoothstep(.2,.8,.5+.5*sin(p.y*1900.)*sin((p.x+p.z)*1900.)); } gRug=mix(.92,g<.14?.48:g<.3?.66:.88,tela); }
        #endif
        if(gPelo>.01){ // mechones: caen desde la coronilla, con raya de sombra entre unos y otros
          vec3 h=vObj-uCara.xyz-vec3(.012*(fract(vAzar*17.)-.5),.10,-.045); float an=atan(h.x,h.z)*(.5+3.*length(h.xz)), al=length(h), px=max(fwidth(al),fwidth(vObj.y)); vec2 q=vec2(an*7.+.5*sin(al*38.+vAzar*20.),al*3.2);
          float me=texture2D(uTrama,q*vec2(.55,.16)).r, fi=texture2D(uTrama,q*vec2(2.3,.22)+.37).r, hi=texture2D(uTrama,q*vec2(7.,.3)+.71).g; float c1=clamp(.012/px,0.,1.), c2=clamp(.0025/px,0.,1.);
          base*=mix(1.,.40*(.55+.75*smoothstep(.25,.75,me)*c1+.225*(1.-c1))*mix(1.,.62+.76*fi,c1)*mix(1.,.7+.6*hi,c2),gPelo); gAlt+=gPelo*(.0045*me*c1+.0016*fi*c1); } // mechones
        if(gRug<0.) gRug=uSuave;
        gRug=mix(gRug,.46-.10*pin2.r,gPiel); gRug=mix(gRug,.60+.18*pin2.g,gPelo); gRug=mix(gRug,.30,gLabio); gRug=mix(gRug,.05,gOjo); gSeda=tela*uSeda; gGrano=gPiel;
      #endif
      vec3 antes=base;
      ${o.fragmentColor || ''}
      #ifdef FIGURA
        gOro=tela*smoothstep(.08,.35,length(base-antes));
        #ifdef METALES // corazas, cascos e insignias
          gOro=max(gOro,step(.5,max(0.,1.-dot(vTint,vec4(1.))))*(1.-step(.5,vBanda.x)));
        #endif
        #ifdef RASO // el manto es raso, con brillo de hilo tendido; el oro y la plata de varas y barras, metal
          { float ra=step(.5,vTint.w), cr=step(.5,max(0.,1.-dot(vTint,vec4(1.)))); gRug=mix(gRug,.37+.10*pin2.r,ra); gSeda*=1.-.8*ra; gOro=max(gOro,cr*max(smoothstep(.45,.6,(base.r-base.b)/max(base.r,.01))*smoothstep(.38,.5,base.r),step(base.r+.02,base.b)*step(.4,base.g))); }
          #if RASO > 1 // túnica y manto de raso liso: sin pelusa ni grano, con el brillo tendido a lo largo de la caída
            { float rs=smoothstep(.5,.9,vTint.z+vTint.w); float fil=texture2D(uTrama,vec2((vObj.x+vObj.z)*26.,vObj.y*1.3)).r; gRug=mix(gRug,mix(.34,.47,smoothstep(.5,.9,vTint.z))+.07*fil,rs); { vec3 w=vObj; float ar=sin(w.x*27.+w.z*19.+2.6*sin(w.y*6.+w.x*5.))*sin(w.y*17.+3.*sin(w.x*9.-w.z*11.)); gAlt+=rs*.0018*(ar+.5*sin(w.y*41.+4.*ar+w.x*30.)*ar); } gSeda*=1.-.92*rs; gGrano=max(gGrano,rs*1.12); base*=mix(1.,.94+.12*fil,rs); }
          #endif
        #endif
      #else
        gAlt+=clamp(dot(base,vec3(.3,.59,.11))/max(dot(antes,vec3(.3,.59,.11)),.02),0.,1.6)*.0035;
      #endif
      float man=(pin.r-.5)*.55+(pin2.r-.5)*.45+(pin3.r-.5)*.3+(pin2.g-.5)*.12;
      if(uPiedra.x>0.){ float po=(1.-smoothstep(.35,.8,trama(uPincel.x*.8).b))*uPiedra.x; base*=1.-.55*po; gAlt-=.004*po; }
      if(uPiedra.y>0.){ vec3 a=trama(uPincel.x*.27); float ve=abs(sin((vObj.x*.7+vObj.y+vObj.z*.6)*1.9+a.r*9.+pin.r*2.)); base*=1.-uPiedra.y*.28*(1.-smoothstep(.0,.14,ve)); }
      if(uPiedra.z>0.){ vec3 w=abs(normalize(vObjN)); float cae=texture2D(uTrama,vec2(vObj.x+vObj.z,vObj.y*.13)*.16).r, ma=trama(.075).r; float su=smoothstep(.56,.30,cae)*(1.-w.y)*.7+smoothstep(.50,.26,ma)*.6; base*=mix(vec3(1.),vec3(.60,.55,.49),clamp(su,0.,1.)*uPiedra.z); }
      #ifdef FIGURA
        base*=exp(man*uPincel.y*mix(.75,.30,gPiel)); base=mix(base,base*vec3(1.05,.93,.90),gPiel*clamp((pin2.r-.5)*1.4,0.,1.));
      #else
        base*=exp(man*uPincel.y*.95);
      #endif
      { float hondo=${o.hondo ? `mix(${(1 - o.hondo).toFixed(2)},1.,vDet.a)` : 'vDet.a'}; float s=smoothstep(0.,.95,hondo); base*=mix(mix(vec3(.34),vec3(.34)+base*.25,.6), vec3(1.), s); }
      gAlt+=uPincel.z*.0016/uPincel.x*((pin.r-.5)*.9+(pin2.r-.5)*.55+(pin3.r-.5)*.24+(pin3.g-.5)*.05)*mix(1.,.16,gGrano);
      diffuseColor.rgb=base;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=gEmi;')
      .replace('#include <lights_fragment_begin>', LUCES)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = gRug>=0.?gRug:clamp(roughness*(.82+.36*pin2.r),.03,1.);
      #ifdef FIGURA
        roughnessFactor=mix(roughnessFactor,.30,gOro);
      #endif`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor = metalness;
      #ifdef FIGURA
        metalnessFactor=max(metalnessFactor,gOro*.85);
        #if defined(RASO) && RASO > 2 // raso de seda gris: brillo tendido, a medio camino del metal
          metalnessFactor=max(metalnessFactor,.42*smoothstep(.5,.9,vTint.w)+.08*smoothstep(.5,.9,vTint.z)); roughnessFactor-=.02*smoothstep(.5,.9,vTint.w);
        #endif
      #else
        if(gMet>=0.) metalnessFactor=gMet;
      #endif`)
      .replace('#include <normal_fragment_maps>', `
      { vec3 sx=dFdx(vViewPosition), sy=dFdy(vViewPosition); vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); vec2 dh=vec2(dFdx(gAlt),dFdy(gAlt))${this.escala ? `*${this.escala.toFixed(5)}` : ''}; vec3 gr=sign(det)*(dh.x*r1+dh.y*r2); vec3 nn2=abs(det)*normal+gr; float l2=dot(nn2,nn2); if(l2>0.&&l2<1e30) normal=nn2*inversesqrt(l2); }${o.deFrente ? ' { vec3 v=normalize(vViewPosition); float k=dot(normal,v); if(k<.16) normal=normalize(normal+v*(.16-k)); }' : ''}`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
      ${o.calle ? `{ vec3 N=normalize(vObjN), E=vec3(0.); for(int i=0;i<${o.calle.n};i++){ vec3 l=uFar[i]-vObj; float d2=dot(l,l); E+=max(dot(N,l),0.)/(sqrt(d2)*(d2+.6)); } reflectedLight.directDiffuse+=E*vec3(1.,.631,.361)*90.*RECIPROCAL_PI*diffuseColor.rgb; }` : ''}
      ${this.focos ? `{ // focos de color de la maqueta: baratos, sin sombra propia; xyz y alcance, y color ya con su intensidad
        mat3 aMundo=transpose(mat3(viewMatrix)); vec3 P=cameraPosition-aMundo*vViewPosition, N=normalize(aMundo*normal), R=reflect(-normalize(aMundo*vViewPosition),N), E=vec3(0.), S=vec3(0.); float ex=mix(90.,5.,roughnessFactor);
        for(int i=0;i<${this.focos.n};i++){ vec3 l=uFocoP[i].xyz-P; float d2=dot(l,l), r2=uFocoP[i].w*uFocoP[i].w; if(d2<r2){ float k=1.-d2*d2/(r2*r2); k*=k/(d2+.6); l*=inversesqrt(d2); E+=uFocoC[i]*k*max(dot(N,l)*.86+.14,0.); S+=uFocoC[i]*k*pow(max(dot(R,l),0.),ex); } }
        reflectedLight.directDiffuse+=E*RECIPROCAL_PI*material.diffuseColor; reflectedLight.directSpecular+=S*material.specularColor*(ex+2.)*.08; }` : ''}
      #ifdef IMAGEN
      { vec3 L=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.02)); float ndv=min(1.,abs(dot(normal,normalize(vViewPosition)))); reflectedLight.directDiffuse+=gPielI*L*vec3(.055,.016,.008)+L*(diffuseColor.rgb*2.2+.006)*gSeda*pow(1.-ndv,2.4)+gEnc*L*vec3(.16,.14,.11); }
      #endif
      #ifdef FIGURA
      { // Luz que se cuela por la piel y pelusa del paño a contraluz
        vec3 L=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.02)); float ndv=min(1.,abs(dot(normal,normalize(vViewPosition))));
        reflectedLight.directDiffuse+=gPiel*(1.-gOjo)*(L*vec3(.10,.028,.014)+reflectedLight.indirectDiffuse*vec3(.5,.18,.08)); reflectedLight.directDiffuse+=L*(diffuseColor.rgb*1.6+.012)*gSeda*pow(1.-ndv,2.6); }
      #endif`);
    if (this.focos) { s.uniforms.uFocoP = this.focos.uFocoP; s.uniforms.uFocoC = this.focos.uFocoC; }
    if (o.calle) { s.uniforms.uFunde = o.calle.uFunde; s.uniforms.uFar = o.calle.uFar; }
    if (o.figure) { s.uniforms.uSeda = { value: o.seda ?? 0.55 }; s.uniforms.uSuave = { value: o.rough }; s.fragmentShader = s.fragmentShader.replace('float gRug=-1.', 'uniform float uSeda, uSuave; float gOro=0., gRug=-1.'); }
  },
};
