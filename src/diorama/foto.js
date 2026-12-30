// Modo fotográfico: lo usa El Encuentro en lugar del acabado de lámina. Cielo de ciudad de noche, trama de materiales reales y
// revelado de cámara (halo de las luces, desenfoque de objetivo, curva de película y grano).
import * as T from '../../vendor/three.module.js';
import { Acabado } from './taller-luz.js';

let trama;
// Ruido repetible: R manchas de varias escalas, G grano fino, B poros y salpicaduras.
export function ruidoFoto() {
  if (trama) return trama;
  const S = 512, d = new Uint8Array(S * S * 4); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, suma = new Float32Array(S * S), poro = new Float32Array(S * S);
  const capa = (n, a, destino, forma = (v) => v) => { const g = Float32Array.from({ length: n * n }, rnd); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = (x / S) * n, v = (y / S) * n, i = Math.floor(u), j = Math.floor(v); let fx = u - i, fy = v - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const G = (p, q) => g[((q + n) % n) * n + ((p + n) % n)], r = (G(i, j) * (1 - fx) + G(i + 1, j) * fx) * (1 - fy) + (G(i, j + 1) * (1 - fx) + G(i + 1, j + 1) * fx) * fy; destino[y * S + x] += a * forma(r); } };
  for (const [n, a] of [[6, 0.34], [13, 0.27], [29, 0.2], [61, 0.13], [127, 0.08]]) capa(n, a, suma); capa(43, 0.7, poro, (v) => Math.max(0, v - 0.62) * 2.6); capa(97, 0.5, poro, (v) => Math.max(0, v - 0.6) * 2.4);
  for (let i = 0; i < S * S; i++) { d[i * 4] = Math.max(0, Math.min(255, 128 + (suma[i] - 0.51) * 620)); d[i * 4 + 1] = 128 + (rnd() + rnd() + rnd() - 1.5) * 85; d[i * 4 + 2] = Math.max(0, 255 - poro[i] * 255); d[i * 4 + 3] = 255; }
  trama = new T.DataTexture(d, S, S); trama.wrapS = trama.wrapT = T.RepeatWrapping; trama.magFilter = T.LinearFilter; trama.minFilter = T.LinearMipmapLinearFilter; trama.generateMipmaps = true; trama.anisotropy = 8; trama.needsUpdate = true; return trama;
}
export const sueltaRuido = () => { trama?.dispose(); trama = null; };

