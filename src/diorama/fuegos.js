// Castillo de fuegos artificiales: cada carcasa sube, abre y cae según el reloj de la maqueta, así que cualquier instante se puede volver a dibujar igual.
import * as T from '../../vendor/three.module.js';
import { dice } from './obra.js';
const { sin, cos, exp, max, sqrt, PI, floor } = Math, TAU = 2 * PI;
const COLOR = [0xff3a2a, 0x3aa0ff, 0x48ff70, 0xffc24a, 0xc060ff, 0xffffff, 0xff7ac0, 0x40ffe0];
export const SUBE = 1.5;
// Programa: tandas cada vez más seguidas y una traca final
export function programa([t0, t1], { x = [-34, 34], z = [-78, -58], alto = [40, 62], semilla = 9 } = {}) {
  const r = dice(semilla), l = []; let t = t0, i = 0; while (t < t1 - 9) { const n = 1 + (r() > 0.55 ? 1 : 0) + (i % 7 === 6 ? 2 : 0); for (let k = 0; k < n; k++) l.push(carcasa(r, t + k * 0.12, x, z, alto, i++)); t += r(1.0, 2.1); }
  for (let k = 0; k < 16; k++) l.push(carcasa(r, t1 - 8.5 + k * 0.3, x, z, alto, k * 3 + 1)); return l;
}
const carcasa = (r, t, x, z, alto, i) => { const tipo = ['peonia', 'palmera', 'crisantemo', 'aro', 'peonia', 'sauce', 'doble'][i % 7]; return { t, x: r(...x), y: r(...alto), z: r(...z), tipo, c: tipo === 'palmera' || tipo === 'sauce' ? 0xffb050 : COLOR[floor(r() * 7.99)], c2: COLOR[floor(r() * 7.99)], v: { peonia: 46, palmera: 40, crisantemo: 54, aro: 40, sauce: 32, doble: 48 }[tipo], dura: { peonia: 2.5, palmera: 3.6, crisantemo: 3, aro: 2.4, sauce: 4.6, doble: 2.8 }[tipo] }; };
export class Fuegos {
  constructor(lista, { chispas = 150, cola = 5, ciclo }) {
    this.lista = lista; const r = dice(77), P = [], D = [], I = [], C = [], c = new T.Color(), c2 = new T.Color();
    for (const s of lista) for (let i = 0; i < chispas; i++) {
      let u; const a = r(0, TAU), h = r(-1, 1), q = sqrt(1 - h * h), n = s.tipo === 'palmera' ? 14 : 0;
      if (s.tipo === 'aro') { const b = (i / chispas) * TAU, e = s.x * 0.05; u = [cos(b), sin(b) * cos(e), sin(b) * sin(e)]; } else if (n) { const k = i % n, b = (k / n) * TAU, g = 0.35 + 0.5 * ((k * 7) % n) / n, f = r(0.8, 1); u = [cos(b) * cos(g) * f, sin(g) * f, sin(b) * cos(g) * f]; } else u = [q * cos(a), h, q * sin(a)];
      const v = s.v * (s.tipo === 'aro' ? 1 : s.tipo === 'doble' && i % 3 === 0 ? 0.45 : r(0.86, 1.02)); c.set(s.tipo === 'doble' && i % 3 === 0 ? s.c2 : s.c); c2.set(s.tipo === 'crisantemo' ? s.c2 : s.c);
      for (let j = 0; j < cola; j++) { P.push(s.x, s.y, s.z); D.push(u[0] * v, u[1] * v, u[2] * v, i / chispas); I.push(s.t, s.dura * r(0.85, 1.05), j / cola, s.tipo === 'sauce' ? 2 : s.tipo === 'palmera' ? 1 : 0); C.push(c.r, c.g, c.b, r()); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); for (const [n, l] of [['aD', D], ['aI', I], ['aC', C]]) g.setAttribute(n, new T.Float32BufferAttribute(l, 4));
    this.u = { uT: { value: 0 }, uAlto: { value: 500 } }; this.ciclo = ciclo;
    this.m = new T.Points(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute vec4 aD, aI, aC; uniform float uT, uAlto; varying vec3 vC;
      void main(){ float t=uT-aI.x, s=t-${SUBE.toFixed(2)}; vec3 p=position; float k=0., tam=.5;
        if(t>0.&&s<0.){ if(aD.w<.12){ float q=clamp(t-aD.w*4.2-aI.z*.1,0.,9.)/${SUBE.toFixed(2)}; p.y*=1.-(1.-q)*(1.-q); p.x+=.25*sin(q*30.+aD.w*70.); k=1.6*(1.-aD.w/.12)*step(.001,q); vC=vec3(1.,.62,.3); } }
        else if(s>0.){ float w=aI.w, arr=mix(2.3,1.5,step(1.5,w)), e=max(0.,s-aI.z*(.09+.11*w)), v=e/aI.y; if(v<1.){ p+=aD.xyz*(1.-exp(-arr*e))/arr; p.y-=(1.1+.55*w)*e*e; float ch=.55+.45*step(.35,fract(sin(floor(uT*22.)+aC.w*311.)*43758.5)); k=pow(1.-v,1.7)*(1.-aI.z*.82)*mix(1.,ch*1.5,smoothstep(.45,.75,v)); k*=1.+5.*exp(-e*9.); vC=mix(aC.rgb,vec3(1.,.95,.85),exp(-e*6.)*.8); } }
        vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=k>.003?projectionMatrix*q:vec4(2.,2.,2.,1.); vC*=k*7.; float px=tam*projectionMatrix[1][1]*uAlto/-q.z; vC*=min(1.,px*px/3.); gl_PointSize=max(px,1.75); }`, fragmentShader: 'varying vec3 vC; void main(){ vec2 q=gl_PointCoord-.5; float d=smoothstep(.5,.08,length(q)); gl_FragColor=vec4(vC*d,1.); }' }));
    this.m.frustumCulled = false; this.m.onBeforeRender = (r2) => { const t = r2.getRenderTarget(); this.u.uAlto.value = (t ? t.height : r2.domElement.height) * 0.5; };
  }
  // Los dos resplandores más vivos: [{ x, y, z, color, k }]
  luces(t) { return this.lista.map((s) => { const e = t - s.t - SUBE; return e < 0 || e > s.dura ? null : { ...s, k: exp(-e * 1.5) * (0.4 + 0.6 * exp(-e * 8)) * 2 }; }).filter(Boolean).sort((a, b) => b.k - a.k).slice(0, 2); }
  actualiza(t) { this.u.uT.value = ((t % this.ciclo) + this.ciclo) % this.ciclo; return this.u.uT.value; }
  dispose() { this.m.material.dispose(); }
}
// Cono de luz de un foco móvil en el aire con humo
export function haz(hex, largo = 26, r = 1.5) {
  const g = new T.CylinderGeometry(0.09, r, largo, 22, 1, true); g.translate(0, -largo / 2, 0); const c = new T.Color(hex), u = { uK: { value: 1 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec3 vN, vV; varying float vL; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-p.xyz; vL=-position.y; gl_Position=projectionMatrix*p; }', fragmentShader: `varying vec3 vN, vV; varying float vL; uniform float uK; void main(){ float f=abs(dot(normalize(vN),normalize(vV))); float k=pow(f,2.2)*(1.-smoothstep(${(largo * 0.35).toFixed(1)},${largo.toFixed(1)},vL))/(1.+vL*.22); gl_FragColor=vec4(vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})*k*.075*uK,1.); }` }));
  m.userData.u = u; m.frustumCulled = false; return m;
} void max;
