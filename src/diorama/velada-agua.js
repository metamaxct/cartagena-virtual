// El agua de la dársena de noche: un espejo que solo recoge las luces y las carrozas, roto por el oleaje corto del puerto.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
export const CAPA = 2; // lo que se refleja lleva además esta capa
const ONDAS = `float ondaV(vec2 p,float px){ vec2 q=p+vec2(.9*sin(p.y*.31+uT*.13)+.35*sin(p.y*.93-p.x*.4),.9*sin(p.x*.27-uT*.11)+.35*sin(p.x*.81+p.y*.5)); float h=0.;
  h+=.0600*sin(dot(q,vec2(.636,.288))+uT*1.42)*clamp(1.4-px*.36,0.,1.); h+=.0440*sin(dot(q,vec2(.779,.674))+uT*1.77+.9)*clamp(1.4-px*.52,0.,1.); h+=.0330*sin(dot(q,vec2(1.451,.175))+uT*2.15+2.4)*clamp(1.4-px*.74,0.,1.); h+=.0240*sin(dot(q,vec2(-.171,2.087))+uT*2.61+4.8)*clamp(1.4-px*1.07,0.,1.); h+=.0170*sin(dot(q,vec2(-.214,2.984))+uT*3.06+1.3)*clamp(1.4-px*1.52,0.,1.); h+=.0120*sin(dot(q,vec2(2.254,3.531))+uT*3.6+1.7)*clamp(1.4-px*2.13,0.,1.); h+=.0066*sin(dot(q,vec2(5.927,-.098))+uT*4.4+.6)*clamp(1.4-px*3.,0.,1.); h+=.0044*sin(dot(q,vec2(-2.99,7.7))+uT*5.6+4.8)*clamp(1.4-px*4.3,0.,1.); return h; }`;
export const materialAgua = (U, luna) => painted({ color: new T.Color(0xffffff), strokes: 0.3, tone: 0.04, bump: 0, rough: 0.12, env: 0.1, uniforms: { uT: U.uT, uEsp: U.uEsp, uEspM: U.uEspM }, key: 'aguaVel', fragmentHead: 'uniform float uT; uniform sampler2D uEsp; uniform mat4 uEspM;' + ONDAS, fragmentColor: `
  { vec2 p=vObj.xz; float px=max(length(dFdx(p)),length(dFdy(p))), e=.03+px*.5, h=ondaV(p,px), raf=.7+.7*smoothstep(.35,.7,trama(.018).r); vec2 g=raf*vec2(ondaV(p+vec2(e,0.),px)-h,ondaV(p+vec2(0.,e),px)-h)/e; vec3 N=normalize(vec3(-g.x,1.,-g.y)), V=normalize(vObj-cameraPosition), R=reflect(V,N); R.y=abs(R.y);
    float F=.05+.95*pow(1.-max(0.,dot(-V,N)),4.); vec4 m=uEspM*vec4(vObj,1.); vec2 uv=m.xy/m.w; float lej=length(vObj-cameraPosition), k=1.4/(1.+lej*.012); vec4 re=vec4(0.); float w=0.;
    // Cada luz se estira hacia quien mira: varias muestras, más separadas cuanto más lejos
    for(int i=-3;i<4;i++){ float f=float(i); vec2 d=vec2(g.x*.10+g.y*.03,g.y*.20+f*.013*k*(1.+2.*abs(g.y))); float a=exp(-f*f*.16); vec4 c=texture2D(uEsp,clamp(uv+d,.002,.998)); re+=vec4(min(c.rgb,vec3(5.))*c.a,c.a)*a; w+=a; } re/=w;
    vec3 cielo=mix(vec3(.013,.017,.030),vec3(.004,.006,.014),smoothstep(0.,.5,R.y)); float lu=max(0.,dot(R,normalize(vec3(${luna.join(',')})))); cielo+=vec3(.72,.80,1.)*(pow(lu,900.)*2.6+pow(lu,60.)*.035);
    gEmi=(cielo*(1.-min(1.,re.a))+re.rgb)*(.16+.84*F); base=vec3(.006,.016,.021); gAlt=h*.6; gRug=.22; }` });