// Cielo de madrugada en la ciudad: casi negro, con el resplandor cálido de las farolas en el horizonte y nubes bajas apenas visibles
export function cieloNoche() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 v; uniform float uT; float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5453); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); } float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+17.; a*=.5; } return s; }
      void main(){ vec3 d=normalize(v); float h=d.y; vec3 c=mix(vec3(.030,.022,.020),vec3(.0062,.0075,.0140),smoothstep(-.02,.42,h)); c=mix(c,vec3(.0024,.0033,.0080),smoothstep(.3,1.,h));
        vec2 q=d.xz/(max(h,.03)+.3)*1.7+vec2(uT*.002,0.); float nube=smoothstep(.46,.8,fbm(q*1.4))*smoothstep(.02,.22,h); c+=vec3(.016,.0125,.0125)*nube*(1.-.6*h);
        vec2 e=vec2(atan(d.x,d.z)*40.,h*62.), i=floor(e); float s=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5); c+=vec3(.9,.95,1.)*.22*step(.965,s)*fract(s*731.)*(1.-smoothstep(.0,.05,length(fract(e)-.5)))*smoothstep(.25,.7,h)*(1.-nube);
        c=mix(vec3(.010,.009,.010),c,smoothstep(-.12,.0,h)); gl_FragColor=vec4(c,1.); }` });
  const s = new T.Mesh(new T.SphereGeometry(620, 48, 32), m); s.frustumCulled = false; s.renderOrder = -1; return s;
}

const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', PASOS = 6;
export class Revelado extends Acabado {
  constructor(renderer, { nivel, exposicion = 1, halo = 0.075, bruma = [0.02, 0.019, 0.022], densidad = 0.0035, limite = 450, blanco = [0.92, 1, 1.2] }) {
    super(renderer, { nivel }); this.mMix.dispose(); this.mFin.dispose(); const alta = nivel !== 'ligera';
    const base = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false }), uCam = this.mAo.uniforms.uCam;
    const PROF = 'uniform sampler2D tProf; uniform vec2 uCam; float lin(vec2 p){ float z=texture2D(tProf,p).x*2.-1.; return 2.*uCam.x*uCam.y/(uCam.y+uCam.x-z*(uCam.y-uCam.x)); }';
    this.mMix = base({ tCol: { value: this.rt.texture }, tAo: { value: this.ao.texture }, tProf: { value: this.rt.depthTexture }, uCam, uPxA: { value: new T.Vector2() }, uAo: { value: alta ? 1 : 0 }, uBruma: { value: 0 } }, `varying vec2 u; ${PROF} uniform sampler2D tCol, tAo; uniform vec2 uPxA; uniform float uAo;
      bool sana(vec3 c){ float s=c.r+c.g+c.b; return s>=0.&&s<1e4; }
      vec3 limpio(vec2 p){ vec3 c=texture2D(tCol,p).rgb; if(sana(c)) return c; for(int i=0;i<8;i++){ float t=float(i)*.7854; vec3 q=texture2D(tCol,p+vec2(cos(t),sin(t))*uPxA*2.).rgb; if(sana(q)) return q; } return vec3(.02); }
      void main(){ vec3 c=limpio(u); float z=lin(u), a=0., w=0.; if(uAo>.5&&z<400.){ for(int x=-2;x<3;x++)for(int y=-2;y<3;y++){ vec2 p=u+vec2(x,y)*uPxA; float s=texture2D(tAo,p).r, k=exp(-abs(lin(p)-z)*6./max(.6,z*.06)); a+=s*k; w+=k; } a/=max(w,.001); c*=mix(mix(.16,1.,a),1.,smoothstep(.9,2.5,max(c.r,c.g))); }
        if(z<${limite.toFixed(1)}) c=mix(c,vec3(${bruma}),1.-exp(-z*${densidad.toFixed(5)})); gl_FragColor=vec4(min(c,vec3(60.)),1.); }`);
    // Halo de las luces: se reduce por mitades y se vuelve a subir, como la dispersión dentro del objetivo
    this.baja = Array.from({ length: PASOS }, () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false })); this.sube = Array.from({ length: PASOS - 1 }, () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }));
    this.mBaja = base({ t: { value: null }, uPx: { value: new T.Vector2() }, uPrim: { value: 0 } }, `varying vec2 u; uniform sampler2D t; uniform vec2 uPx; uniform float uPrim; vec3 S(float x, float y){ return texture2D(t,u+vec2(x,y)*uPx).rgb; } float P(vec3 c){ return uPrim>.5?1./(1.+max(c.r,max(c.g,c.b))*.25):1.; }
      void main(){ vec3 a=(S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.25, b=(S(-2.,-2.)+S(0.,-2.)+S(-2.,0.)+S(0.,0.))*.25, c=(S(2.,-2.)+S(0.,-2.)+S(2.,0.)+S(0.,0.))*.25, d=(S(-2.,2.)+S(0.,2.)+S(-2.,0.)+S(0.,0.))*.25, e=(S(2.,2.)+S(0.,2.)+S(2.,0.)+S(0.,0.))*.25;
        float wa=.5*P(a), wb=.125*P(b), wc=.125*P(c), wd=.125*P(d), we=.125*P(e); gl_FragColor=vec4((a*wa+b*wb+c*wc+d*wd+e*we)/(wa+wb+wc+wd+we),1.); }`);
    this.mSube = base({ t: { value: null }, tMas: { value: null }, uPx: { value: new T.Vector2() } }, `varying vec2 u; uniform sampler2D t, tMas; uniform vec2 uPx; vec3 S(float x, float y){ return texture2D(t,u+vec2(x,y)*uPx).rgb; }
      void main(){ vec3 s=S(0.,0.)*4.+(S(1.,0.)+S(-1.,0.)+S(0.,1.)+S(0.,-1.))*2.+S(1.,1.)+S(-1.,1.)+S(1.,-1.)+S(-1.,-1.); gl_FragColor=vec4(mix(texture2D(tMas,u).rgb,s/16.,.62),1.); }`);
    const M = alta ? 30 : 0;
    this.mFin = base({ tCol: { value: this.color.texture }, tHalo: { value: this.sube[0].texture }, tProf: { value: this.rt.depthTexture }, uCam, uPx: { value: new T.Vector2() }, uPincel: { value: 0 }, uFoco: { value: 10 }, uDesen: { value: 1 }, uAsp: { value: 1 }, uExp: { value: exposicion } }, `varying vec2 u; ${PROF} uniform sampler2D tCol, tHalo; uniform vec2 uPx; uniform float uFoco, uDesen, uAsp, uExp;
      float azar(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      // Radio del círculo de confusión en píxeles: objetivo de 55 mm a f/2,8 enfocado a uFoco
      float coc(float z){ return min(.0225/(uPx.y*uFoco)*abs(z-uFoco)/z*uDesen,11.); }
      vec3 curva(vec3 c){ c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
      void main(){ vec3 c=texture2D(tCol,u).rgb; float z=lin(u), r0=z>450.?0.:coc(z);
        ${M ? `{ float R=max(r0,coc(uFoco*.45)*.0); float giro=azar(gl_FragCoord.xy)*6.283; vec3 s=c; float w=1.; float mx=max(r0,1.5); if(uFoco<26.){ mx=max(r0,min(11.,.0225/(uPx.y*uFoco)*.9*uDesen)); }
          if(mx>1.) for(int i=0;i<${M};i++){ float t=float(i)*2.39996+giro, r=sqrt((float(i)+.5)/${M}.)*mx; vec2 p=u+vec2(cos(t),sin(t))*r*uPx; float zz=lin(p), cr=zz>450.?0.:coc(zz); float k=zz>z?min(cr,r0*2.):cr; k=smoothstep(r-.7,r+.7,max(k,zz>450.?(z>450.?r+.7:r0):0.)); s+=min(texture2D(tCol,p).rgb,vec3(24.))*k; w+=k; } c=s/w; }` : ''}
        c=mix(c,texture2D(tHalo,u).rgb,${halo.toFixed(3)}); vec2 v=(u-.5)*vec2(uAsp,1.); c*=pow(1./(1.+dot(v,v)*.34),2.);
        c=curva(c*uExp*vec3(${blanco})); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.06);
        c=mix(1.055*pow(max(c,0.),vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308))); float g=azar(gl_FragCoord.xy)+azar(gl_FragCoord.yx+31.)-1.; c+=g*.012*(1.-.6*l); gl_FragColor=vec4(c,1.); }`);
  }
  tam(w, h) { this.rt.setSize(w, h); this.color.setSize(w, h); const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1); this.ao.setSize(a, b); this.mAo.uniforms.uPx.value.set(1 / w, 1 / h); this.mFin.uniforms.uPx.value.set(1 / w, 1 / h); this.mMix.uniforms.uPxA.value.set(1 / a, 1 / b); this.mFin.uniforms.uAsp.value = w / h; if (this.baja) { let x = w, y = h; for (let i = 0; i < PASOS; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); this.baja[i].setSize(x, y); this.sube[i]?.setSize(x, y); } } }
  pasa(m, destino) {
    if (m === this.mFin) { // antes del positivo final, el halo
      let de = this.color; this.mBaja.uniforms.uPrim.value = 1; for (const a of this.baja) { this.mBaja.uniforms.t.value = de.texture; this.mBaja.uniforms.uPx.value.set(1 / de.width, 1 / de.height); super.pasa(this.mBaja, a); de = a; this.mBaja.uniforms.uPrim.value = 0; }
      for (let i = PASOS - 2; i >= 0; i--) { this.mSube.uniforms.t.value = de.texture; this.mSube.uniforms.tMas.value = this.baja[i].texture; this.mSube.uniforms.uPx.value.set(1 / de.width, 1 / de.height); super.pasa(this.mSube, this.sube[i]); de = this.sube[i]; }
    }
    super.pasa(m, destino);
  }
  dispose() { super.dispose(); for (const t of [...this.baja, ...this.sube]) t.dispose(); this.mBaja.dispose(); this.mSube.dispose(); sueltaRuido(); }
}
// Cielo con sol o recién puesto, para las maquetas de fotografía de día y de atardecer. Colores en radiancia lineal
export function cieloAbierto({ alto = [0.05, 0.085, 0.18], medio = [0.16, 0.2, 0.3], bajo = [0.42, 0.25, 0.17], fuego = [1.15, 0.42, 0.1], hacia = [-0.96, 0.02, 0.28], abre = 5, nube = [0.42, 0.24, 0.22], cuanta = 0.5, suelo = [0.03, 0.035, 0.045], disco = 0, linea = 0.03 } = {}) { // linea: ancho del paso del cielo al suelo; mayor si la cámara mira de frente
  const v = (a) => `vec3(${a.map((n) => n.toFixed(4))})`, m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 v; uniform float uT; float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5453); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); } float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<6;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+17.; a*=.5; } return s; }
      void main(){ vec3 d=normalize(v), S=normalize(${v(hacia)}); float h=max(d.y,0.), k=max(dot(d,S),0.); vec3 c=mix(${v(bajo)},${v(medio)},smoothstep(0.,.22,h)); c=mix(c,${v(alto)},smoothstep(.12,.85,h)); c+=${v(fuego)}*(pow(k,${abre.toFixed(1)})*exp(-h*5.5)*.8+pow(k,60.)*.5);
        vec2 q=d.xz/(h+.16)*vec2(.55,1.15)+vec2(uT*.0016,0.); float f=fbm(q*1.3+fbm(q*2.1)*.6), w=smoothstep(.52,.86,f)*smoothstep(.015,.16,h)*${cuanta.toFixed(2)}; c=mix(c,${v(nube)}*(.75+.9*pow(k,3.))+c*.35,w); ${disco ? `c+=${v(fuego)}*${disco.toFixed(1)}*smoothstep(.99988,.99996,dot(d,S));` : ''}
        c=mix(${v(suelo)},c,smoothstep(${(-linea).toFixed(3)},.002,d.y)); gl_FragColor=vec4(c,1.); }` });
  const s = new T.Mesh(new T.SphereGeometry(620, 48, 32), m); s.frustumCulled = false; s.renderOrder = -1; return s;
}
