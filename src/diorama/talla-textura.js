// Materia de una talla con el color en una imagen: el oro, la piel y el terciopelo se reconocen por su color y cada uno brilla a su manera.
import * as T from '../../vendor/three.module.js';
import { painted } from './pintura.js';
export async function mapaDe(url) { const r = await fetch(url); if (!r.ok) throw Error('No se encontró ' + url); const m = new T.Texture(await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' })); m.colorSpace = T.SRGBColorSpace; m.flipY = false; m.anisotropy = 8; m.generateMipmaps = true; m.minFilter = T.LinearMipmapLinearFilter; m.needsUpdate = true; return m; }
// cuello: altura de la que para abajo ya no hay pelo; por debajo, lo pardo oscuro es manto negro. ojos: centro x, altura, z mínima y separación; ahí el brillo es de cristal
export const materialTalla = (mapa, { cuello = 1.5, ojos = [0, -9, 0, 0], key = 'tallaTextura' } = {}) => painted({ color: 0xffffff, strokes: 2, tone: 0.1, bump: 0.2, rough: 0.6, metal: 0, env: 1.1, side: T.DoubleSide, key, uniforms: { uMapa: { value: mapa }, uCuello: { value: cuello }, uOjos: { value: new T.Vector4(...ojos) } },
  vertexHead: 'attribute vec2 aUv; varying vec2 vMapa;', vertexBody: 'vMapa=aUv;', fragmentHead: 'varying vec2 vMapa; uniform sampler2D uMapa; uniform float uCuello; uniform vec4 uOjos;',
  fragmentColor: `{ vec3 c=texture2D(uMapa,vMapa).rgb; vec3 s=pow(c,vec3(1./2.2)); float M=max(s.r,max(s.g,s.b)), N=min(s.r,min(s.g,s.b)), sat=(M-N)/max(M,.01), tono=(s.g-s.b)/max(M-N,.02), abajo=1.-smoothstep(uCuello-.03,uCuello+.02,vObj.y);
    float oro=smoothstep(.36,.50,sat)*smoothstep(.50,.74,tono)*smoothstep(.30,.46,M)*abajo, rojo=smoothstep(.62,.80,sat)*(1.-smoothstep(.22,.42,tono))*smoothstep(.16,.30,M)*(1.-oro)*abajo, negro=(1.-smoothstep(.22,.34,M))*(1.-oro)*(1.-rojo)*abajo, piel=smoothstep(.40,.56,M)*smoothstep(.14,.22,sat)*(1.-smoothstep(.56,.68,sat))*(1.-oro)*(1.-rojo);
    float a=texture2D(uTrama,vObj.xy*2.6+vObj.z).r, h=texture2D(uTrama,vec2((vObj.x+vObj.z)*46.,vObj.y*46.)).r, cerca=clamp(.0012/max(fwidth(vObj.y),1e-6),0.,1.);
    base=c*mix(vec3(.62),vec3(.60,.47,.37),piel); gMet=0.; gRug=mix(.74,.68,piel);
    base=mix(base,vec3(.0075,.0068,.0085)*(.7+.6*a),negro); base=mix(base,c*vec3(.74,.55,.62),rojo); float tela=max(rojo,negro); gRug=mix(gRug,.96,tela); gSeda=tela; base*=mix(1.,.86+.28*h,tela*cerca);
    base=mix(base,vec3(.90,.60,.22)*(.35+1.15*dot(c,vec3(.35,.5,.15))*1.7)*(1.-.35*cerca*(1.-h)),oro); gMet=.92*oro; gRug=mix(gRug,.36+.12*h,oro); gAlt+=.0011*oro+.0002*h*cerca*tela;
    { vec2 o=vec2(abs(vObj.x-uOjos.x)-uOjos.w,vObj.y-uOjos.y); float ojo=1.-smoothstep(.0052,.0080,length(o*vec2(.62,1.))); ojo*=step(uOjos.z,vObj.z); gRug=mix(gRug,.12,ojo); }
    antes=base; }` });
