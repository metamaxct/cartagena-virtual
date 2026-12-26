// Humo y llamas: soplos blandos que nacen en cada fuego, suben y se deshacen. Todo el movimiento va en la tarjeta gráfica.
import * as T from '../../vendor/three.module.js';
export class Humo {
  // focos: { p: [x, y, z], fuego 0–1 (negativo: vapor sin llama), h altura del penacho (0: solo llama), r radio del fuego }
  // tinte: color del humo que no es vapor; espeso: cuánto tapa
  constructor(uT, focos, cantidad = 1, { tinte = [0.82, 0.78, 0.74], espeso = 1 } = {}) {
    const o = [], q = [], f = []; let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const c of focos) { const n = Math.round(34 * cantidad), m = Math.round(20 * cantidad); for (let i = 0; i < n + m; i++) { const llama = i >= n; o.push(...c.p); q.push(rnd(), rnd(), rnd(), llama ? 1 : 0); f.push(c.h, c.r, c.fuego); } }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aOrigen', new T.InstancedBufferAttribute(new Float32Array(o), 3)); g.setAttribute('aAzar', new T.InstancedBufferAttribute(new Float32Array(q), 4)); g.setAttribute('aFoco', new T.InstancedBufferAttribute(new Float32Array(f), 3)); g.instanceCount = o.length / 3;
    this.material = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uT, uTinte: { value: new T.Vector3(...tinte) }, uEspeso: { value: espeso } }, vertexShader: /* glsl */ `
      uniform float uT, uEspeso; uniform vec3 uTinte; attribute vec3 aOrigen, aFoco; attribute vec4 aAzar; varying vec2 vP; varying vec4 vC;
      void main(){ float ll=aAzar.w, dur=mix(5.5+2.*aAzar.y,.55+.35*aAzar.y,ll), u=fract(uT/dur+aAzar.x), a=aAzar.z*6.283;
        vec3 p=aOrigen; float r=aFoco.y; p.xz+=vec2(cos(a),sin(a))*r*mix(.45,.75*(1.-u),ll)*aAzar.y;
        p.y+=mix(aFoco.x*pow(u,.8), r*2.3*u*(.5+aAzar.y), ll); p.x+=mix(aFoco.x*.28*u*u+.16*sin(u*7.+uT*.7+a),.02*sin(uT*14.+a),ll); p.z+=mix(-aFoco.x*.1*u*u,0.,ll);
        float t=mix(r*(.55+3.4*u), r*(.62-.45*u), ll); vec4 mv=modelViewMatrix*vec4(p,1.); mv.xy+=position.xy*vec2(1.,mix(1.,1.7,ll))*t; mv.z+=.05; gl_Position=projectionMatrix*mv; vP=position.xy;
        float k=smoothstep(0.,.12,u)*pow(1.-u,1.3); vC=mix(vec4(mix(uTinte,vec3(.95,.93,.89),step(aFoco.z,0.)),k*.13*mix(uEspeso,-aFoco.z,step(aFoco.z,0.))), vec4(mix(vec3(5.,2.3,.5),vec3(3.6,.75,.08),u),k*.7*max(aFoco.z,0.)), ll); vC.w*=step(.05,abs(aFoco.z))*max(ll,step(.001,aFoco.x)); }`, fragmentShader: /* glsl */ `
      varying vec2 vP; varying vec4 vC; void main(){ float d=dot(vP,vP); if(d>1.) discard; float a=(1.-d)*(1.-d)*vC.w; float ll=step(1.01,vC.r); gl_FragColor=vec4(vC.rgb*a, a*mix(1.,.25,ll)); }` });
    this.malla = new T.Mesh(g, this.material); this.malla.frustumCulled = false; this.malla.renderOrder = 5;
  }
  actualiza() {}
  dispose() { this.malla.geometry.dispose(); this.material.dispose(); }
}