export class Espejo {
  constructor(mallas, U, y, tam) {
    this.U = U; this.y = y; this.rt = new T.WebGLRenderTarget(tam, tam, { type: T.HalfFloatType, samples: 0 }); this.rt.texture.minFilter = T.LinearMipmapLinearFilter; this.rt.texture.generateMipmaps = true; this.cam = new T.PerspectiveCamera(); this.cam.layers.set(CAPA); this.cam.matrixAutoUpdate = false; this.ciego = false; this.dentro = false; this.color = new T.Color(); U.uEsp.value = this.rt.texture; U.uEspM.value = new T.Matrix4();
    for (const m of mallas) m.onBeforeRender = (r, e, c) => this.pinta(r, e, c);
  }
  pinta(r, escena, c) {
    if (this.dentro || this.ciego || !c.isPerspectiveCamera || c.parent?.isCubeCamera || c.position.y < this.y + 0.02 || this.hecho === r.info.render.frame) return; this.dentro = true;
    if (!this.luces) { this.luces = true; escena.traverse((o) => { if (o.isLight) o.layers.enable(CAPA); }); }
    const v = this.cam, S = new T.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * this.y, 0, 0, 1, 0, 0, 0, 0, 1), giro = new T.Matrix4().makeScale(1, -1, 1); // se mira desde debajo del agua y la imagen se vuelve a poner derecha
    v.matrixWorld.multiplyMatrices(S, c.matrixWorld).multiply(giro); v.matrixWorldInverse.copy(v.matrixWorld).invert(); v.matrixWorld.decompose(v.position, v.quaternion, v.scale); v.matrix.copy(v.matrixWorld); v.matrixWorldAutoUpdate = false; v.projectionMatrix.copy(c.projectionMatrix);
    this.U.uEspM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // Plano de corte: lo que queda bajo el agua no se refleja
    const P = v.projectionMatrix, pl = new T.Plane(new T.Vector3(0, 1, 0), -this.y + 0.02).applyMatrix4(v.matrixWorldInverse), k = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), q = new T.Vector4((Math.sign(k.x) + P.elements[8]) / P.elements[0], (Math.sign(k.y) + P.elements[9]) / P.elements[5], -1, (1 + P.elements[10]) / P.elements[14]); k.multiplyScalar(2 / k.dot(q)); P.elements[2] = k.x; P.elements[6] = k.y; P.elements[10] = k.z + 1; P.elements[14] = k.w; v.projectionMatrixInverse.copy(P).invert();
    const antes = r.getRenderTarget(), a = r.getClearAlpha(), s = r.shadowMap.autoUpdate, l = r.autoClear; r.getClearColor(this.color); r.shadowMap.autoUpdate = false; r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(this.rt); r.clear(); r.render(escena, v); r.setRenderTarget(antes); r.setClearColor(this.color, a); r.shadowMap.autoUpdate = s; r.autoClear = l; this.hecho = r.info.render.frame; this.dentro = false;
  }
  dispose() { this.rt.dispose(); }
}
// Bombillas que se pueden apagar todas a una
export function luces(lista, uK, { radio = 0.04, k = 9, minimo = 1.5 } = {}) {
  const g = new T.BufferGeometry(), c = new T.Color(); g.setAttribute('position', new T.Float32BufferAttribute(lista.flatMap((p) => p.slice(0, 3)), 3)); g.setAttribute('aCol', new T.Float32BufferAttribute(lista.flatMap((p) => { c.set(p[3]); return [c.r * k, c.g * k, c.b * k, p[4] ?? 1]; }), 4));
  const m = new T.ShaderMaterial({ uniforms: { uAlto: { value: 500 }, uK }, vertexShader: `attribute vec4 aCol; varying vec3 vC; uniform float uAlto, uK; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=uK<.004?vec4(2.,2.,2.,1.):projectionMatrix*p; float s=${(radio * 2).toFixed(4)}*aCol.w*projectionMatrix[1][1]*uAlto/max(.05,-p.z); s=abs(s); vC=aCol.rgb*uK*min(1.,s*s/${(minimo * minimo).toFixed(2)}+.08); gl_PointSize=max(${minimo.toFixed(2)},s); }`, fragmentShader: 'varying vec3 vC; void main(){ vec2 q=gl_PointCoord-.5; if(dot(q,q)>.25) discard; gl_FragColor=vec4(vC,1.); }' });
  const p = new T.Points(g, m); p.frustumCulled = false; p.onBeforeRender = (r) => { const t = r.getRenderTarget(); m.uniforms.uAlto.value = (t ? t.height : r.domElement.height) * 0.5; m.uniformsNeedUpdate = true; }; return p;
}
