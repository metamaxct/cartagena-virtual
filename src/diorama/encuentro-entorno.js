// La ciudad más allá del tablero: solo se ve cuando la cámara está dentro de la plaza, para que la calle siga en vez de acabar en el vacío.
// Volúmenes y alturas reales; las fachadas (vanos, balcones, luces) son genéricas.
import * as T from '../../vendor/three.module.js';
import { Obra, dice } from './obra.js';
import { painted } from './pintura.js';
import { losaPlana, plantas, SUELO } from './encuentro-obra.js';
import { farolaRacimo } from './modernismo.js';
import { manzanas } from './encuentro-entorno-datos.js';
import { enPoligono, distancia } from './encuentro-datos.js';
const { hypot, round, max } = Math;
export const lejanas = [[-41, -17], [-52, 1], [-44, 22], [-63, 8], [-24.5, 36], [-37, 53], [-52, 72], [42, -40], [56, -57], [73, -76], [38, 27], [54, 39], [-33.5, -33], [16, 33]]; // farolas de las calles vecinas [H]
export const paseos = [ // por dónde se reparte la gente que no cabe en la plaza
  { r: [[-15.5, 26], [-20.1, 33], [-30.3, 47.3], [-46, 70]], a: 5.6 }, { r: [[31, -33], [38.5, -41.7], [66, -73.4]], a: 4.6 }, { r: [[-33, -16], [-50, 2], [-36, 26]], a: 12 }, { r: [[-33, 6], [-46, 12]], a: 10 }, { r: [[33, 24], [48, 34]], a: 3 },
];
export const calleLibre = (x, z) => !(x > -31.5 && x < 31.5 && z > -45 && z < 24.5) && !manzanas.some(([, p]) => enPoligono(x, z, p) || distancia(x, z, p, true) < 0.6) && !lejanas.some(([a, b]) => hypot(a - x, b - z) < 0.7);

