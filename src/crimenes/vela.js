// La vela: palmatoria de latón, cera que chorrea y una llama que alumbra de verdad. Es la única luz fuerte de la escena.
import * as THREE from '../../vendor/three.module.js';
import { azar } from './papel.js';
const { sin, cos, PI, exp, max, min, hypot, atan2 } = Math, V2 = (x, y) => new THREE.Vector2(x, y);
export const FUERZA = 24; // intensidad de la llama en reposo

/** Habitación a oscuras con un resplandor cálido: solo sirve para que el latón y la cera tengan algo que reflejar */
function entorno(r) {
  const e = new THREE.Scene(), g = new THREE.SphereGeometry(5, 24, 16), m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 c=mix(vec3(.05,.028,.016),vec3(.012,.013,.02),smoothstep(-.3,.5,p.y));c+=vec3(1.9,.95,.35)*pow(max(dot(p,normalize(vec3(.8,.25,.35))),0.),28.);c+=vec3(.28,.36,.55)*smoothstep(.955,.965,dot(p,normalize(vec3(-.5,.55,.6))));gl_FragColor=vec4(c,1.);}' });
  e.add(new THREE.Mesh(g, m)); const p = new THREE.PMREMGenerator(r), t = p.fromScene(e, 0.02).texture; p.dispose(); g.dispose(); m.dispose(); return t;
}
/** Superficie de revolución a la que se le puede deformar el radio: fn(ángulo, y, radio) → [radio, y] */
function torno(perfil, seg, fn) {
  const geo = new THREE.LatheGeometry(perfil, seg); if (fn) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), r = hypot(x, z), a = atan2(z, x), [q, h] = fn(a, y, r); p.setXYZ(i, cos(a) * q, h, sin(a) * q); } geo.computeVertexNormals(); } return geo;
}
const ruido = (a, y) => sin(a * 3 + y * 5) * 0.5 + sin(a * 5 - y * 11 + 1.3) * 0.3 + sin(a * 9 + y * 23) * 0.2;

