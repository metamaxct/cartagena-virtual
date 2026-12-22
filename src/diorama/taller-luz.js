// Luz, cielo pintado y acabado: sombra ambiental, pincelada ligera y color de lámina.
import * as T from '../../vendor/three.module.js';
import { brushTexture } from './pintura.js';

// tonos: horizonte, medio, alto, nube clara, nube en sombra; los de serie son los de las láminas romanas.
export function cielo({ tonos = [[0.86, 0.7, 0.5], [0.45, 0.62, 0.8], [0.13, 0.3, 0.6], [1.02, 0.95, 0.84], [0.66, 0.66, 0.76]], mesa = [[0.055, 0.034, 0.026], [0.42, 0.29, 0.2]], estrellas = 0 } = {}) {
  const k = tonos.map((t) => `vec3(${t.map((v) => v.toFixed(3))})`);
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { uTrama: { value: brushTexture() }, uT: { value: 0 } },
    vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 v; uniform sampler2D uTrama; uniform float uT;
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5453); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
      float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+17.; a*=.5; } return s; }
      void main(){ vec3 d=normalize(v); float h=d.y;
        vec2 uv=vec2(atan(d.x,d.z)*1.6,h*3.2); vec3 t=texture2D(uTrama,uv*.55).rgb-.5, t2=texture2D(uTrama,uv.yx*1.3+.3).rgb-.5; float pin=t.r*.7+t2.r*.4+t.g*.25;
        vec3 c=mix(${k[0]},${k[1]},smoothstep(-.02,.34,h+pin*.07)); c=mix(c,${k[2]},smoothstep(.25,.95,h+pin*.05));
        vec2 q=d.xz/(max(h,.03)+.32)*1.9+vec2(uT*.0025,0.); float nube=smoothstep(.5,.74,fbm(q*1.5)+pin*.09)*smoothstep(.03,.2,h);
        float sombra=smoothstep(.45,.8,fbm(q*1.5+vec2(.17,.12))); c=mix(c,mix(${k[3]},${k[4]},sombra*.75)+pin*.1,nube*.9);
        ${estrellas ? `{ vec2 e=vec2(atan(d.x,d.z)*26.,h*42.), i=floor(e); float s=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5); c+=vec3(1.,.93,.8)*${estrellas.toFixed(2)}*step(.93,s)*(1.-smoothstep(.01,.075,length(fract(e)-.5)))*smoothstep(.12,.5,h)*(1.-nube); }` : ''}
        vec3 mesa=mix(vec3(${mesa[0]}),vec3(${mesa[1]}),smoothstep(-.85,-.02,h)); c=mix(mesa*(1.+pin*.5),c,smoothstep(-.10,.015,h+pin*.02));
        c*=1.+pin*.12; gl_FragColor=vec4(c,1.); }`,
  });
  const g = new T.SphereGeometry(620, 48, 32), s = new T.Mesh(g, m); s.frustumCulled = false; s.renderOrder = -1; return s;
}

const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
const PROF = `uniform sampler2D tProf; uniform vec2 uCam; uniform mat4 uInv; float lin(vec2 p){ float z=texture2D(tProf,p).x*2.-1.; return 2.*uCam.x*uCam.y/(uCam.y+uCam.x-z*(uCam.y-uCam.x)); }`;
export class Acabado {
  constructor(renderer, { nivel, bruma = [0.8, 0.72, 0.62], sombra = [0.3, 0.19, 0.17] }) {
    this.r = renderer; this.nivel = nivel; const alta = nivel !== 'ligera';
    this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: alta ? 4 : 2 }); this.rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
    this.ao = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.color = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false });
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.esc = new T.Scene(); this.esc.add(this.q);
    const base = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
    this.mAo = base({ tProf: { value: this.rt.depthTexture }, uCam: { value: new T.Vector2() }, uTan: { value: new T.Vector2() }, uPx: { value: new T.Vector2() }, uRadio: { value: 1 } }, `varying vec2 u; ${PROF.replace('uniform mat4 uInv;', '')} uniform vec2 uTan, uPx; uniform float uRadio;
      vec3 pos(vec2 p){ float z=lin(p); return vec3((p*2.-1.)*uTan*z,-z); }
      void main(){ vec3 p=pos(u); if(-p.z>400.){ gl_FragColor=vec4(1.); return; }
        vec3 a=pos(u+vec2(uPx.x,0.))-p, b=p-pos(u-vec2(uPx.x,0.)), c=pos(u+vec2(0.,uPx.y))-p, d=p-pos(u-vec2(0.,uPx.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
        float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283, o=0., R=uRadio; vec2 s=.5*R/(uTan*-p.z); s=min(s,vec2(.09));
        for(int i=0;i<14;i++){ float k=(float(i)+.5)/14., t=g+float(i)*2.4; vec3 v=pos(u+vec2(cos(t),sin(t))*sqrt(k)*s)-p; float l=length(v); o+=max(0.,dot(v,n)/max(l,1e-4)-.09)*smoothstep(R*1.6,R*.2,l); }
        float w=clamp(1.-o/14.*2.7,0.,1.); gl_FragColor=vec4(w,clamp(-p.z/400.,0.,1.),0.,1.); }`);
    this.mMix = base({ tCol: { value: this.rt.texture }, tAo: { value: this.ao.texture }, tProf: { value: this.rt.depthTexture }, uCam: this.mAo.uniforms.uCam, uPxA: { value: new T.Vector2() }, uAo: { value: alta ? 1 : 0 }, uBruma: { value: 0.00035 } }, `varying vec2 u; ${PROF.replace('uniform mat4 uInv;', '')} uniform sampler2D tCol, tAo; uniform vec2 uPxA; uniform float uAo, uBruma;
      bool sana(vec3 c){ float s=c.r+c.g+c.b; return s>=0.&&s<1e4; }
      // Un valor no numérico de un triángulo degenerado mancharía todo el pincel: se toma el vecino.
      vec3 limpio(vec2 p){ vec3 c=texture2D(tCol,p).rgb; if(sana(c)) return c; for(int i=0;i<8;i++){ float t=float(i)*.7854; vec3 q=texture2D(tCol,p+vec2(cos(t),sin(t))*uPxA*2.).rgb; if(sana(q)) return q; } return vec3(.3,.22,.15); }
      void main(){ vec3 c=limpio(u); float z=lin(u), a=0., w=0.; if(uAo>.5&&z<400.){ for(int x=-2;x<3;x++)for(int y=-2;y<3;y++){ vec2 p=u+vec2(x,y)*uPxA; vec2 s=texture2D(tAo,p).rg; float k=exp(-abs(lin(p)-z)*6./max(.6,z*.06)); a+=s.r*k; w+=k; } a/=max(w,.001); c*=mix(vec3(${sombra}),vec3(1.),a); }
        if(z<450.) c=mix(c,vec3(${bruma}),1.-exp(-z*uBruma)); gl_FragColor=vec4(c,1.); }`);
    // Pincel: promedia el cuadrante más uniforme (Kuwahara) con radio pequeño y mezcla con el detalle original.
    this.mFin = base({ tCol: { value: this.color.texture }, tProf: { value: this.rt.depthTexture }, uCam: this.mAo.uniforms.uCam, uPx: { value: new T.Vector2() }, uPincel: { value: 1 }, uFoco: { value: 10 }, uDesen: { value: 0 }, tTrama: { value: brushTexture() }, uAsp: { value: 1 } }, `varying vec2 u; ${PROF.replace('uniform mat4 uInv;', '')} uniform sampler2D tCol, tTrama; uniform vec2 uPx; uniform float uPincel, uFoco, uDesen, uAsp;
      vec3 tono(vec3 x){ x*=1.26; x=max(vec3(0.),x); vec3 y=(x*(2.35*x+.05))/(x*(2.2*x+.62)+.15); float l=dot(y,vec3(.3,.59,.11)); return clamp(mix(vec3(l),y,.97),0.,1.); }
      vec3 C(vec2 p){ return min(texture2D(tCol,p).rgb,vec3(6.)); }
      void main(){ vec3 c=C(u);
        float z=lin(u), coc=uDesen*clamp(abs(z-uFoco)/uFoco-.22,0.,1.)*step(z,450.);
        if(coc>.04){ vec3 s=c; float w=1.; for(int i=0;i<18;i++){ float t=float(i)*2.4, r=sqrt((float(i)+.5)/18.)*coc*7.; vec2 p=u+vec2(cos(t),sin(t))*r*uPx; float zz=lin(p), k=zz<z-z*.08?clamp(uDesen*abs(zz-uFoco)/uFoco*2.,0.,1.):1.; s+=C(p)*k; w+=k; } c=s/w; }
        else if(uPincel>0.){ vec3 m[4]; vec3 s2[4]; for(int k=0;k<4;k++){ m[k]=vec3(0.); s2[k]=vec3(0.); }
          for(int i=0;i<3;i++)for(int j=0;j<3;j++){ vec2 o=vec2(i,j)*uPx; vec3 a=C(u+vec2(-o.x,-o.y)), b=C(u+vec2(o.x,-o.y)), e=C(u+vec2(-o.x,o.y)), f=C(u+vec2(o.x,o.y)); m[0]+=a; s2[0]+=a*a; m[1]+=b; s2[1]+=b*b; m[2]+=e; s2[2]+=e*e; m[3]+=f; s2[3]+=f*f; }
          float mv=1e9; vec3 q=c; for(int k=0;k<4;k++){ vec3 a=m[k]/9., v=abs(s2[k]/9.-a*a); float t=(v.r+v.g+v.b)/(dot(a,vec3(1.))*.5+.05); if(t<mv){ mv=t; q=a; } } c=mix(c,q+(c-q)*.35,uPincel); }
        c=tono(c);
        // Sombras hacia el siena y luces hacia la crema, como en las láminas.
        float l=dot(c,vec3(.3,.59,.11)); c=mix(c,c*vec3(1.10,.93,.88)+vec3(.012,.004,.004),(1.-smoothstep(0.,.42,l))*.55); c=mix(c,c*vec3(1.01,.975,.875),smoothstep(.45,1.,l)*.85);
        vec3 lz=texture2D(tTrama,u*vec2(uAsp,1.)*2.6).rgb-.5; c*=1.+(lz.g*.05+lz.r*.03)*uPincel;
        vec2 v=(u-.5)*vec2(1.05,1.15); c*=1.-.42*pow(dot(v,v)*1.9,1.5);
        gl_FragColor=vec4(mix(1.055*pow(max(c,0.),vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308))),1.); }`);
  }
  tam(w, h) { this.rt.setSize(w, h); this.color.setSize(w, h); const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1); this.ao.setSize(a, b); this.mAo.uniforms.uPx.value.set(1 / w, 1 / h); this.mFin.uniforms.uPx.value.set(1 / w, 1 / h); this.mMix.uniforms.uPxA.value.set(1 / a, 1 / b); this.mFin.uniforms.uAsp.value = w / h; }
  pasa(m, destino) { this.q.material = m; this.r.setRenderTarget(destino); this.r.render(this.esc, this.cam); }
  render(escena, cam, destino = null) {
    const r = this.r, t = Math.tan((cam.fov * Math.PI) / 360); this.mAo.uniforms.uCam.value.set(cam.near, cam.far); this.mAo.uniforms.uTan.value.set(t * cam.aspect, t);
    r.setRenderTarget(this.rt); r.clear(); r.render(escena, cam); const info = r.info.render, stat = { tris: info.triangles, calls: info.calls };
    const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; if (this.nivel !== 'ligera') this.pasa(this.mAo, this.ao); this.pasa(this.mMix, this.color); this.pasa(this.mFin, destino); r.setRenderTarget(null); r.shadowMap.autoUpdate = s; this.stat = stat;
  }
  dispose() { this.rt.depthTexture.dispose(); this.rt.dispose(); this.ao.dispose(); this.color.dispose(); for (const m of [this.mAo, this.mMix, this.mFin]) m.dispose(); this.q.geometry.dispose(); }
}