export function entorno({ nivel, mats }) {
  const O = new Obra(), g = new T.Group(), rnd = dice(77), fino = nivel !== 'ligera', K = 1.634, c = (h) => new T.Color(h).multiplyScalar(K), uFunde = { value: 1 }, uFar = { value: lejanas.map(([x, z]) => new T.Vector3(x, 4.7, z)) }, calle = { uFunde, uFar, n: lejanas.length };
  const uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;' }, M = {
    casaE: painted({ color: c(0xffffff), strokes: 0.3, tone: 0.4, bump: 0.5, grime: 0.7, rough: 0.8, calle, ...uvs, key: 'casaE', fragmentHead: 'varying vec2 vPl; float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }', fragmentColor: `
      { vec2 p=vPl; float planta=floor((p.y-3.9)/3.05), semilla=azar(floor(vObj.xz*.02)+floor(base.rg*31.)); float px=max(fwidth(p.x),fwidth(p.y)); if(p.y>3.9){ vec2 id=vec2(floor(p.x/2.75),planta), f=vec2(fract(p.x/2.75)*2.75-1.375,mod(p.y-3.9,3.05)); float a=.52+.12*semilla, ab=step(.12,f.y)*step(f.y,2.42)*step(abs(f.x),a), m=step(.04,f.y)*step(f.y,2.56)*step(abs(f.x),a+.14); base=mix(base,base*1.18+.03,m*(1.-ab));
          float cierre=azar(id+semilla*9.), per=2.42-2.3*(cierre>.55?1.:cierre*.7); vec3 pers=vec3(.36,.33,.28)*(.8+.3*step(.5,fract(f.y/.07)))*(.7+.5*azar(id+4.)); vec3 v=vec3(.012,.014,.018); if(ab>.5){ gRug=.12; if(f.y>per){ v=pers; gRug=.7; } else if(azar(id*1.7+semilla)>.80){ float t=azar(id+8.); gEmi=(t<.7?vec3(1.,.62,.30):vec3(.75,.85,1.))*(.10+.32*azar(id+2.))*(.55+.45*smoothstep(1.3,.1,abs(f.x)+abs(f.y-1.2)*.5)); } base=v; base*=1.-.5*step(abs(f.x),.03); } }
        else { float tr=floor(p.x/3.6), x=fract(p.x/3.6)*3.6-1.8, t=azar(vec2(tr,semilla*7.)); base*=.72; if(abs(x)<1.45&&p.y>.12&&p.y<2.9){ gRug=.5; base=t<.62?vec3(.25,.25,.24)*(.55+.45*step(.35,fract(p.y/.11))):vec3(.02); if(t>.90) gEmi=vec3(1.,.80,.56)*.30*smoothstep(0.,1.5,p.y); } if(t>.70&&p.y>2.95&&p.y<3.55&&abs(x)<1.5){ base=vec3(.5*azar(vec2(tr,3.)),.3*azar(vec2(tr,5.)),.4*azar(vec2(tr,7.)))+.05; } } base*=1.-.35*smoothstep(.10,.02,abs(mod(p.y-3.9,3.05)-3.0)); void_=px; }`.replace('void_=px;', '') }),
    rejaE: painted({ color: c(0x24262b), strokes: 1, tone: 0.3, rough: 0.5, calle, side: T.DoubleSide, ...uvs, key: 'rejaE', fragmentHead: 'varying vec2 vPl;', fragmentColor: '{ float g=fwidth(vPl.x), b=step(abs(fract(vPl.x/.13)-.5),.075+g*1.2), h=step(.86,vPl.y)+step(vPl.y,.05); if(g<.07&&b+h<.5) discard; if(g>=.07&&h<.5&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9,78.2)))*43758.5)>.32) discard; }' }),
    losaE: painted({ color: c(0xb8b0a2), strokes: 0.5, tone: 0.4, grime: 0.5, calle, key: 'losaE' }), sueloE: painted({ color: c(0xffffff), strokes: 0.45, tone: 0.5, bump: 0.9, rough: 0.7, calle, ...SUELO, key: 'sueloLejos' }), hierro: painted({ color: c(0x24262b), strokes: 1, tone: 0.3, rough: 0.5, calle, key: 'liso' }), tronco: painted({ color: c(0x4c4238), strokes: 1.2, tone: 0.8, bump: 1.6, calle, key: 'liso' }), hojaO: painted({ color: c(0x2c4a26), strokes: 2, tone: 0.6, side: T.DoubleSide, calle, key: 'liso' }), hojaM: painted({ color: c(0x4b6b30), strokes: 2, tone: 0.6, side: T.DoubleSide, calle, key: 'liso' }),
  };
  const tonos = [0xd8c7a4, 0xc79a5e, 0xb8bcb8, 0xa9604a, 0xe0d8c8, 0xc9a28c, 0x8f9a8c, 0xd5b98a, 0x9b5a40, 0xcfcabd];
  manzanas.forEach(([h, p0]) => {
    let s = 0; p0.forEach((a, i) => { const b = p0[(i + 1) % p0.length]; s += a[0] * b[1] - b[0] * a[1]; }); const p = s > 0 ? [...p0].reverse() : p0; losaPlana(O, 'losaE', p, h, 0.6);
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.4) return; const n = max(1, round(L / rnd(9, 15))), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], cerca = hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 10) < 92;
      for (let j = 0; j < n; j++) { const t0 = (j * L) / n, t1 = ((j + 1) * L) / n, H = max(6.8, h + (n > 1 ? [0, -3, 0, 3, -3][(i * 3 + j) % 5] : 0)), P = (t, y, f = 0) => [a[0] + u[0] * t - u[1] * f, y, a[1] + u[1] * t + u[0] * f], k = new T.Color(tonos[(i * 5 + j * 3 + round(h)) % tonos.length]).convertLinearToSRGB();
        O.quad('casaE', P(t0, 0), P(t1, 0), P(t1, H), P(t0, H), k, 1, [[t0, 0], [t1, 0], [t1, H], [t0, H]]); O.quad('losaE', P(t0, H - 0.5, 0.18), P(t1, H - 0.5, 0.18), P(t1, H, 0.18), P(t0, H, 0.18), 0.9); O.quad('losaE', P(t0, H - 0.5, 0), P(t1, H - 0.5, 0), P(t1, H - 0.5, 0.18), P(t0, H - 0.5, 0.18), 0.5);
        if (cerca && fino) for (let x = (Math.ceil(t0 / 2.75) + 0.5) * 2.75; x < t1 - 0.9; x += 2.75) for (let y = 3.9; y + 2.6 < H; y += 3.05) { if (rnd() < 0.3) continue; const w = 0.85, d = 0.6; O.quad('losaE', P(x - w, y, d), P(x + w, y, d), P(x + w, y, 0), P(x - w, y, 0), 0.8); O.quad('losaE', P(x - w, y - 0.12, d), P(x + w, y - 0.12, d), P(x + w, y, d), P(x - w, y, d), 0.9); O.quad('losaE', P(x - w, y - 0.12, 0), P(x + w, y - 0.12, 0), P(x + w, y - 0.12, d), P(x - w, y - 0.12, d), 0.5); O.quad('rejaE', P(x - w, y, d), P(x + w, y, d), P(x + w, y + 0.95, d), P(x - w, y + 0.95, d), 1, 1, [[0, 0], [2 * w, 0], [2 * w, 0.95], [0, 0.95]]); for (const s2 of [-1, 1]) O.quad('rejaE', P(x + s2 * w, y, d), P(x + s2 * w, y, 0), P(x + s2 * w, y + 0.95, 0), P(x + s2 * w, y + 0.95, d), 1, 1, [[0, 0], [d, 0], [d, 0.95], [0, 0.95]]); }
      } });
  });
  // Suelo alrededor del tablero
  const S = (x0, x1, z0, z1) => O.quad('sueloE', [x0, -0.012, z1], [x1, -0.012, z1], [x1, -0.012, z0], [x0, -0.012, z0]); S(-190, 190, 24, 170); S(-190, 190, -170, -44.5); S(-190, -31, -44.5, 24); S(31, 190, -44.5, 24);
  for (const [x, z] of lejanas) farolaRacimo(O, x, z, rnd(0, 3), { h: 4.7, n: 4, fino: false });
  plantas({ O, rnd, lejos: true, fino: false, det: fino ? 0.5 : 0.25 }, [['laurel', -38, -8, 8], ['palma', -46, -10, 9], ['laurel', -40, 6, 7.4], ['palma', -56, 10, 10], ['laurel', -36, 17, 7.6], ['ombu', -48, 4, 10], ['laurel', -57, -3, 8]]);
  const todos = { ...mats, ...M }; O.meshes(todos, g); g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); g.visible = false;
  // Aparece al meterse en la plaza y se desvanece al alejarse: desde fuera sigue siendo una maqueta sobre su peana
  const suave = (a, b, v) => { const t = Math.min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ve = ({ x, y, z }) => { let k = (1 - suave(13, 22, hypot(max(0, Math.abs(x) - 31), max(0, z - 24, -44.5 - z)))) * (1 - suave(30, 44, y)); if (k > 0) for (const [h, p] of manzanas) if (y < h + 3) k *= enPoligono(x, z, p) ? 0 : suave(0.3, 3, distancia(x, z, p, true)); uFunde.value = k; g.visible = k > 0.002; return k; };
  return { g, uFunde, ve, dispose() { for (const m of Object.values(M)) m.dispose(); } };
}