export function crearVela(r, s, { suelo, movil }) {
  const g = new THREE.Group(), env = entorno(r), SITIO = [-2.98, suelo, 0.86], ALTO = 1.5, R = 0.15; g.position.set(...SITIO); s.add(g); s.environment = env; s.environmentIntensity = 0.5;
  const pon = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  // latón viejo: manchas oscuras en el brillo
  const roto = (() => { const n = 256, d = new Uint8Array(n * n * 4), az = azar(5), M = Array.from({ length: 46 }, () => [az() * n, az() * n, 8 + az() * 34, az()]); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let v = 0.34 + az() * 0.05; for (const [x, y, q, k] of M) { const dx = min(abs(i - x), n - abs(i - x)), dy = min(abs(j - y), n - abs(j - y)); v += 0.3 * k * exp(-(dx * dx + dy * dy) / (q * q)); } const o = (j * n + i) * 4, b = min(255, v * 255); d[o] = d[o + 1] = d[o + 2] = b; d[o + 3] = 255; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
  const laton = new THREE.MeshStandardMaterial({ color: '#c08c46', metalness: 1, roughness: 1, roughnessMap: roto, envMapIntensity: 5 });
  const plato = [[0, 0.012], [0.3, 0.012], [0.4, 0.02], [0.47, 0.055], [0.5, 0.1], [0.515, 0.112], [0.525, 0.105], [0.515, 0.085], [0.485, 0.035], [0.42, 0.002], [0.3, 0], [0, 0]].reverse().map((q) => V2(...q)); pon(torno(plato, 72), laton);
  const cubo = [[0.2, 0.012], [0.19, 0.035], [0.12, 0.055], [0.1, 0.085], [0.13, 0.11], [0.172, 0.13], [0.176, 0.3], [0.2, 0.315], [0.205, 0.33], [0.195, 0.342], [0.16, 0.335], [0.155, 0.2]].map((q) => V2(...q)); pon(torno(cubo, 48), laton);
  { const c = new THREE.CatmullRomCurve3([[0.5, 0.1, 0], [0.6, 0.18, 0], [0.71, 0.2, 0], [0.78, 0.13, 0], [0.74, 0.05, 0], [0.62, 0.035, 0], [0.5, 0.06, 0]].map((q) => new THREE.Vector3(...q))), a = pon(new THREE.TubeGeometry(c, 48, 0.017, 10), laton); a.rotation.y = 2.5; }
  // cera: cilindro torcido, con el borde comido por un lado y chorreones
  const chorro = [[0.4, 0.62, 0.17], [1.15, 0.3, 0.11], [2.3, 0.78, 0.15], [3.05, 0.42, 0.1], [4.2, 0.55, 0.19], [5.3, 0.86, 0.12]], cima = ALTO - 0.02, borde = (a) => cima - 0.05 - 0.03 * cos(a - 0.6) - 0.007 * sin(a * 3);
  const pared = []; for (let i = 0; i <= 90; i++) pared.push(V2(R, 0.2 + (cima - 0.2) * i / 90)); for (const [q, y] of [[0.94, 0.002], [0.84, -0.012], [0.7, -0.05], [0.5, -0.075], [0.25, -0.085], [0, -0.088]]) pared.push(V2(R * q, cima + y));
  const cera = torno(pared, 96, (a, y, q) => {
    const tope = borde(a); let h = y > 0.9 ? 0.9 + (y - 0.9) * (tope - 0.9) / (cima - 0.9) : y, k = q; if (q > R * 0.96) { k = q * (1 + 0.018 * ruido(a, h * 0.7)); for (const [c, largo, w] of chorro) { let d = a - c; d = atan2(sin(d), cos(d)); const t = (tope - h) / largo; if (t < 1.06) { const gota = exp(-(((t - 0.95) / 0.07) ** 2)) * 0.014, ancho = w * (1 + 0.5 * exp(-(((t - 0.95) / 0.09) ** 2))); k += (0.017 + gota) * exp(-((d / ancho) ** 2)) * min(1, (1.06 - t) * 14); } } } return [k, h];
  });
  const mCera = new THREE.MeshPhysicalMaterial({ color: '#e6d3ab', roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.7 }), uL = { value: 1 };
  mCera.onBeforeCompile = (sh) => { sh.uniforms.uL = uL; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position.y;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;uniform float uL;').replace('#include <emissivemap_fragment>', `float q=max(0.,${cima.toFixed(3)}-vH);totalEmissiveRadiance+=uL*(vec3(1.,.42,.12)*exp(-q*6.5)*.42+vec3(.55,.13,.02)*exp(-q*2.2)*.2);`).replace('#include <opaque_fragment>', 'outgoingLight=outgoingLight/(1.+outgoingLight*vec3(.72,1.15,2.3));\n#include <opaque_fragment>'); };
  pon(cera, mCera).castShadow = false; { const t = [[0, 0], [0.16, 0], [0.2, 0.004], [0.17, 0.02], [0.08, 0.026], [0, 0.026]].reverse().map((q) => V2(...q)), o = pon(torno(t, 40, (a, y, q) => [q * (1 + 0.28 * sin(a * 2 + 0.7) + 0.13 * sin(a * 5)), y]), mCera, 0.3, 0.016, 0.12); o.scale.set(0.62, 1, 0.55); }
  const poza = new THREE.Mesh(new THREE.CircleGeometry(R * 0.72, 40), new THREE.MeshPhysicalMaterial({ color: '#e9b765', roughness: 0.06, emissive: '#ff9a35', emissiveIntensity: 0.8, transparent: true, opacity: 0.9 })); poza.rotation.x = -PI / 2; poza.position.y = cima - 0.128; g.add(poza);
  { const c = new THREE.CatmullRomCurve3([[0, cima - 0.14, 0], [0.003, cima - 0.06, 0], [0.012, cima - 0.01, 0.004], [0.034, cima + 0.022, 0.008]].map((q) => new THREE.Vector3(...q))), o = pon(new THREE.TubeGeometry(c, 16, 0.0085, 7), new THREE.MeshStandardMaterial({ color: '#0c0706', roughness: 1, emissive: '#ff4a10', emissiveIntensity: 0.25 })); o.castShadow = false; }
  { const f = pon(new THREE.BoxGeometry(0.42, 0.016, 0.016), new THREE.MeshStandardMaterial({ color: '#9c7a4c', roughness: 0.9 }), 0.36, 0.01, 0.72); f.rotation.y = 0.5; const c = pon(new THREE.SphereGeometry(0.017, 10, 8), new THREE.MeshStandardMaterial({ color: '#15100e', roughness: 1 }), 0.36 - 0.21 * cos(0.5), 0.017, 0.72 + 0.21 * sin(0.5)); c.scale.set(1.6, 1, 1); } // la cerilla con la que se encendió
  // llama: un plano que siempre mira a quien lee, dibujado por fórmula (base azul, hueco de la mecha, corazón claro y punta naranja)
  const uF = { t: { value: 0 }, k: { value: 1 }, v: { value: 0 } }, mF = new THREE.ShaderMaterial({ uniforms: uF, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false,
    vertexShader: 'varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 dx=normalize(cross(up,vec3(0.,0.,1.)));gl_Position=projectionMatrix*(c+vec4(dx*position.x+up*position.y,0.));}',
    fragmentShader: `varying vec2 u;uniform float t,k,v;
      float n(float x){return sin(x)+.5*sin(x*2.3+1.7)+.25*sin(x*4.1+.6);}
      void main(){float y=u.y*1.15-.06;float h=.3+.62*k;float q=y/h;float bal=(n(t*2.1-q*3.2)*.022+v*.16)*q*q;float x=(u.x-.5-bal)*1.;
      float w=.128*pow(clamp(q+.055,0.,1.),.42)*pow(clamp(1.-q,0.,1.),.72)*1.75*(.72+.28*k);
      float d=w>0.?abs(x)/w:9.;float cuerpo=(1.-smoothstep(.72,1.02,d))*step(-.055,q)*step(q,1.);
      float centro=1.-smoothstep(.0,.9,d);
      vec3 punta=vec3(1.,.46,.08),medio=vec3(1.,.78,.33),claro=vec3(1.,.95,.74);
      vec3 c=mix(medio,punta,smoothstep(.55,1.,q)+.5*(1.-centro));c=mix(c,claro,centro*smoothstep(.12,.34,q)*(1.-smoothstep(.62,.98,q)));
      float base=1.-smoothstep(.0,.2,q);c=mix(c,vec3(.12,.26,.95)*.75,base*.85);
      float a=cuerpo*mix(1.,.38,base)*mix(1.,.55,smoothstep(.7,1.,q));
      float hueco=(1.-smoothstep(.0,.045,length(vec2(x*1.1,(y-.085)*.5))));a*=1.-.5*hueco;c=mix(c,vec3(.55,.2,.05),hueco*.6);
      gl_FragColor=vec4(c*a*1.25,a);}` });
  const llama = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), mF); llama.geometry.translate(0, 0.31 - 0.055, 0); llama.position.set(0.006, cima - 0.015, 0.002); llama.frustumCulled = false; llama.renderOrder = 3; g.add(llama);
  const uH = { k: { value: 1 } }, halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.ShaderMaterial({ uniforms: uH, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);gl_Position=projectionMatrix*(c+vec4(position.xy,0.,0.));}', fragmentShader: 'varying vec2 u;uniform float k;void main(){float d=length(u);float a=.34*exp(-d*7.5)+.07*exp(-d*2.6);a*=smoothstep(1.,.55,d);gl_FragColor=vec4(vec3(1.,.52,.18)*a*k,1.);}' })); halo.position.set(0, cima + 0.2, 0); halo.frustumCulled = false; halo.renderOrder = 4; g.add(halo);
  const luz = new THREE.PointLight('#ffb067', FUERZA, 0, 1.22), casa = new THREE.Vector3(SITIO[0], suelo + cima + 0.23, SITIO[2]); luz.position.copy(casa); luz.castShadow = true; luz.shadow.mapSize.setScalar(movil ? 768 : 1536); luz.shadow.camera.near = 0.12; luz.shadow.camera.far = 16; luz.shadow.bias = -0.0022; luz.shadow.normalBias = 0.012; luz.shadow.radius = 2.4; s.add(luz);
  const rebote = new THREE.PointLight('#ff9a55', 2.2, 11, 1.2); rebote.position.set(1.7, 2.2, 3.2); s.add(rebote); // lo que devuelven las páginas
  const N = (x) => (sin(x) + sin(x * 1.73 + 1.1) * 0.6 + sin(x * 3.31 + 0.4) * 0.35 + sin(x * 5.9 + 2.2) * 0.2) / 2.15; let soplo = 1, dir = 0;
  return {
    luz, grupo: g,
    /** nivel: 1 reposo, 0 apagada. Devuelve cuánto alumbra en este instante. */
    late(t, dt, nivel, quieto) {
      soplo += (nivel - soplo) * (1 - exp(-dt * (nivel > soplo ? 7 : 16))); const j = quieto ? 0 : N(t * 1.35) * 0.05 + N(t * 5.2 + 3) * 0.03, bajo = max(0, 1 - soplo), k = max(0.02, soplo * (1 + j + (quieto ? 0 : bajo * 0.35 * N(t * 13)))); dir += ((nivel < 0.9 ? 1 : 0) - dir) * (1 - exp(-dt * 9));
      luz.intensity = FUERZA * k; rebote.intensity = 2.2 * k; uL.value = 0.25 + 0.75 * k; poza.material.emissiveIntensity = 0.8 * k; uF.t.value = t; uF.k.value = min(1.25, 0.2 + 0.8 * k); uF.v.value = dir * 0.8; uH.k.value = k;
      if (!movil && !quieto) luz.position.set(casa.x + 0.012 * N(t * 2.1), casa.y + 0.02 * (k - 1), casa.z + 0.01 * N(t * 1.7 + 5)); luz.color.setRGB(1, 0.43 + 0.03 * min(1, k), 0.135 + 0.02 * min(1, k)); return k;
    },
  };
}
function abs(x) { return x < 0 ? -x : x; }
