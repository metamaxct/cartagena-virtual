// El terreno de la maqueta: peana, plaza mojada, calzada, muelle con barcos, faroles, palmeras, mobiliario, mástiles y vehículos en marcha.
import * as T from '../../vendor/three.module.js';
import { Obra, dice, linePath } from './obra.js';
import { painted } from './pintura.js';
import { peana } from './orden.js';
import { letrero } from './teatro-obra.js';
import { Camino } from './reparto.js';
import { suelo, farolas, enAgua, enPalacio, envolvente } from './palacio-datos.js';
const { sin, cos, atan2, hypot, abs, min, max, round, floor, sqrt, PI } = Math, TAU = 2 * PI;
const K = 1.634, c = (hex) => new T.Color(hex).multiplyScalar(K), col = (r, g, b) => new T.Color(r, g, b);
const AGUA = suelo.agua, CALLE = -0.08, MEDIO = 2.4; // cota del agua, de la calzada y medio ancho de la calzada

// ---------- Ruta: eje de la calzada (circuito cerrado) ----------
// La calzada pasa por fuera de los faroles y deja sitio a la escalinata del pórtico.
const CONTROL = [[0, 9.3], [6.4, 9.1], [10.6, 7.35], [21, 3.6], [29, 3.2], [35.5, 0.5], [38.3, -6], [36.8, -13], [31.3, -21], [25.8, -29.3], [21, -39], [16.4, -48.2], [9, -53.2], [-0.75, -53.2], [-10, -44.4], [-19.1, -35.5], [-28.3, -26.6], [-37.4, -17.7], [-37.6, -7.9], [-34.6, -1.2], [-21, 3.6], [-10.6, 7.35], [-6.4, 9.1]];
function muestrea(pts, paso = 0.9) {
  const curva = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal'), n = round(curva.getLength() / paso);
  return curva.getSpacedPoints(n).slice(0, n).map((p) => [p.x, p.z]);
}
const EJE = muestrea(CONTROL);
export const rutaCoche = EJE.map(([x, z]) => [x, CALLE, z]);
// Borde a una distancia del eje: s = +1 hacia el edificio, −1 hacia fuera.
const borde = (d, s) => EJE.map((p, i) => { const a = EJE[(i + EJE.length - 1) % EJE.length], b = EJE[(i + 1) % EJE.length]; let nx = -(b[1] - a[1]), nz = b[0] - a[0]; const l = hypot(nx, nz) || 1; nx /= l; nz /= l; if (nx * (0 - p[0]) + nz * (-20 - p[1]) < 0) { nx = -nx; nz = -nz; } return [p[0] + nx * d * s, p[1] + nz * d * s]; });

// ---------- Dónde va cada cosa (y por tanto los obstáculos) ----------
const UC = [0.7113, -0.7029], NI = [0.7029, 0.7113]; // a lo largo del canto y hacia tierra
const muelle = (s, d) => [suelo.canto[0][0] + UC[0] * s + NI[0] * d, suelo.canto[0][1] + UC[1] * s + NI[1] * d];
const PALMERAS = [[-46.2, 23.5, 8.6], [-45.4, 9.2, 7.4], [-46.3, -5.4, 8.2], [38, 24.5, 7.8], [36.5, -31, 8.8], [30.5, -45, 7.2], [38, -50, 6.4]];
const BANCOS = [[-19, 24.4, PI], [-7, 24.4, PI], [7, 24.4, PI], [19, 24.4, PI], [-44.6, 16, PI / 2], [-44.6, 1.5, PI / 2], [30.9, -36.4, -1.1], [27.5, -51, -0.5], [38.6, -23, -PI / 2]];
const NORAYS = [4, 11, 18, 25.5, 33, 41, 49, 57].map((s) => muelle(s, 0.75));
const FAROLES_GAS = [muelle(14.5, 1.15), muelle(45, 1.15)];
const CARGA = [muelle(1.5, 4.2), muelle(21.5, 1.05), muelle(37.5, 1.05), [-44.5, -10], muelle(61, 1.1)];
const QUIOSCO = [31, 14], COLUMNA = [-30, 23.6], BUZON = [-15.5, 21.5];
const MASTILES = [[36.6, 8], [37.6, 12.6], [38.6, 17.2]];
const PARTERRES = [[33, -37.5, 6, 3.2, -1.1], [27, -54, 7, 2.2, 0], [37.5, -42, 3, 5, 0.2]]; // x, z, ancho, fondo, giro
// Huella en círculos de cada montón de carga (a lo largo del muelle, a través, radio)
const HUELLAS = [[[0.2, 0.3, 1.1], [-0.8, 0.5, 0.45]], [[-0.95, 0.1, 0.4], [0, 0, 0.65], [0.8, 0.1, 0.5]], [[-1.05, 0, 0.35], [0, 0, 0.85], [1.2, 0.15, 0.4]], [[-0.6, -0.2, 1.05], [0.9, 0.35, 0.95]], [[-0.7, 0.1, 0.4], [0, 0, 0.55], [0.8, 0.1, 0.4]]];
const YAW_MUELLE = atan2(-UC[1], UC[0]);
const circulos = (x, z, g, lista) => lista.map(([a, b, r]) => [x + cos(g) * a + sin(g) * b, z - sin(g) * a + cos(g) * b, r]);
const enParterre = ([x, z, w, d, g]) => { const L = max(w, d), c = min(w, d), n = round(L / c) + 1; return circulos(x, z, g, Array.from({ length: n }, (_, i) => { const u = -(L - c) / 2 + ((L - c) * i) / (n - 1); return [w > d ? u : 0, w > d ? 0 : u, c * 0.62]; })); };
export const obstaculos = [
  ...farolas.map(([x, z]) => [x, z, 0.95]), ...PALMERAS.map(([x, z]) => [x, z, 0.5]), ...BANCOS.map(([x, z]) => [x, z, 0.95]), ...NORAYS.map(([x, z]) => [x, z, 0.3]),
  ...FAROLES_GAS.map(([x, z]) => [x, z, 0.3]), ...CARGA.flatMap(([x, z], i) => circulos(x, z, YAW_MUELLE, HUELLAS[i])), ...PARTERRES.flatMap(enParterre), [...QUIOSCO, 2.1], [...COLUMNA, 0.85], [...BUZON, 0.4], ...MASTILES.map(([x, z]) => [x, z, 0.35]),
];

// ---------- Materiales propios ----------
const VPL = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;' };
const AZAR = 'varying vec2 vPl; float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }';
// Suelo mojado: añade el reflejo (alargado hacia quien mira) de los faroles y de las ventanas, y baja la rugosidad en los charcos.
function mojado(op, { luces, color, fachada = 0, onda = 0, charco = 1 }) {
  const m = painted(op), antes = m.onBeforeCompile, clave = m.customProgramCacheKey();
  const lista = luces.map(([x, y, z, f = 1]) => new T.Vector4(x, y, z, f));
  m.customProgramCacheKey = () => clave + 'mojado' + lista.length;
  m.onBeforeCompile = (s) => {
    antes(s); s.uniforms.uLuces = { value: lista };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec4 uLuces[${lista.length}];`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float wet=smoothstep(.38,.66,trama(.045).r*.7+trama(.19).r*.3); roughnessFactor*=mix(1.15,${(1 - 0.55 * charco).toFixed(2)},wet);`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular*=.15;') // sin el brillo de luces que atraviesan el palacio
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 P=vObj, V=normalize(P-cameraPosition), R=vec3(V.x,-V.y,V.z);
        ${onda ? `R.x+=.07*sin(P.x*2.3+P.z*1.1+uT*1.3)*sin(P.z*.9-uT*.7)+.035*sin(P.z*6.1+uT*2.1); R.z+=.07*sin(P.z*2.7-P.x*.7-uT*1.1)+.035*sin(P.x*5.3-uT*1.7);` : 'R.xz+=(vec2(pin.r,pin2.r)-.5)*.035;'}
        float rr=max(dot(R.xz,R.xz),1e-4); vec3 brillo=vec3(0.), charca=vec3(0.);
        for(int i=0;i<${lista.length};i++){ vec3 L=uLuces[i].xyz; vec2 d=L.xz-P.xz; float t=dot(d,R.xz)/rr; charca+=vec3(1.,.58,.22)*exp(-dot(d,d)/13.)*uLuces[i].w;
          if(t<=0.) continue; vec2 h=d-R.xz*t; float v=P.y+R.y*t-L.y; brillo+=vec3(1.,.62,.24)*uLuces[i].w*(exp(-dot(h,h)/.05-v*v/9.)*1.9+exp(-dot(h,h)/.5-v*v/22.)*.16); }
        ${fachada ? `if(R.z<-.05&&P.z>-2.){ float t=(-2.-P.z)/R.z; float x=P.x+R.x*t, y=R.y*t; float vano=exp(-pow(fract(x/3.4)-.5,2.)*38.); brillo+=vec3(1.,.6,.25)*vano*smoothstep(.4,2.,y)*(1.-smoothstep(8.,14.,y))*(1.-smoothstep(27.,31.,abs(x)))*${fachada.toFixed(2)}; }` : ''}
        float fr=.3+.7*pow(1.-max(0.,-V.y),3.);
        totalEmissiveRadiance+=brillo*mix(.12,1.,wet*${charco.toFixed(2)})*fr*${color.toFixed(2)}+charca*base*.3; }`);
  };
  m.userData.noShadow = true;
  return m;
}
function materiales(mats, uT) {
  if (mats.pl_suelo) return;
  const lamparas = [...farolas.map(([x, z]) => [x, 4.7, z]), ...FAROLES_GAS.map(([x, z]) => [x, 3, z, 0.7])];
  mats.pl_suelo = mojado({ color: c(0xaea08f), strokes: 0.6, tone: 0.4, bump: 0.7, grime: 0.45, rough: 0.44, env: 1.3, ...VPL, key: 'pl_suelo', fragmentHead: AZAR, fragmentColor: `
    { vec2 p=vObj.xz; float g=max(fwidth(p.x)+fwidth(p.y),.004), cerca=clamp(.12/g,0.,1.);
      vec2 s=p/vec2(1.3,.72); s.x+=mod(floor(s.y),2.)*.5; vec2 id=floor(s), f=fract(s); float e=min(min(f.x,1.-f.x)*1.3,min(f.y,1.-f.y)*.72);
      float a=azar(id); base*=mix(vec3(1.),mix(vec3(.84,.82,.84),vec3(1.14,1.1,1.02),a),.4+.6*cerca);
      base*=mix(1.,.55,(1.-smoothstep(.008,.022+g*.7,e))*mix(.3,1.,cerca));
      // bandas de adoquín: rombos grandes en la plaza y una cinta junto al borde
      vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071; vec2 db=abs(fract(q/8.4)-.5); float banda=min((.5-db.x)*8.4,(.5-db.y)*8.4);
      float frente=step(11.7,p.y)*step(p.y,26.2), dentro=1.-smoothstep(.52-g,.52+g,banda); dentro*=frente;
      float cinta=1.-smoothstep(.42-g,.42+g,abs(p.y-26.75)); cinta=max(cinta,(1.-smoothstep(.3-g,.3+g,abs(p.y-11.95)))*step(abs(p.x),36.));
      float rombo=(1.-smoothstep(.62,.66+g,max(abs((.5-db.x)*8.4),abs((.5-db.y)*8.4))))*frente;
      float od=max(dentro,cinta);
      if(od>0.){ vec2 k=q/vec2(.21,.17); k.x+=mod(floor(k.y),2.)*.5; vec2 ik=floor(k), fk=fract(k)-.5; float junta=smoothstep(.28,.5,max(abs(fk.x),abs(fk.y)));
        vec3 ad=base*vec3(.36,.36,.43)*mix(.72,1.45,azar(ik)*cerca+.4*(1.-cerca)); ad*=1.-.5*junta*cerca; float filo=1.-smoothstep(.0,.07+g,abs(banda-.52)); ad=mix(ad,base*1.25,filo*dentro*(1.-cinta));
        base=mix(base,ad,od); }
      base=mix(base,base*vec3(1.22,1.02,.82),rombo*.9); if(rombo>0.) base*=1.-.45*(1.-smoothstep(.0,.03+g,abs(max(abs((.5-db.x)*8.4),abs((.5-db.y)*8.4))-.62)))*frente;
    }` }, { luces: lamparas, color: 1, fachada: 0.5 });
  mats.pl_calzada = mojado({ color: c(0x636670), strokes: 1, tone: 0.45, bump: 1, grime: 0.35, rough: 0.44, env: 1.3, ...VPL, key: 'pl_calzada', fragmentHead: AZAR, fragmentColor: `
    { vec2 s=vPl/vec2(.3,.19); float g=max(fwidth(s.x)+fwidth(s.y),.01), cerca=clamp(.7/g,0.,1.); s.x+=mod(floor(s.y),2.)*.5+.15*sin(floor(s.y)*7.1); vec2 id=floor(s), f=fract(s)-.5; float e=max(abs(f.x),abs(f.y))+.35*min(abs(f.x),abs(f.y));
      base*=mix(1.,mix(.7,1.35,azar(id)),cerca); base*=mix(vec3(1.),vec3(1.12,.98,.9),step(.8,azar(id+3.))*cerca); base*=mix(.82,mix(1.14,.34,smoothstep(.36,.62,e)),cerca);
      float carril=1.-smoothstep(.12,.45,abs(abs(vPl.x-2.4)-.75)); base*=1.-.16*carril; }` }, { luces: lamparas, color: 0.8 });
  mats.pl_agua = mojado({ color: c(0x14304f), strokes: 0.4, tone: 0.25, bump: 0.3, rough: 0.06, env: 2.6, uniforms: { uT }, key: 'pl_agua', fragmentHead: 'uniform float uT;', fragmentColor: `
    { vec2 p=vObj.xz; float a=sin(p.x*1.7+uT*.9+2.*sin(p.y*.8+uT*.4)), b=sin(p.y*2.1-uT*.7+2.*sin(p.x*.9-uT*.3)); float r=pow(1.-abs(a*.5+b*.5),3.)*smoothstep(.35,.75,trama(.07).r); base*=1.+.38*r+.4*(trama(.21).g-.5); base+=vec3(.06,.035,.045)*r; base*=mix(1.,.55,1.-smoothstep(0.,2.2,dot(p-vec2(-50.,-11.8),vec2(-.703,-.711)))); }` },
    { luces: [...lamparas, [...enAlto(14.5, -1.3), 0.6], [...enAlto(34, -2), 1], [...enAlto(56, -1.6), 0.8], [-44, 0.2, -22, 0.9], [-24, 0, -52, 0.8]], color: 1.1, onda: 1, charco: 1 });
  mats.pl_corte = painted({ color: c(0x1b4d66), strokes: 0.6, tone: 0.35, rough: 0.08, env: 2.2, key: 'pl_corte', uniforms: { uT }, fragmentHead: 'uniform float uT;', fragmentColor: '{ float h=clamp((vObj.y+2.6),0.,1.); base*=mix(.3,1.35,h*h); base+=vec3(.05,.13,.14)*smoothstep(.93,1.,h+.02*sin(vObj.x*3.+vObj.z*3.+uT)); base*=1.+.18*sin(vObj.x*1.3+vObj.z*1.3+vObj.y*9.+sin(vObj.x*.6+vObj.z*.6+uT*.5)*3.)*h; }' });
  const liso = (hex, op = {}) => painted({ color: c(hex), strokes: 1.2, tone: 0.4, rough: 0.5, ...op });
  mats.pl_color = liso(0xffffff, { rough: 0.55, env: 1.1 });
  mats.pl_laca = liso(0xffffff, { strokes: 0.8, tone: 0.25, rough: 0.2, metal: 0.25, env: 2.2 });
  // Palmas y banderas: se mecen en el propio vértice. La uv dice cuánto se mueve cada punto.
  mats.pl_palma = liso(0xffffff, { strokes: 1.4, tone: 0.6, rough: 0.55, env: 1.1, side: T.DoubleSide, uniforms: { uT }, key: 'pl_palma', vertexHead: 'uniform float uT;', vertexBody: `
    { float fase=0.;
      #ifdef USE_INSTANCING
        fase=instanceMatrix[3].x*.37+instanceMatrix[3].z*.21;
      #endif
      float w=uv.x*uv.x; transformed.y+=w*(.11*sin(uT*1.25+fase+position.x*.9+position.z*.6)+.04*sin(uT*3.1+uv.x*5.+position.z*2.)); transformed.x+=w*.09*sin(uT*.8+fase+position.z); transformed.z+=w*.06*sin(uT*1.05+fase+position.x); }` });
  mats.pl_bandera = liso(0xffffff, { rough: 0.8, side: T.DoubleSide, uniforms: { uT }, key: 'pl_bandera', vertexHead: 'uniform float uT;', vertexBody: `
    { float w=uv.x, f=uT*4.2+position.z*.7+position.x*.3-uv.x*7.; transformed.z+=w*(.24*sin(f)+.07*sin(f*2.3+uv.y*3.)); transformed.y+=w*(.07*sin(f*.8)-.22*w); }` });
  mats.pl_bandera.userData.noShadow = true;
}
function enAlto(s, d) { const [x, z] = muelle(s, d); return [x, 0.3, z]; }

// ---------- Ayudas de dibujo ----------
let basto = false; // en calidad ligera, tubos y ruedas con menos lados
// Triángulo o cara plana mirando hacia arriba, con uv = (x, z)
const arriba = (O, mat, a, b, d, color = 1) => { if ((b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]) < 0) [b, d] = [d, b]; O.quad(mat, a, b, d, d, color, 1, [a, b, d, d].map((p) => [p[0], p[2]])); };
function poligono(O, mat, fuera, hueco, y, color) {
  const V = (p) => new T.Vector2(p[0], p[1]), A = fuera.map(V), B = hueco ? hueco.map(V) : [], todos = [...A, ...B];
  for (const t of T.ShapeUtils.triangulateShape(A, hueco ? [B] : [])) arriba(O, mat, ...t.map((i) => [todos[i].x, y, todos[i].y]), color);
}
// Tubo que sigue una polilínea de puntos [x,y,z]
function tubo(O, mat, pts, r, lados = 6, color = 1, r1 = r) {
  if (basto) lados = max(3, round(lados * 0.6));
  const anillos = pts.map((p, i) => { const a = new T.Vector3(...pts[max(0, i - 1)]), b = new T.Vector3(...pts[min(pts.length - 1, i + 1)]), d = b.sub(a).normalize(), u = new T.Vector3(0, 1, 0).cross(d); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); const v = d.clone().cross(u), R = r + ((r1 - r) * i) / (pts.length - 1); return Array.from({ length: lados }, (_, j) => { const g = (j / lados) * TAU; return [p[0] + (u.x * cos(g) + v.x * sin(g)) * R, p[1] + (u.y * cos(g) + v.y * sin(g)) * R, p[2] + (u.z * cos(g) + v.z * sin(g)) * R]; }); });
  for (let i = 0; i + 1 < anillos.length; i++) for (let j = 0; j < lados; j++) { const k = (j + 1) % lados; O.quad(mat, anillos[i][j], anillos[i][k], anillos[i + 1][k], anillos[i + 1][j], color); }
}
const comba = (a, b, caida, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * caida * t * (1 - t), a[2] + (b[2] - a[2]) * t]; });
// Prisma de n lados con caras planas entre dos radios
function prisma(O, mat, x, y, z, r0, r1, h, n = 8, color = 1, tapa = true, giro = PI / n) {
  const p = (r, i, yy) => { const a = giro + (i / n) * TAU; return [x + r * sin(a), yy, z + r * cos(a)]; };
  for (let i = 0; i < n; i++) { O.quad(mat, p(r0, i, y), p(r0, i + 1, y), p(r1, i + 1, y + h), p(r1, i, y + h), color); if (tapa) O.quad(mat, p(r1, i, y + h), p(r1, i + 1, y + h), [x, y + h, z], [x, y + h, z], color); }
}
function malla(ctx, fn, padre) { const O = new Obra(), g = new T.Group(); fn(O); O.meshes(ctx.mats, g); padre?.add(g); return g; }

// ---------- Suelo, calzada, peana y muelle ----------
function terreno(ctx) {
  const { O, grupo, soltar } = ctx, [X0, X1] = suelo.x, [Z0, Z1] = suelo.z, [A, B] = suelo.canto;
  // Peana: la misma de las otras maquetas, más baja para que el agua quede por encima de la moldura.
  const contorno = [[X0, Z1], [X1, Z1], [X1, Z0], [B[0] + 0.01, Z0], [B[0] - 0.01, Z0], [X0, Z0], [X0, A[1] - 0.01], [X0, A[1] + 0.01]], S = 0.62, m = new T.Matrix4().makeScale(1, S, 1).setPosition(0, -5.6 * (1 - S), 0);
  O.stack.push(m); O.normals.push(new T.Matrix3().getNormalMatrix(m));
  peana(O, contorno, (x, z) => ((enAgua(x, z) ? -2.6 : 0) + 5.6) / S - 5.6);
  O.stack.pop(); O.normals.pop();
  O.quad('peana', [X0, -5.6, Z0], [X1, -5.6, Z0], [X1, -5.6, Z1], [X0, -5.6, Z1], 0.5);
  // Placas de latón en el canto de la peana
  const rotulo = letrero(grupo, soltar), placa = [['PALACIO CONSISTORIAL', 0.4, 0.36], ['CARTAGENA · 1908', 0.25, 0.74]];
  for (const [z, giro, s] of [[Z1, 0, 1], [Z0, PI, -1]]) { O.box('peana', -4.5, -4.95, z + s * 1.55, 12.4, 1.55, 0.7, { bevel: 0.08 }); O.box('laton', -4.5, -4.86, z + s * 1.89, 11.9, 1.37, 0.06, { bevel: 0.02 }); rotulo(placa, 11.6, 1.22, -4.5, -4.175, z + s * 1.93, giro, '#38230c', { fondo: 1 }); }
  // Agua y su corte en el borde de la maqueta
  poligono(O, 'pl_agua', [A, [X0, Z0], B], null, AGUA);
  O.quad('pl_corte', [X0, -2.6, Z0], [X0, -2.6, A[1]], [X0, AGUA, A[1]], [X0, AGUA, Z0]);
  O.quad('pl_corte', [B[0], -2.6, Z0], [X0, -2.6, Z0], [X0, AGUA, Z0], [B[0], AGUA, Z0]);
  // Plaza y aceras: dos polígonos con la calzada entre ellos
  const dentro = borde(MEDIO, 1), fuera = borde(MEDIO, -1), tierra = [[X0, Z1], [X1, Z1], [X1, Z0], B, A];
  poligono(O, 'pl_suelo', tierra, fuera, 0);
  const env = envolvente(20), i0 = 21, planta = [...env.slice(0, i0), [-10.02, -3.68], [-10.02, 0], [10.02, 0], [10.02, -3.68], ...env.slice(i0)];
  const bajo = linePath(planta, true).slice(0, planta.length).map((p) => [p.x - p.nx * p.m * 0.3, p.z - p.nz * p.m * 0.3]);
  poligono(O, 'pl_suelo', dentro, bajo, 0); poligono(O, 'oscuroP', bajo, null, -0.35, 0.5);
  let s = 0; const n = EJE.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, l = hypot(EJE[j][0] - EJE[i][0], EJE[j][1] - EJE[i][1]), a = fuera[i], b = fuera[j], d = dentro[j], e = dentro[i];
    const P = (p) => [p[0], CALLE, p[1]], q = [P(a), P(b), P(d), P(e)], uv = [[0, s], [0, s + l], [2 * MEDIO, s + l], [2 * MEDIO, s]];
    if ((q[1][2] - q[0][2]) * (q[3][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[3][2] - q[0][2]) < 0) { q.reverse(); uv.reverse(); }
    O.quad('pl_calzada', ...q, 1, 1, uv); s += l;
    // bordillos: canto hacia la calzada y albardilla apenas resaltada sobre la acera
    for (const [E, lado] of [[fuera, -1], [dentro, 1]]) {
      const E2 = borde2(lado), p = E[i], r = E[j], p2 = E2[i], r2 = E2[j], t = 0.9 + 0.16 * (((i * 7 + 3) % 5) / 4), tinte = col(t, t, t);
      const cara = [[p[0], CALLE, p[1]], [r[0], CALLE, r[1]], [r[0], 0.02, r[1]], [p[0], 0.02, p[1]]];
      // la normal del cuadrilátero en este orden es (−dz, 0, dx): se invierte si no mira al eje
      if (-(r[1] - p[1]) * (EJE[i][0] - p[0]) + (r[0] - p[0]) * (EJE[i][1] - p[1]) < 0) O.quad('granitoL', cara[1], cara[0], cara[3], cara[2], tinte, [0.7, 0.7, 1, 1]); else O.quad('granitoL', ...cara, tinte, [0.7, 0.7, 1, 1]);
      arriba2(O, 'granitoL', [p[0], 0.02, p[1]], [r[0], 0.02, r[1]], [r2[0], 0.02, r2[1]], [p2[0], 0.02, p2[1]], tinte);
    }
  }
  // Alcantarillas de hierro y sumideros
  for (let i = 6; i < n; i += 26) { const [x, z] = EJE[i]; O.lathe('hierro', x, CALLE, z, [[0.46, 0], [0.45, 0.012], [0.36, 0.014], [0.35, 0.008], [0.05, 0.01], [0, 0.01]], 20); for (let g = 0; g < 8; g++) O.box('laton', x + 0.22 * cos((g * PI) / 4), CALLE + 0.006, z + 0.22 * sin((g * PI) / 4), 0.16, 0.008, 0.04, { yaw: (-g * PI) / 4, color: 0.5 }); }
  for (const [E, paso] of [[borde(MEDIO - 0.2, -1), 21], [borde(MEDIO - 0.2, 1), 29]]) for (let i = 4; i < n; i += paso) { const [x, z] = E[i], g = atan2(EJE[(i + 1) % n][0] - EJE[i][0], EJE[(i + 1) % n][1] - EJE[i][1]); O.box('hierro', x, CALLE - 0.02, z, 0.3, 0.03, 0.7, { yaw: g }); for (let q = -2; q < 3; q++) O.box('oscuroP', x + sin(g) * q * 0.12, CALLE + 0.008, z + cos(g) * q * 0.12, 0.22, 0.006, 0.05, { yaw: g }); }
  // Muro del muelle: sillería, moldura de coronación, defensas, argollas y escalerilla
  const L = hypot(B[0] - A[0], B[1] - A[1]), yaw = atan2(-NI[0], -NI[1]);
  O.at(A[0], 0, A[1], yaw, () => {
    // en este sistema x corre a lo largo del canto y +z mira al agua
    const X = (u) => (cos(yaw) * UC[0] - sin(yaw) * UC[1] > 0 ? u : -u);
    const x0 = min(X(0), X(L)), x1 = max(X(0), X(L));
    O.quad('granito', [x0, -2.6, 0], [x1, -2.6, 0], [x1, 0, 0], [x0, 0, 0], 0.92, [0.45, 0.45, 1, 1], [[x0, -2.6], [x1, -2.6], [x1, 0], [x0, 0]]);
    O.quad('tierra', [x0, AGUA - 0.02, 0.015], [x1, AGUA - 0.02, 0.015], [x1, AGUA + 0.22, 0.015], [x0, AGUA + 0.22, 0.015], col(0.34, 0.45, 0.3));
    for (let u = 0; u < L - 0.1; u += 1.55) { const w = min(1.52, L - u), t = 0.94 + 0.14 * ((round(u) * 5) % 7) / 7; O.box('granitoL', X(u + w / 2), -0.22, -0.18, w, 0.34, 0.66, { bevel: 0.07, color: t }); }
    for (let u = 7.5; u < L - 3; u += 9) { O.box('granitoL', X(u), -2.6, 0.06, 0.55, 2.4, 0.16, { bevel: 0.05 }); k_aro(O, X(u + 2.4), -0.62, 0.07, 0.17); O.box('hierro', X(u + 2.4), -0.47, 0.03, 0.09, 0.09, 0.1); }
    for (const u of [28.5, 52]) { for (const d of [-0.24, 0.24]) tubo(O, 'hierro', [[X(u) + d, -2.1, 0.14], [X(u) + d, 0.02, 0.14], [X(u) + d, 0.55, 0.06], [X(u) + d, 0.7, -0.18], [X(u) + d, 0.12, -0.4]], 0.035, 6); for (let y = -1.9; y < 0.1; y += 0.28) tubo(O, 'hierro', [[X(u) - 0.24, y, 0.14], [X(u) + 0.24, y, 0.14]], 0.022, 5); }
  });
}
let _b2 = {};
const borde2 = (s) => (_b2[s] ||= borde(MEDIO + 0.24, s));
function arriba2(O, mat, a, b, d, e, color) { if ((b[2] - a[2]) * (e[0] - a[0]) - (b[0] - a[0]) * (e[2] - a[2]) < 0) O.quad(mat, e, d, b, a, color); else O.quad(mat, a, b, d, e, color); }
// Argolla colgante de hierro
function k_aro(O, x, y, z, r) { tubo(O, 'hierro', Array.from({ length: 13 }, (_, i) => [x + r * cos((i / 12) * TAU), y + r * sin((i / 12) * TAU), z]), 0.028, 5); }

// ---------- Piezas repetidas ----------
function tallar(ctx) {
  const { tallas, REPETIDAS, mats, fino } = ctx;
  const talla = (nombre, mat, lim, radio, alto, ...fns) => {
    tallas.set(nombre, fns.map((fn) => { const O = new Obra(), g = new T.Group(); fn(O); O.meshes({ [mat]: mats[mat] }, g); return g.children[0].geometry; }));
    REPETIDAS[nombre] = [mats[mat], lim, { radio, alto }];
  };
  // --- Farola monumental: basa octogonal de piedra, fuste de fundición con hojas y cinco faroles
  const BRAZOS = [0, 1, 2, 3].map((i) => (i * PI) / 2 + PI / 4), FAROLES = [...BRAZOS.map((a) => [0.86 * sin(a), 4.02, 0.86 * cos(a), 0.86]), [0, 4.92, 0, 1.12]];
  const basa = (n) => (O) => { for (const [r0, r1, y, h] of [[0.92, 0.92, 0, 0.16], [0.86, 0.78, 0.16, 0.12], [0.66, 0.62, 0.28, 0.14], [0.56, 0.52, 0.42, 0.78], [0.6, 0.7, 1.2, 0.09], [0.72, 0.72, 1.29, 0.11], [0.66, 0.46, 1.4, 0.14], [0.36, 0.3, 1.54, 0.12]]) prisma(O, 'granitoL', 0, y, 0, r0, r1, h, n); if (n === 8) for (let i = 0; i < 4; i++) O.at(0, 0, 0, (i * PI) / 2, () => { O.box('granitoL', 0, 0.56, 0.505, 0.3, 0.5, 0.04, { bevel: 0.015, color: 1.12 }); }); };
  const hierro = (seg, hojas) => (O) => {
    O.lathe('hierro', 0, 1.66, 0, [[0.3, 0], [0.33, 0.06], [0.24, 0.12], [0.2, 0.3], [0.25, 0.42], [0.2, 0.52], [0.13, 0.66], [0.125, 0.8], [0.17, 0.84], [0.115, 0.9], [0.1, 1.6], [0.13, 1.66], [0.095, 1.72], [0.075, 2.5], [0.13, 2.58], [0.09, 2.68], [0.14, 2.8], [0.06, 2.9], [0.05, 3.22]], seg);
    if (hojas) for (const [y, r, h, n, v] of [[1.96, 0.2, 0.62, 8, 0.12], [3.28, 0.1, 0.42, 6, 0.1], [4.22, 0.09, 0.34, 6, 0.13]]) for (let i = 0; i < n; i++) O.at(0, y, 0, (i / n) * TAU, () => { const p = [[0.06, 0, r], [0.085, h * 0.35, r + 0.02], [0.055, h * 0.75, r + 0.04], [0, h, r + v]]; for (let j = 0; j < 3; j++) { const [w0, y0, z0] = p[j], [w1, y1, z1] = p[j + 1]; for (const s of [-1, 1]) { const q = [[0, y0, z0 + 0.035], [s * w0, y0, z0], [s * w1, y1, z1], [0, y1, z1 + 0.035]]; O.quad('hierro', ...(s > 0 ? q : q.reverse()), 1.15); } } });
    for (const a of BRAZOS) O.at(0, 0, 0, a, () => {
      tubo(O, 'hierro', [[0, 3.55, 0.07], [0, 3.52, 0.34], [0, 3.62, 0.62], [0, 3.86, 0.84], [0, 4.02, 0.86]], 0.038, 5);
      tubo(O, 'hierro', [[0, 4.2, 0.06], [0, 4.0, 0.2], [0, 3.72, 0.3], [0, 3.62, 0.48], [0, 3.76, 0.56], [0, 3.84, 0.46], [0, 3.76, 0.42]], 0.022, 5);
      O.lathe('hierro', 0, 3.94, 0.86, [[0.02, -0.12], [0.07, -0.04], [0.04, 0.02], [0.12, 0.09], [0.1, 0.11]], 8);
    });
    for (const [x, y, z, s] of FAROLES) { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; tubo(O, 'hierro', [[x + 0.11 * s * sin(a), y + 0.1 * s, z + 0.11 * s * cos(a)], [x + 0.2 * s * sin(a), y + 0.52 * s, z + 0.2 * s * cos(a)]], 0.012, 4); } prisma(O, 'hierro', x, y + 0.07 * s, z, 0.13 * s, 0.12 * s, 0.05 * s, 6, 1, true, 0); }
    O.lathe('hierro', 0, 4.88, 0, [[0.05, -0.05], [0.16, 0], [0.13, 0.05]], 8);
  };
  const vidrio = (O) => { for (const [x, y, z, s] of FAROLES) { prisma(O, 'globo', x, y + 0.11 * s, z, 0.11 * s, 0.195 * s, 0.4 * s, 6, col(0.8, 0.72, 0.56), false, 0); prisma(O, 'globo', x, y + 0.51 * s, z, 0.195 * s, 0.16 * s, 0.04 * s, 6, col(0.7, 0.6, 0.45), false, 0); } };
  const laton = (O) => { for (const [x, y, z, s] of FAROLES) { prisma(O, 'laton', x, y + 0.51 * s, z, 0.24 * s, 0.24 * s, 0.035 * s, 6, 1, true, 0); O.lathe('laton', x, y + 0.545 * s, z, [[0.22, 0], [0.17, 0.07], [0.08, 0.13], [0.04, 0.18], [0.06, 0.21], [0.025, 0.25], [0.02, 0.32], [0, 0.36]], 8, { scale: s }); } for (const y of [2.48, 3.3, 4.36]) O.lathe('laton', 0, y, 0, [[0.09, 0], [0.15, 0.03], [0.09, 0.07]], 10); };
  talla('pl_fpiedra', 'granitoL', [40], 1.6, 0.8, basa(8), (O) => { for (const [r0, r1, y, h] of [[0.92, 0.86, 0, 0.42], [0.56, 0.52, 0.42, 0.78], [0.72, 0.46, 1.2, 0.46]]) prisma(O, 'granitoL', 0, y, 0, r0, r1, h, 6, 1, false); }); talla('pl_fhierro', 'hierro', [48], 3, 3.2, hierro(fino ? 12 : 7, fino), hierro(6, false)); talla('pl_fvidrio', 'globo', [99], 3, 4.4, vidrio); talla('pl_flaton', 'laton', [99], 3, 4.4, laton);
  // --- Norays, farol de gas, bancos, barriles
  talla('pl_noray', 'hierro', [34], 0.6, 0.35, (O) => { O.lathe('hierro', 0, 0, 0, [[0.34, 0], [0.34, 0.06], [0.2, 0.1], [0.16, 0.36], [0.19, 0.42], [0.29, 0.48], [0.29, 0.56], [0.2, 0.63], [0, 0.66]], 14); for (const s of [-1, 1]) O.lathe('hierro', s * 0.25, 0.04, 0, [[0.05, 0.04], [0.035, 0.07], [0, 0.075]], 6); }, (O) => O.lathe('hierro', 0, 0, 0, [[0.34, 0], [0.16, 0.12], [0.16, 0.4], [0.29, 0.5], [0, 0.66]], 7));
  talla('pl_gashierro', 'hierro', [99], 2, 1.6, (O) => { O.lathe('hierro', 0, 0, 0, [[0.2, 0], [0.18, 0.1], [0.09, 0.3], [0.1, 0.36], [0.05, 0.5], [0.04, 2.4], [0.09, 2.45], [0.03, 2.55]], 9); tubo(O, 'hierro', [[-0.3, 2.3, 0], [0.3, 2.3, 0]], 0.022, 5); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + PI / 4; tubo(O, 'hierro', [[0.11 * sin(a), 2.55, 0.11 * cos(a)], [0.21 * sin(a), 3.0, 0.21 * cos(a)]], 0.014, 4); } prisma(O, 'hierro', 0, 3.0, 0, 0.27, 0.05, 0.2, 4); O.lathe('hierro', 0, 3.2, 0, [[0.05, 0], [0.07, 0.04], [0, 0.14]], 6); });
  talla('pl_gasluz', 'globo', [99], 1, 2.8, (O) => prisma(O, 'globo', 0, 2.55, 0, 0.105, 0.2, 0.45, 4, col(0.85, 0.75, 0.58), false));
  talla('pl_bancoh', 'hierro', [30], 1.3, 0.5, (O) => { for (const x of [-0.92, 0, 0.92]) { tubo(O, 'hierro', [[x, 0, 0.3], [x, 0.14, 0.24], [x, 0.3, 0.26], [x, 0.43, 0.24], [x, 0.44, -0.16]], 0.035, 5); tubo(O, 'hierro', [[x, 0, -0.34], [x, 0.22, -0.2], [x, 0.44, -0.18], [x, 0.7, -0.25], [x, 0.96, -0.34]], 0.035, 5); if (x) tubo(O, 'hierro', [[x, 0.43, 0.24], [x, 0.64, 0.22], [x, 0.68, 0.05], [x, 0.66, -0.2]], 0.028, 5); } }, (O) => { for (const x of [-0.92, 0.92]) { O.box('hierro', x, 0, 0.24, 0.06, 0.45, 0.06); O.box('hierro', x, 0, -0.24, 0.06, 0.95, 0.06); } });
  const listones = (O) => { for (let i = 0; i < 4; i++) O.box('caoba', 0, 0.44, 0.22 - i * 0.125, 2.0, 0.045, 0.1, { bevel: 0.012 }); for (let i = 0; i < 3; i++) O.box('caoba', 0, 0.56 + i * 0.145, -0.21 - i * 0.045, 2.0, 0.11, 0.04, { bevel: 0.012 }); };
  talla('pl_bancom', 'caoba', [99], 1.3, 0.5, listones);
  const duela = [[0.3, 0], [0.37, 0.18], [0.4, 0.45], [0.37, 0.72], [0.3, 0.9], [0.27, 0.91], [0.26, 0.86], [0, 0.86]];
  talla('pl_barril', 'nogal', [28], 0.8, 0.45, (O) => O.lathe('nogal', 0, 0, 0, duela, 16), (O) => O.lathe('nogal', 0, 0, 0, [duela[0], duela[2], duela[4], duela[7]], 7));
  talla('pl_barrilaro', 'hierro', [99], 0.8, 0.45, (O) => { for (const [y, r] of [[0.07, 0.33], [0.24, 0.39], [0.63, 0.39], [0.8, 0.345]]) O.lathe('hierro', 0, y, 0, [[r - 0.008, 0], [r + 0.008, 0.008], [r + 0.008, 0.045], [r - 0.008, 0.053]], 14); });
  // --- Palmera: tronco con las cicatrices de las hojas y copa de palmas arqueadas
  const tronco = (seg, anillos) => (O) => { const prof = [[0.4, 0]]; for (let i = 0; i < anillos; i++) { const t = i / anillos, t1 = (i + 1) / anillos, r = 0.27 - 0.07 * t + 0.09 * max(0, 1 - t * 8) + 0.07 * max(0, t - 0.86) * 4; prof.push([r - 0.025, t + 0.1 / anillos], [r + 0.035, t1 - 0.12 / anillos], [r - 0.02, t1]); } prof.push([0.1, 1.04]); O.lathe('tronco', 0, 0, 0, prof, seg, { ao: (i) => (i % 3 === 0 ? 0.55 : 1) });
    // bases de hojas cortadas, en espiral (solo de cerca)
    if (anillos > 20) for (let i = 0; i < 130; i++) { const t = 0.03 + (0.93 * i) / 130, a = i * 2.39996, rr = 0.27 - 0.07 * t + 0.09 * max(0, 1 - t * 8) + 0.07 * max(0, t - 0.86) * 4, h = 0.014, P = (da, y, q) => [(rr + q) * sin(a + da), y, (rr + q) * cos(a + da)], tinta = 0.85 + 0.35 * ((i * 7) % 5) / 4;
      O.quad('tronco', P(-0.3, t, 0), P(0.3, t, 0), P(0.12, t + h, 0.085), P(-0.12, t + h, 0.085), tinta, [0.6, 0.6, 1, 1]); O.quad('tronco', P(-0.12, t + h, 0.085), P(0.12, t + h, 0.085), P(0.3, t + h * 1.5, -0.01), P(-0.3, t + h * 1.5, -0.01), tinta); } };
  talla('pl_tronco', 'tronco', [45], 8, 4, tronco(fino ? 11 : 8, fino ? 34 : 20), tronco(7, 9));
  const copa = (nf, nh, ancho) => (O) => {
    const r = dice(41);
    for (let f = 0; f < nf; f++) {
      const g = f * 2.39996, t = f / (nf - 1), elev = 1.35 - 1.6 * t + r(-0.12, 0.12), L = r(2.5, 3.2) * (0.75 + 0.25 * sin(PI * min(1, t * 1.3))), caida = 0.55 + 1.15 * t;
      const verde = t > 0.9 ? col(0.62, 0.5, 0.28) : col(0.36 + 0.14 * r(), 0.56 + 0.16 * r() - 0.07 * t, 0.24 + 0.06 * r());
      const n = 9, pts = [[0, 0, 0]]; let x = 0, y = 0, e = elev; for (let i = 1; i <= n; i++) { x += (cos(e) * L) / n; y += (sin(e) * L) / n; e -= (caida * (0.4 + (1.2 * i) / n)) / n; pts.push([0, y, x]); }
      const en = (u) => { const q = min(n - 1, floor(u * n)), w = u * n - q, a = pts[q], b = pts[q + 1]; return [0, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w, b[1] - a[1], b[2] - a[2]]; };
      O.at(0, 0, 0, g, () => {
        for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], w0 = 0.055 * (1 - (i / n) * 0.8), w1 = 0.055 * (1 - ((i + 1) / n) * 0.8), c2 = col(0.55, 0.52, 0.22), uv = [[i / n, 0], [i / n, 0], [(i + 1) / n, 0], [(i + 1) / n, 0]]; O.quad('pl_palma', [-w0, a[1], a[2]], [w0, a[1], a[2]], [w1, b[1], b[2]], [-w1, b[1], b[2]], c2, 0.9, uv); }
        for (let i = 0; i < nh; i++) {
          const u = 0.1 + (0.9 * i) / nh, [, py, pz, dy, dz] = en(u), dl = hypot(dy, dz) || 1, ty = dy / dl, tz = dz / dl, largo = 0.78 * sin(PI * (0.16 + 0.78 * u)) * (L / 2.9) * r(0.85, 1.12);
          for (const s of [-1, 1]) {
            const ax = s * 0.82, ay = ty * 0.5 + 0.2 - 0.45 * t, az = tz * 0.55, al = hypot(ax, ay, az), tip = [(ax / al) * largo, py + (ay / al) * largo - 0.14 * largo, pz + (az / al) * largo], med = [(ax / al) * largo * 0.45, py + (ay / al) * largo * 0.5, pz + (az / al) * largo * 0.45], w = ancho * r(0.8, 1.2);
            const a = [0, py - ty * w, pz - tz * w], b = [0, py + ty * w, pz + tz * w], m0 = [med[0], med[1] - ty * w * 1.1, med[2] - tz * w * 1.1], m1 = [med[0], med[1] + ty * w * 1.1 + 0.02, med[2] + tz * w * 1.1], sm = 0.85 + 0.3 * r(), cc = verde.clone().multiplyScalar(sm), uv = [[u, 0], [u, 0], [min(1, u + 0.15), 0], [min(1, u + 0.15), 0]];
            O.quad('pl_palma', a, m0, m1, b, cc, [0.65, 1, 1, 0.65], uv); O.quad('pl_palma', m0, tip, tip, m1, cc, 1, [uv[2], [1, 0], [1, 0], uv[3]]);
          }
        }
      });
    }
    // racimos de dátiles bajo las palmas
    for (let f = 0; f < 5; f++) O.at(0, 0, 0, f * 1.35 + 0.4, () => { tubo(O, 'pl_palma', [[0, 0, 0.1], [0, 0.02, 0.45], [0, -0.3, 0.66], [0, -0.55, 0.7]], 0.025, 4, col(0.9, 0.55, 0.12)); for (let i = 0; i < 22; i++) { const x = r(-0.14, 0.14), y = -0.4 - r(0, 0.45), z = 0.66 + r(-0.12, 0.14); O.lathe('pl_palma', x, y, z, [[0, -0.05], [0.038, -0.02], [0.038, 0.02], [0, 0.05]], 5, { color: col(0.95, 0.5 + r(0, 0.2), 0.1) }); } });
  };
  talla('pl_copa', 'pl_palma', [55], 4, 0, copa(fino ? 34 : 18, fino ? 30 : 11, fino ? 0.033 : 0.075), copa(fino ? 24 : 16, fino ? 12 : 8, fino ? 0.07 : 0.1));
}

// ---------- Mobiliario de la plaza y del muelle ----------
function mobiliario(ctx) {
  const { O, k, grupo, soltar, fino } = ctx, poner = k.poner, r = dice(77);
  for (const [x, z] of farolas) for (const n of ['pl_fpiedra', 'pl_fhierro', 'pl_fvidrio', 'pl_flaton']) poner(n, x, 0, z, 0, 1);
  for (const [x, z] of FAROLES_GAS) { poner('pl_gashierro', x, 0, z); poner('pl_gasluz', x, 0, z); }
  // Halos cálidos de todos los faroles: una sola nube de puntos aditivos
  const pos = [];
  for (const [x, z] of farolas) { for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + PI / 4; pos.push(x + 0.86 * sin(a), 4.3, z + 0.86 * cos(a)); } pos.push(x, 5.25, z); }
  for (const [x, z] of FAROLES_GAS) pos.push(x, 2.8, z);
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 64; { const g = lienzo.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,214,140,1)'); d.addColorStop(0.18, 'rgba(255,170,75,.5)'); d.addColorStop(0.5, 'rgba(255,135,45,.13)'); d.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }
  const tex = new T.CanvasTexture(lienzo); tex.colorSpace = T.SRGBColorSpace;
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const mh = new T.PointsMaterial({ map: tex, size: 6.2, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const halos = new T.Points(geo, mh); halos.frustumCulled = false; grupo.add(halos); soltar.push(geo, tex, mh);
  // Palmeras con su alcorque
  for (const [i, [x, z, h]] of PALMERAS.entries()) {
    poner('pl_tronco', x, 0, z, i * 1.7, 1, h, 1); poner('pl_copa', x, h * 1.01, z, i * 2.3, 0.94 + (h - 6) * 0.06);
    prisma(O, 'granitoL', x, 0, z, 0.82, 0.8, 0.2, 8); prisma(O, 'tierra', x, 0.2, z, 0.66, 0.66, 0.012, 8, col(0.6, 0.5, 0.4));
  }
  for (const [x, z, g] of BANCOS) { poner('pl_bancoh', x, 0, z, g); poner('pl_bancom', x, 0, z, g); }
  for (const [x, z] of NORAYS) poner('pl_noray', x, 0, z, r(0, 3));
  // Maromas: vueltas al noray y tramos combados entre algunos
  for (const [i, [x, z]] of NORAYS.entries()) if (i % 2 === 0) for (let v = 0; v < 3; v++) tubo(O, 'pl_color', Array.from({ length: 13 }, (_, j) => [x + 0.205 * cos((j / 12) * TAU), 0.16 + v * 0.07 + (j / 12) * 0.05, z + 0.205 * sin((j / 12) * TAU)]), 0.036, 5, col(0.66, 0.52, 0.3));
  // Carga del muelle: barriles, cajas, redes y rollos de cabo
  const barril = (x, z, y = 0, s = 1) => { const g = r(0, 6); poner('pl_barril', x, y, z, g, s); poner('pl_barrilaro', x, y, z, g, s); };
  const caja = (x, y, z, s, g) => O.at(x, y, z, g, () => { O.box('nogal', 0, 0, 0, s * 0.94, s * 0.94, s * 0.94, { color: 1.25 }); for (const yy of [0, s * 0.86]) O.box('nogal', 0, yy, 0, s, s * 0.09, s, { bevel: 0.01, color: 1.5 }); for (const a of [-1, 1]) for (const b of [-1, 1]) O.box('nogal', a * s * 0.47, 0, b * s * 0.47, s * 0.09, s * 0.95, s * 0.09, { color: 1.45 }); for (let i = 0; i < 4; i++) O.at(0, 0, 0, (i * PI) / 2, () => tubo(O, 'nogal', [[-s * 0.43, s * 0.1, s * 0.475], [s * 0.43, s * 0.85, s * 0.475]], s * 0.025, 4, 1.4)); });
  const rollo = (x, z, y = 0, R = 0.42) => { for (let v = 0; v < 4; v++) tubo(O, 'pl_color', Array.from({ length: 17 }, (_, j) => { const a = (j / 16) * TAU, q = R - v * 0.065; return [x + q * cos(a), y + 0.04 + v * 0.035, z + q * sin(a)]; }), 0.042, 5, col(0.62, 0.48, 0.27)); };
  const red = (x, z, R) => { // montón de red con sus corchos
    const n = fino ? 16 : 10, P = (i, j) => { const a = (i / n) * TAU, t = j / 5, q = R * t * (1 + 0.18 * sin(a * 3 + 1)); return [x + q * cos(a), 0.03 + 0.5 * R * (1 - t * t) * (1 + 0.25 * sin(a * 5 + j * 2)), z + q * sin(a)]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { O.quad('pl_color', P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), col(0.17, 0.2, 0.19), 0.85); const m = (p) => [p[0], p[1] + 0.014, p[2]]; tubo(O, 'pl_color', [m(P(i, j)), m(P(i + 1, j + 1))], 0.01, 3, col(0.42, 0.36, 0.24)); tubo(O, 'pl_color', [m(P(i + 1, j)), m(P(i, j + 1))], 0.01, 3, col(0.42, 0.36, 0.24)); }
    for (let i = 0; i < n; i += 2) { const p = P(i, 4); O.lathe('pl_color', p[0], p[1] + 0.05, p[2], [[0, -0.05], [0.07, 0], [0, 0.05]], 7, { color: col(0.72, 0.42, 0.18) }); }
  };
  // cada montón en su sistema: x corre a lo largo del muelle, para no invadir la calzada
  const monton = (i, fn) => O.at(CARGA[i][0], 0, CARGA[i][1], YAW_MUELLE, fn);
  monton(0, () => { barril(0, 0); barril(0.8, 0.15); barril(0.3, 0.8); barril(0.4, 0.3, 0.9, 0.9); rollo(-0.8, 0.5); });
  monton(1, () => { caja(0, 0, 0, 0.8, 0.2); caja(0.82, 0, 0.12, 0.62, -0.15); caja(0.05, 0.8, 0, 0.55, 0.5); rollo(-0.95, 0.1, 0, 0.34); });
  monton(2, () => { red(0, 0, 0.7); rollo(1.2, 0.15, 0, 0.32); barril(-1.05, 0, 0, 0.8); });
  monton(3, () => { red(-0.6, -0.2, 0.9); caja(0.5, 0, 0.8, 0.7, 0.3); caja(0.55, 0.7, 0.75, 0.48, 0.9); barril(0.8, -0.3); barril(1.3, 0.4, 0, 0.85); });
  monton(4, () => { caja(0, 0, 0, 0.72, 0.1); barril(0.8, 0.1, 0, 0.9); rollo(-0.7, 0.1, 0, 0.3); });
  // Jardinillo detrás del palacio: parterres con seto y flores
  for (const [x, z, w, d, g] of PARTERRES) O.at(x, 0, z, g, () => {
    for (const [px, pz, a, b] of [[0, d / 2, w, 0.3], [0, -d / 2, w, 0.3], [w / 2, 0, 0.3, d], [-w / 2, 0, 0.3, d]]) O.box('granitoL', px, 0, pz, a, 0.24, b, { bevel: 0.05 });
    O.box('tierra', 0, 0, 0, w, 0.16, d, { color: col(0.55, 0.45, 0.35) });
    const n = fino ? round(w * d * 5) : round(w * d * 2);
    for (let i = 0; i < n; i++) { const px = r(-w / 2 + 0.3, w / 2 - 0.3), pz = r(-d / 2 + 0.3, d / 2 - 0.3), s = r(0.14, 0.3), flor = i % 4 === 0; O.lathe('pl_color', px, 0.14, pz, [[s, 0], [s * 0.85, s * 0.7], [0, s * 1.1]], 6, { color: col(0.2 + r(0, 0.1), 0.34 + r(0, 0.14), 0.16) }); if (flor) for (let j = 0; j < 4; j++) O.lathe('pl_color', px + r(-s, s) * 0.6, 0.14 + s * 0.9, pz + r(-s, s) * 0.6, [[0, -0.04], [0.06, 0], [0, 0.04]], 5, { color: i % 8 ? col(0.85, 0.16, 0.14) : col(1, 0.86, 0.5) }); }
  });
  quiosco(ctx, ...QUIOSCO); columna(ctx, ...COLUMNA); buzon(O, ...BUZON);
}
// Quiosco modernista de hierro y cristal: flores y prensa
function quiosco({ O, fino }, x, z) {
  const r = dice(5), verde = col(0.16, 0.34, 0.27);
  O.at(x, 0, z, -0.45, () => {
    prisma(O, 'granitoL', 0, 0, 0, 1.75, 1.7, 0.16, 8);
    prisma(O, 'pl_laca', 0, 0.16, 0, 1.45, 1.45, 0.86, 8, verde);
    prisma(O, 'caoba', 0, 1.02, 0, 1.64, 1.64, 0.08, 8);
    prisma(O, 'cristal', 0, 1.1, 0, 1.08, 1.08, 1.55, 8, col(0.42, 0.36, 0.3), false);
    for (let i = 0; i < 8; i++) O.at(0, 0, 0, (i * PI) / 4, () => { for (const u of [-0.14, 0.14]) O.box('pl_laca', u, 1.1, 1.005, 0.028, 1.56, 0.02, { color: verde }); for (const y of [1.55, 2.02, 2.34]) O.box('pl_laca', 0, y, 1.008, 0.83, 0.028, 0.02, { color: verde }); O.box('caoba', 0, 1.52, 1.07, 0.76, 0.03, 0.14); if (i % 2 === 0) for (let j = 0; j < 6; j++) O.box('pl_color', -0.3 + j * 0.12, 1.55, 1.07, 0.09, 0.2 + 0.05 * ((i + j) % 3), 0.03, { color: [col(0.8, 0.2, 0.16), col(0.95, 0.88, 0.66), col(0.22, 0.4, 0.55), col(0.85, 0.62, 0.18)][(i / 2 + j) % 4] }); });
    for (let i = 0; i < 8; i++) {
      const a = PI / 8 + (i * PI) / 4, px = 1.42 * sin(a), pz = 1.42 * cos(a);
      tubo(O, 'pl_laca', [[px, 0.16, pz], [px, 2.72, pz]], 0.05, 6, verde);
      for (const s of [-1, 1]) O.at(0, 0, 0, (i * PI) / 4 + PI / 4, () => { tubo(O, 'pl_laca', [[s * 0.54, 2.15, 1.31], [s * 0.45, 2.45, 1.31], [s * 0.2, 2.64, 1.31], [0, 2.68, 1.31]], 0.022, 4, verde); });
      tubo(O, 'pl_laca', [[1.09 * sin(a), 1.1, 1.09 * cos(a)], [1.09 * sin(a), 2.68, 1.09 * cos(a)]], 0.04, 5, verde);
    }
    O.at(0, 0, 0, 0, () => { prisma(O, 'pl_laca', 0, 2.68, 0, 1.56, 1.56, 0.24, 8, verde); prisma(O, 'laton', 0, 2.92, 0, 1.64, 1.64, 0.05, 8); });
    // tejado de zinc en cuatro quiebros, marquesina festoneada y farolillo
    for (const [r0, r1, y, h] of [[1.9, 1.35, 2.95, 0.22], [1.35, 0.85, 3.17, 0.36], [0.85, 0.5, 3.53, 0.34], [0.5, 0.32, 3.87, 0.16]]) prisma(O, 'zincL', 0, y, 0, r0, r1, h, 8, 1.1);
    for (let i = 0; i < 8; i++) O.at(0, 0, 0, (i * PI) / 4, () => { for (let j = 0; j < 6; j++) { const u = -0.72 + j * 0.242, q = [[u, 2.95, 1.76], [u + 0.121, 2.78, 1.77], [u + 0.242, 2.95, 1.76], [u + 0.121, 2.95, 1.76]]; O.quad('pl_laca', ...q, j % 2 ? col(0.9, 0.8, 0.55) : verde); } const a = PI / 8; tubo(O, 'laton', [[1.9 * sin(a), 2.97, 1.9 * cos(a)], [1.35 * sin(a), 3.19, 1.35 * cos(a)], [0.85 * sin(a), 3.55, 0.85 * cos(a)], [0.32 * sin(a), 4.04, 0.32 * cos(a)]], 0.028, 4); });
    prisma(O, 'globo', 0, 4.03, 0, 0.22, 0.28, 0.4, 8, col(0.7, 0.6, 0.45), false); prisma(O, 'zincL', 0, 4.43, 0, 0.38, 0.06, 0.24, 8); O.lathe('laton', 0, 4.66, 0, [[0.05, 0], [0.09, 0.08], [0.02, 0.16], [0.015, 0.5], [0, 0.55]], 8);
    // cubos de flores y periódicos
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4, px = 1.92 * sin(a), pz = 1.92 * cos(a); if (i === 3) continue; O.lathe('pl_laca', px, 0.16 * (i % 2), pz, [[0.13, 0], [0.19, 0.42], [0.2, 0.44], [0.17, 0.42], [0, 0.4]], 10, { color: col(0.55, 0.6, 0.62) }); const tono = [col(0.85, 0.12, 0.14), col(1, 0.82, 0.86), col(1, 0.74, 0.2), col(0.66, 0.3, 0.7)][i % 4]; for (let j = 0; j < (fino ? 22 : 8); j++) { const fx = px + r(-0.19, 0.19), fz = pz + r(-0.19, 0.19), fy = 0.16 * (i % 2) + r(0.5, 0.78); tubo(O, 'pl_color', [[px, 0.4 + 0.16 * (i % 2), pz], [fx, fy, fz]], 0.008, 3, col(0.2, 0.4, 0.16)); O.lathe('pl_color', fx, fy, fz, [[0, -0.04], [0.065, 0.01], [0.03, 0.045], [0, 0.04]], 6, { color: tono }); } }
    for (const a of [-0.55, 0.55, PI - 0.4, PI + 0.4]) O.at(0, 0, 0, a, () => { for (let i = 0; i < 4; i++) O.box('papel', r(-0.03, 0.03), 1.1 + i * 0.022, 1.36, 0.46, 0.022, 0.32, { yaw: r(-0.1, 0.1), color: 0.95 + 0.1 * (i % 2) }); for (let l = 0; l < 4; l++) O.box('oscuroP', 0, 1.19, 1.26 + l * 0.055, l ? 0.34 : 0.4, 0.004, l ? 0.014 : 0.035); for (let i = -1; i <= 1; i++) { O.quad('papel', [i * 0.3 - 0.13, 0.34, 1.355], [i * 0.3 + 0.13, 0.34, 1.355], [i * 0.3 + 0.13, 0.82, 1.355], [i * 0.3 - 0.13, 0.82, 1.355], i ? 1 : 0.85); for (let l = 0; l < 5; l++) O.box('oscuroP', i * 0.3, 0.42 + l * 0.07, 1.358, l === 4 ? 0.2 : 0.17, l === 4 ? 0.04 : 0.014, 0.004); } });
  });
}
// Columna anunciadora con carteles pintados (inventados, sin marcas ni nombres)
function columna({ O, grupo, soltar }, x, z) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d'), r = dice(19);
  g.fillStyle = '#b9a47c'; g.fillRect(0, 0, 1024, 512);
  const cartel = (x0, y0, w, h, fondo, tinta, titulo, sub, dibujo) => { g.save(); g.translate(x0, y0); g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.strokeStyle = tinta; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); dibujo(w, h); g.fillStyle = tinta; g.textAlign = 'center'; const t = (s, f, y) => { g.font = `700 ${f}px "Times New Roman", serif`; const m = g.measureText(s).width; if (m > w - 30) g.font = `700 ${(f * (w - 30)) / m}px "Times New Roman", serif`; g.fillText(s, w / 2, y); }; t(titulo, 46, 62); t(sub, 26, h - 30); g.restore(); };
  const disco = (cx, cy, rr, k) => { g.fillStyle = k; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.fill(); };
  cartel(12, 14, 236, 330, '#e8d9ae', '#7a1620', 'GRAN FERIA', 'en el paseo · agosto', (w, h) => { disco(w / 2, 180, 76, '#d9603a'); g.fillStyle = '#7a1620'; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.fillRect(w / 2 - 2 + 62 * cos(a), 178 + 62 * sin(a), 5, 5); g.beginPath(); g.moveTo(w / 2, 180); g.lineTo(w / 2 + 70 * cos(a), 180 + 70 * sin(a)); g.lineWidth = 3; g.strokeStyle = '#f4e8c4'; g.stroke(); } g.fillRect(w / 2 - 6, 180, 12, 100); });
  cartel(266, 14, 236, 330, '#27486a', '#f1e3b8', 'BAÑOS DE MAR', 'temporada de verano', (w) => { disco(w / 2 + 40, 130, 34, '#f4cf6a'); g.fillStyle = '#4f86a0'; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(14, 200 + j * 24); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(14 + i * 26 - 13, 184 + j * 24, 14 + i * 26, 200 + j * 24); g.lineTo(w - 14, 296); g.lineTo(14, 296); g.fill(); } g.fillStyle = '#f1e3b8'; g.beginPath(); g.moveTo(60, 190); g.lineTo(100, 100); g.lineTo(104, 190); g.fill(); });
  cartel(520, 14, 236, 330, '#7c1c26', '#f3dfa8', 'TEATRO', 'función de gala', (w) => { disco(w / 2, 150, 40, '#f0d2b0'); g.fillStyle = '#1b1010'; g.beginPath(); g.ellipse(w / 2, 118, 62, 24, -0.2, 0, TAU); g.fill(); g.fillStyle = '#d9a441'; g.beginPath(); g.moveTo(w / 2, 188); g.lineTo(w / 2 + 70, 290); g.lineTo(w / 2 - 70, 290); g.fill(); });
  cartel(774, 14, 236, 330, '#d8c99a', '#20402e', 'CONCIERTO', 'banda municipal', (w) => { g.strokeStyle = '#8a5a20'; g.lineWidth = 16; g.beginPath(); g.arc(w / 2, 190, 62, 0.3, 5.4); g.stroke(); disco(w / 2 + 58, 160, 34, '#b8862c'); disco(w / 2 + 58, 160, 18, '#4a3010'); });
  for (let i = 0; i < 7; i++) cartel(14 + i * 144, 358, 128, 142, ['#efe4c2', '#c9863a', '#3c5a44', '#e8d9ae'][i % 4], i % 4 === 2 ? '#efe4c2' : '#3a1a10', ['AVISO', 'RIFA', 'REGATAS', 'BAILE'][i % 4], 'domingo', (w) => { for (let l = 0; l < 4; l++) { g.fillStyle = 'rgba(60,30,20,.55)'; g.fillRect(24, 76 + l * 12, w - 48 - r(0, 24), 4); } });
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new T.MeshStandardMaterial({ map: tex, roughness: 0.7 }), geo = new T.CylinderGeometry(0.62, 0.62, 2.35, 36, 1, true), m = new T.Mesh(geo, mat); m.position.set(x, 1.62, z); m.rotation.y = 0.6; m.castShadow = m.receiveShadow = true; grupo.add(m); soltar.push(tex, mat);
  O.lathe('hierro', x, 0, z, [[0.8, 0], [0.8, 0.12], [0.68, 0.18], [0.66, 0.42], [0.7, 0.45], [0.62, 0.46]], 24);
  O.lathe('hierro', x, 2.79, z, [[0.62, 0], [0.72, 0.05], [0.8, 0.16], [0.8, 0.22], [0.66, 0.26]], 24);
  O.lathe('zincL', x, 3.05, z, [[0.7, 0], [0.62, 0.24], [0.42, 0.46], [0.18, 0.6], [0.08, 0.66]], 24, { color: 1.15 });
  O.lathe('laton', x, 3.71, z, [[0.09, 0], [0.13, 0.1], [0.04, 0.18], [0.03, 0.4], [0, 0.46]], 10);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; O.lathe('laton', x + 0.77 * sin(a), 3.01, z + 0.77 * cos(a), [[0.03, 0], [0.04, 0.05], [0, 0.12]], 5); }
}
// Buzón de columna, verde oscuro, sin rótulos
function buzon(O, x, z) {
  const v = col(0.14, 0.27, 0.2);
  O.lathe('pl_laca', x, 0, z, [[0.3, 0], [0.3, 0.1], [0.24, 0.16], [0.23, 1.18], [0.26, 1.22], [0.23, 1.26], [0.23, 1.38], [0.31, 1.4], [0.31, 1.46], [0.2, 1.58], [0.06, 1.65], [0.05, 1.71], [0, 1.74]], 18, { color: v });
  O.box('laton', x, 1.02, z + 0.23, 0.26, 0.07, 0.03, { bevel: 0.01 }); O.box('oscuroP', x, 1.04, z + 0.247, 0.19, 0.025, 0.004);
}

// ---------- Barcos ----------
// Casco por cuadernas. L eslora (+z proa), B manga, H obra muerta, q calado
function casco(O, L, B, H, q, { fondo, costado, franja, regala, cubierta, abierto = false, n = 14 }) {
  const sec = (i) => { const t = i / n, z = -L / 2 + L * t, b = (B / 2) * max(0.02, sin(PI * min(0.97, 0.1 + 0.9 * t)) ** 0.6 * (t > 0.96 ? 0.3 : 1)), s = H + 0.55 * H * (2 * t - 1) ** 2, p = q * sin(PI * min(0.93, 0.07 + t * 0.93)) ** 0.4; return [[0, -p, z], [b * 0.72, -p * 0.55, z], [b * 0.96, 0.03, z], [b, s * 0.62, z], [b * 1.03, s, z]]; };
  const S = Array.from({ length: n + 1 }, (_, i) => sec(i)), m = ([x, y, z]) => [-x, y, z], COL = [fondo, fondo, costado, franja];
  for (let i = 0; i < n; i++) { const a = S[i], b = S[i + 1];
    for (let j = 0; j < 4; j++) { O.quad('pl_laca', b[j], a[j], a[j + 1], b[j + 1], COL[j]); O.quad('pl_laca', m(a[j]), m(b[j]), m(b[j + 1]), m(a[j + 1]), COL[j]); if (abierto) { O.quad('nogal', a[j], b[j], b[j + 1], a[j + 1], 1.1, 0.7); O.quad('nogal', m(b[j]), m(a[j]), m(a[j + 1]), m(b[j + 1]), 1.1, 0.7); } }
    for (const e of [1, -1]) tubo(O, 'pl_laca', [[a[4][0] * e, a[4][1], a[4][2]], [b[4][0] * e, b[4][1], b[4][2]]], 0.06, 5, regala);
    if (!abierto) { const d = (p) => [p[0] * 0.95, p[1] - 0.22, p[2]]; O.quad('nogal', m(d(a[4])), m(d(b[4])), d(b[4]), d(a[4]), cubierta, 0.9); O.quad('pl_laca', a[4], d(a[4]), d(b[4]), b[4], franja, 0.7); O.quad('pl_laca', m(b[4]), m(d(b[4])), m(d(a[4])), m(a[4]), franja, 0.7); }
  }
  for (const [i, s] of [[0, -1], [n, 1]]) for (let j = 0; j < 4; j++) { const a = S[i][j], b = S[i][j + 1]; s < 0 ? O.quad('pl_laca', a, m(a), m(b), b, COL[j]) : O.quad('pl_laca', m(a), a, b, m(b), COL[j]); }
  return S;
}
function barcos(ctx) {
  const { grupo, reloj, fino } = ctx, cabo = col(0.62, 0.5, 0.3), yawC = atan2(UC[0], UC[1]);
  const flota = (x, z, yaw, fase, fn) => { const g = malla(ctx, fn, grupo); g.position.set(x, AGUA, z); g.rotation.y = yaw; reloj.push((t) => { g.position.y = AGUA + 0.05 * sin(t * 1.1 + fase); g.rotation.z = 0.025 * sin(t * 0.83 + fase); g.rotation.x = 0.012 * sin(t * 0.61 + fase * 2); }); return g; };
  // Falucho con la vela latina recogida en la entena
  const fa = muelle(14.5, -4.6);
  flota(fa[0], fa[1], yawC, 0.3, (O) => {
    const L = 10.6;
    casco(O, L, 3.2, 0.95, 0.8, { fondo: col(0.5, 0.12, 0.1), costado: col(0.95, 0.9, 0.78), franja: col(0.1, 0.24, 0.42), regala: col(0.9, 0.62, 0.18), cubierta: col(1.25, 1.1, 0.9), n: fino ? 18 : 10 });
    // palo inclinado a proa y entena cruzada, con la vela aferrada
    tubo(O, 'nogal', [[0, 0.5, 0.4], [0, 6.9, 1.5]], 0.16, 8, 1.3, 0.09);
    const A = [0.22, 2.2, 6.0], Bp = [0.22, 10.2, -3.6], en = (t) => [A[0], A[1] + (Bp[1] - A[1]) * t + 0.18 * sin(PI * t), A[2] + (Bp[2] - A[2]) * t];
    tubo(O, 'nogal', Array.from({ length: 9 }, (_, i) => en(i / 8)), 0.075, 6, 1.4, 0.05);
    const vela = Array.from({ length: 25 }, (_, i) => { const t = 0.06 + (0.86 * i) / 24, p = en(t); return [p[0], p[1] - 0.17 - 0.04 * abs(sin(i * 1.3)), p[2]]; });
    for (let i = 0; i < 24; i++) tubo(O, 'pl_color', [vela[i], vela[i + 1]], 0.13 + 0.09 * sin((PI * i) / 24) + (i % 3 ? 0.02 : -0.02), 8, col(0.98, 0.9, 0.72));
    for (let i = 2; i < 24; i += 3) tubo(O, 'pl_color', [[vela[i][0], vela[i][1] + 0.3, vela[i][2]], [vela[i][0], vela[i][1] - 0.21, vela[i][2]]], 0.028, 4, cabo);
    for (const p of [[[0, 6.9, 1.5], [0, 1.5, 5.2]], [[0, 6.9, 1.5], [1.5, 0.95, -1.2]], [[0, 6.9, 1.5], [-1.5, 0.95, -1.2]], [Bp, [0, 1.25, -5.2]], [en(0.5), [-1.2, 0.95, -2.4]]]) tubo(O, 'pl_color', comba(p[0], p[1], 0.08, 6), 0.022, 4, cabo);
    // botalón, timón, escotillas y aparejo en cubierta
    tubo(O, 'nogal', [[0, 1.2, 4.6], [0, 1.9, 7.1]], 0.07, 6, 1.3, 0.04);
    O.box('pl_laca', 0, -0.5, -L / 2 - 0.12, 0.12, 1.9, 0.34, { color: col(0.1, 0.24, 0.42) }); tubo(O, 'nogal', [[0, 1.4, -L / 2 - 0.1], [0, 1.52, -L / 2 + 1.1]], 0.05, 5, 1.4);
    O.box('nogal', 0, 0.68, -1.2, 1.3, 0.34, 1.5, { bevel: 0.05, color: 1.4 }); O.box('nogal', 0, 0.7, 2.2, 0.9, 0.24, 0.9, { bevel: 0.04, color: 1.2 });
    for (const [x, z] of [[-0.8, -3], [0.75, -3.2], [-0.7, 1]]) O.lathe('nogal', x, 0.72, z, [[0.2, 0], [0.26, 0.28], [0.2, 0.56], [0, 0.56]], 10, { color: 1.3 });
    tubo(O, 'nogal', [[0, 6.85, 1.5], [0, 7.7, 1.64]], 0.03, 5, 1.2); O.quad('pl_laca', [0, 7.7, 1.64], [0, 7.45, 1.6], [0, 7.55, 0.7], [0, 7.62, 0.7], col(0.7, 0.08, 0.1)); O.quad('pl_laca', [0, 7.62, 0.7], [0, 7.55, 0.7], [0, 7.45, 1.6], [0, 7.7, 1.64], col(0.7, 0.08, 0.1));
    prisma(O, 'globo', 0, 1.55, -L / 2 + 0.25, 0.09, 0.14, 0.26, 6, col(0.8, 0.7, 0.5)); prisma(O, 'hierro', 0, 1.81, -L / 2 + 0.25, 0.16, 0.02, 0.14, 6); tubo(O, 'hierro', [[0, 0.9, -L / 2 + 0.25], [0, 1.55, -L / 2 + 0.25]], 0.025, 4);
  });
  // Bote de remos junto a la escalerilla
  const bo = muelle(34, -2.4);
  flota(bo[0], bo[1], yawC + 0.14, 2.1, (O) => {
    casco(O, 4.2, 1.6, 0.48, 0.32, { fondo: col(0.16, 0.3, 0.2), costado: col(0.2, 0.4, 0.3), franja: col(0.95, 0.9, 0.78), regala: col(0.6, 0.35, 0.16), cubierta: 1, abierto: true, n: 12 });
    for (const z of [-1.1, 0.05, 1.05]) O.box('nogal', 0, 0.26, z, 1.36 - abs(z) * 0.2, 0.06, 0.24, { bevel: 0.01, color: 1.5 });
    for (const s of [-1, 1]) { tubo(O, 'nogal', [[s * 0.16, 0.4, -1.5], [s * 0.42, 0.44, 0.9]], 0.03, 5, 1.6); O.box('nogal', s * 0.47, 0.42, 1.2, 0.14, 0.03, 0.62, { yaw: s * 0.11, color: 1.6 }); }
  });
  // Lancha de vapor con su chimenea y un toldo
  const lx = -23.5, lz = -53.2, lyaw = yawC + PI;
  flota(lx, lz, lyaw, 4, (O) => {
    casco(O, 7.4, 2.3, 0.7, 0.6, { fondo: col(0.42, 0.1, 0.08), costado: col(0.1, 0.11, 0.13), franja: col(0.78, 0.6, 0.24), regala: col(0.85, 0.65, 0.3), cubierta: col(1.3, 1.1, 0.9), n: 14 });
    O.box('caoba', 0, 0.45, -1.3, 1.45, 0.75, 1.9, { bevel: 0.08 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) O.box('cristal', s * 0.73, 0.75, -1.9 + i * 0.6, 0.02, 0.3, 0.4, { color: 0.85 });
    O.box('pl_laca', 0, 1.2, -1.3, 1.65, 0.07, 2.2, { bevel: 0.02, color: col(0.95, 0.9, 0.78) });
    O.lathe('pl_laca', 0, 0.5, 0.7, [[0.36, 0], [0.36, 0.3], [0.21, 0.36], [0.2, 1.7], [0.21, 1.72]], 14, { color: col(0.08, 0.08, 0.09) }); O.lathe('laton', 0, 1.85, 0.7, [[0.21, 0], [0.23, 0.03], [0.23, 0.16], [0.21, 0.19]], 14); O.lathe('pl_laca', 0, 2.2, 0.7, [[0.2, 0], [0.24, 0.12], [0.2, 0.14], [0.16, 0.02], [0, 0.02]], 14, { color: col(0.08, 0.08, 0.09) });
    for (const s of [-1, 1]) O.lathe('pl_laca', s * 0.55, 0.5, 1.5, [[0.09, 0], [0.09, 0.4], [0.17, 0.55], [0.19, 0.6], [0, 0.55]], 10, { color: col(0.75, 0.6, 0.3) });
    tubo(O, 'nogal', [[0, 0.6, 2.6], [0, 2.9, 2.6]], 0.04, 5, 1.3); prisma(O, 'globo', 0, 2.9, 2.6, 0.06, 0.1, 0.18, 6, col(0.8, 0.7, 0.5));
    for (let i = -2; i <= 2; i++) if (i) O.lathe('pl_laca', 1.16, 0.34, i * 1.05, [[0, -0.2], [0.11, -0.16], [0.12, 0.16], [0, 0.2]], 8, { color: col(0.5, 0.38, 0.22) });
  });
  // Humo de la chimenea: nubecillas que suben y se deshacen
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const g = cv.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(0.6, 'rgba(255,255,255,.22)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }
  const tex = new T.CanvasTexture(cv); ctx.soltar.push(tex);
  const cx = lx + sin(lyaw) * 0.7, cz = lz + cos(lyaw) * 0.7, nubes = Array.from({ length: 7 }, (_, i) => { const m = new T.SpriteMaterial({ map: tex, color: 0x8d8aa0, transparent: true, depthWrite: false }), s = new T.Sprite(m); ctx.soltar.push(m); grupo.add(s); return s; });
  reloj.push((t) => nubes.forEach((s, i) => { const u = (t * 0.13 + i / 7) % 1; s.position.set(cx + u * u * 3.2, AGUA + 2.35 + u * 3.6, cz + u * 0.9); s.scale.setScalar(0.35 + u * 1.7); s.material.opacity = 0.5 * sin(PI * min(1, u * 1.15)) * (1 - u * 0.5); }));
  // Amarras a los norays
  malla(ctx, (O) => {
    const amarra = (n, p, caida) => tubo(O, 'pl_color', comba([n[0], 0.3, n[1]], p, caida, 12), 0.04, 5, cabo);
    const en = (x, z, yaw, lz2, lx2, y) => [x + cos(yaw) * lx2 + sin(yaw) * lz2, AGUA + y, z - sin(yaw) * lx2 + cos(yaw) * lz2];
    amarra(NORAYS[1], en(fa[0], fa[1], yawC, -4.2, 1.2, 1.25), 0.5); amarra(NORAYS[2], en(fa[0], fa[1], yawC, 4.2, 1.1, 1.3), 0.6); amarra(NORAYS[4], en(bo[0], bo[1], yawC + 0.14, 1.6, 0.45, 0.55), 0.35);
  }, grupo);
}

// ---------- Mástiles, banderas y gallardetes ----------
function mastiles(ctx) {
  const { O } = ctx, ROJO = col(0.7, 0.05, 0.07), ORO = col(1, 0.72, 0.1), H = [9.6, 11, 9.6];
  const pano = (x, y, z, w, h, nx, ny, color) => { // paño por celdas; uv.x = distancia al asta
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u0 = i / nx, u1 = (i + 1) / nx, v0 = j / ny, v1 = (j + 1) / ny, P = (u, v) => [x + u * w, y + v * h, z]; O.quad('pl_bandera', P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), color((u0 + u1) / 2, (v0 + v1) / 2), 1, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
  };
  MASTILES.forEach(([x, z], i) => {
    const h = H[i];
    prisma(O, 'granitoL', x, 0, z, 0.55, 0.45, 0.45, 8); O.lathe('hierro', x, 0.45, z, [[0.2, 0], [0.22, 0.08], [0.12, 0.2], [0.11, 0.5]], 10);
    O.lathe('pl_laca', x, 0.9, z, [[0.1, 0], [0.085, h * 0.5], [0.05, h - 0.9]], 10, { color: col(0.95, 0.9, 0.8) }); O.lathe('laton', x, h, z, [[0.07, 0], [0.13, 0.11], [0.06, 0.22], [0.02, 0.4], [0, 0.46]], 10);
    // bandera rojigualda con un escudo simplificado (interpretación)
    pano(x + 0.07, h - 1.75, z, 2.4, 1.6, 16, 16, (u, v) => { const dx = (u - 0.34) * 2.4, dy = (v - 0.5) * 1.6; if (abs(dx) < 0.19 && abs(dy) < 0.24 - (dy < -0.1 ? abs(dx) * 0.5 : 0)) return dx * dy > 0 ? col(0.75, 0.08, 0.1) : col(0.96, 0.92, 0.8); if (abs(dx) < 0.17 && dy > 0.2 && dy < 0.36) return col(0.8, 0.5, 0.08); return v > 0.25 && v < 0.75 ? ORO : ROJO; });
    tubo(O, 'pl_color', [[x + 0.07, 1.2, z], [x + 0.07, h - 0.1, z]], 0.012, 4, col(0.75, 0.66, 0.45));
  });
  // Guirnaldas de gallardetes carmesí entre los mástiles
  for (let i = 0; i + 1 < MASTILES.length; i++) {
    const [a, b] = [MASTILES[i], MASTILES[i + 1]], pts = comba([a[0], 6.2, a[1]], [b[0], 6.2, b[1]], 0.75, 14);
    tubo(O, 'pl_color', pts, 0.015, 4, col(0.7, 0.6, 0.4));
    for (let j = 0; j < 14; j += 1) { const p = pts[j], q = pts[j + 1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.62, (p[2] + q[2]) / 2]; O.quad('pl_bandera', q, p, m, m, j % 2 ? col(0.55, 0.04, 0.12) : col(0.66, 0.07, 0.1), 1, [[0.1, 0], [0.1, 0], [0.45, 1], [0.45, 1]]); }
  }
}

// ---------- Vehículos (solo en marcha) ----------
// Rueda de radios en el plano YZ, con el eje en X y centrada en el origen; se gira con rotation.x
function rueda(ctx, R, radios, ancho, color, n = 26) {
  if (basto) n = 14;
  const O = new Obra(), goma = col(0.09, 0.08, 0.09), P = (x, r, a) => [x, r * sin(a), r * cos(a)];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, b = ((i + 1) / n) * TAU;
    for (const [r0, r1, w, k] of [[R - 0.04, R, ancho / 2, goma], [R - 0.1, R - 0.04, ancho / 2 - 0.012, color]]) {
      O.quad('pl_laca', P(-w, r1, a), P(w, r1, a), P(w, r1, b), P(-w, r1, b), k);
      O.quad('pl_laca', P(w, r0, a), P(-w, r0, a), P(-w, r0, b), P(w, r0, b), k);
      O.quad('pl_laca', P(w, r0, a), P(w, r0, b), P(w, r1, b), P(w, r1, a), k);
      O.quad('pl_laca', P(-w, r0, b), P(-w, r0, a), P(-w, r1, a), P(-w, r1, b), k);
    }
  }
  for (let i = 0; i < radios; i++) { const a = (i / radios) * TAU; tubo(O, 'pl_laca', [P(0, 0.07, a), P(0, R - 0.085, a)], 0.028, 5, color, 0.018); }
  tubo(O, 'pl_laca', [[-0.11, 0, 0], [0.11, 0, 0]], 0.1, 12, color);
  for (const s of [-1, 1]) { tubo(O, 'pl_laca', [[s * 0.11, 0, 0], [s * 0.16, 0, 0]], 0.065, 10, col(0.95, 0.68, 0.24), 0.03); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, b = ((i + 1) / 10) * TAU, q = [P(s * 0.11, 0, 0), P(s * 0.11, 0.1, a), P(s * 0.11, 0.1, b), P(s * 0.11, 0.1, b)]; O.quad('pl_laca', ...(s > 0 ? [q[0], q[2], q[1], q[1]] : [q[0], q[1], q[2], q[2]]), color); } }
  const g = new T.Group(); O.meshes(ctx.mats, g); const m = g.children[0]; m.userData.radio = R; return m;
}
// Silueta [z,y] (polígono) extruida a lo ancho, con cantos
function costados(O, mat, perfil, w, color) {
  const V = perfil.map(([z, y]) => new T.Vector2(z, y)); if (T.ShapeUtils.area(V) < 0) V.reverse();
  for (const t of T.ShapeUtils.triangulateShape(V, [])) { const p = t.map((i) => V[i]), giro = (p[1].x - p[0].x) * (p[2].y - p[0].y) - (p[1].y - p[0].y) * (p[2].x - p[0].x); if (giro < 0) p.reverse(); for (const s of [1, -1]) { const q = p.map((v) => [(s * w) / 2, v.y, v.x]); s < 0 ? O.quad(mat, q[0], q[1], q[2], q[2], color) : O.quad(mat, q[0], q[2], q[1], q[1], color); } }
  for (let i = 0; i < V.length; i++) { const a = V[i], b = V[(i + 1) % V.length]; O.quad(mat, [-w / 2, a.y, a.x], [w / 2, a.y, a.x], [w / 2, b.y, b.x], [-w / 2, b.y, b.x], color); }
}
const farolito = (O, x, y, z) => { prisma(O, 'pl_laca', x, y - 0.04, z, 0.05, 0.09, 0.04, 4, col(0.95, 0.68, 0.24)); prisma(O, 'globo', x, y, z, 0.075, 0.11, 0.2, 4, col(0.8, 0.68, 0.46), false); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + PI / 4; tubo(O, 'laton', [[x + 0.078 * sin(a), y, z + 0.078 * cos(a)], [x + 0.115 * sin(a), y + 0.2, z + 0.115 * cos(a)]], 0.012, 4); } prisma(O, 'laton', x, y + 0.2, z, 0.15, 0.03, 0.09, 4); O.lathe('laton', x, y + 0.29, z, [[0.03, 0], [0.045, 0.04], [0, 0.09]], 6); };
function registra(ctx, propio) { materiales(ctx.mats, ctx.uT); basto = !ctx.fino; if (!propio) ctx.grupo.userData.vehiculosMontaje = true; }

// Berlina abierta (landó) negra y granate. Mira a +Z; origen en el suelo entre las ruedas.
export function creaCoche(ctx, propio = false) {
  registra(ctx, propio);
  const negro = col(0.07, 0.065, 0.08), grana = col(0.46, 0.05, 0.09), oro = col(0.95, 0.68, 0.24), grupo = new T.Group(), ruedas = [];
  malla(ctx, (O) => {
    // caja de la carroza: curva inferior en cuello de cisne
    const caja = [[-1.45, 1.55], [-1.36, 1.13], [-1.12, 0.84], [-0.7, 0.68], [0.42, 0.68], [0.66, 0.86], [0.72, 1.2], [0.42, 1.24], [0.3, 1.08], [-0.42, 1.08], [-0.62, 1.34], [-0.9, 1.55]];
    costados(O, 'pl_laca', caja, 1.28, grana);
    for (const s of [-1, 1]) {
      const x = s * 0.648; tubo(O, 'pl_laca', [...caja, caja[0]].map(([z, y]) => [x, y, z]), 0.022, 4, oro);
      // portezuela negra con su filete
      O.quad('pl_laca', ...(s > 0 ? [[x + 0.006, 0.76, 0.27], [x + 0.006, 0.76, -0.4], [x + 0.006, 1.03, -0.4], [x + 0.006, 1.03, 0.27]] : [[x - 0.006, 0.76, -0.4], [x - 0.006, 0.76, 0.27], [x - 0.006, 1.03, 0.27], [x - 0.006, 1.03, -0.4]]), negro);
      tubo(O, 'laton', [[x * 1.02, 0.76, -0.4], [x * 1.02, 1.03, -0.4], [x * 1.02, 1.03, 0.27], [x * 1.02, 0.76, 0.27], [x * 1.02, 0.76, -0.4]], 0.01, 4); O.box('laton', x * 1.03, 0.93, 0.18, 0.02, 0.025, 0.09);
      // guardabarros
      for (const [zc, yc, r, a0, a1] of [[-0.98, 0.74, 0.85, 0.35, 2.7], [1.02, 0.54, 0.64, 0.7, 2.55]]) for (let i = 0; i < 10; i++) { const a = a0 + ((a1 - a0) * i) / 10, b = a0 + ((a1 - a0) * (i + 1)) / 10, P = (xx, g, rr) => [s * xx, yc + rr * sin(g), zc + rr * cos(g)]; const q = [P(0.66, a, r), P(0.95, a, r), P(0.95, b, r), P(0.66, b, r)]; O.quad('pl_laca', ...q, negro); O.quad('pl_laca', q[3], q[2], q[1], q[0], negro); }
      // ballestas y estribo
      tubo(O, 'hierro', [[s * 0.55, 0.62, -1.45], [s * 0.55, 0.74, -0.98], [s * 0.55, 0.62, -0.5]], 0.03, 5); tubo(O, 'hierro', [[s * 0.55, 0.45, 0.65], [s * 0.55, 0.58, 1.02], [s * 0.55, 0.45, 1.38]], 0.026, 5);
      O.box('hierro', s * 0.74, 0.4, -0.06, 0.2, 0.035, 0.46); tubo(O, 'hierro', [[s * 0.74, 0.42, -0.06], [s * 0.6, 0.7, -0.06]], 0.018, 4);
      // lanza del tiro
      tubo(O, 'pl_laca', [[s * 0.4, 0.55, 1.05], [s * 0.45, 0.82, 1.9], [s * 0.47, 1.05, 2.8], [s * 0.46, 1.1, 3.55]], 0.038, 6, grana); O.lathe('laton', s * 0.46, 1.1, 3.55, [[0, -0.05], [0.055, 0], [0, 0.05]], 8);
      farolito(O, s * 0.76, 1.42, 0.82); tubo(O, 'hierro', [[s * 0.62, 1.15, 0.72], [s * 0.76, 1.3, 0.82], [s * 0.76, 1.4, 0.82]], 0.018, 4);
    }
    for (const [z, y] of [[-0.98, 0.74], [1.02, 0.54]]) tubo(O, 'hierro', [[-0.78, y, z], [0.78, y, z]], 0.045, 8);
    O.box('pl_laca', 0, 0.56, 0.95, 0.5, 0.2, 0.5, { bevel: 0.04, color: negro });
    // asientos de terciopelo y capota plegada
    O.box('terciopelo', 0, 1.02, -0.82, 1.12, 0.22, 0.46, { bevel: 0.08 }); O.box('terciopelo', 0, 1.2, -1.1, 1.12, 0.5, 0.14, { bevel: 0.06 }); O.box('terciopelo', 0, 0.98, 0.3, 1.1, 0.18, 0.3, { bevel: 0.06 });
    for (let i = 0; i < 4; i++) tubo(O, 'pl_laca', Array.from({ length: 9 }, (_, j) => { const a = (j / 8) * PI; return [-0.7 * cos(a), 1.5 + (0.12 + i * 0.07) * sin(a), -1.34 - i * 0.075 + 0.1 * i * sin(a)]; }), 0.065 - i * 0.006, 6, negro);
    // pescante del cochero, salpicadero y petate
    O.box('pl_laca', 0, 1.2, 0.72, 0.9, 0.22, 0.46, { bevel: 0.03, color: negro }); O.box('terciopelo', 0, 1.42, 0.72, 0.86, 0.11, 0.42, { bevel: 0.04 }); O.box('pl_laca', 0, 1.53, 0.52, 0.86, 0.22, 0.06, { bevel: 0.02, color: negro });
    O.box('pl_laca', 0, 0.9, 1.12, 0.95, 0.07, 0.42, { color: negro }); costados(O, 'pl_laca', [[1.3, 0.9], [1.5, 1.32], [1.44, 1.34], [1.22, 0.94]], 0.95, negro); tubo(O, 'laton', [[-0.47, 1.34, 1.48], [0.47, 1.34, 1.48]], 0.018, 5);
  }, grupo);
  for (const [z, R, n] of [[-0.98, 0.74, 14], [1.02, 0.54, 12]]) for (const s of [-1, 1]) { const m = rueda(ctx, R, n, 0.075, grana); m.position.set(s * 0.8, R, z); grupo.add(m); ruedas.push(m); }
  return { grupo, ruedas, asientoCochero: [0, 1.53, 0.72], tiro: [0, 0, 2.75], largo: 5.0 };
}
// Automóvil abierto de época, genérico
export function creaAuto(ctx, propio = false) {
  registra(ctx, propio);
  const verde = col(0.07, 0.22, 0.17), negro = col(0.07, 0.065, 0.08), laton = col(0.95, 0.68, 0.24), grupo = new T.Group(), ruedas = [];
  malla(ctx, (O) => {
    O.box('pl_laca', 0, 0.5, 0, 0.9, 0.12, 2.9, { bevel: 0.02, color: negro });
    // capó redondeado y radiador de latón
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI, b = ((i + 1) / 10) * PI, P = (g, z, k) => [-0.38 * k * cos(g), 0.86 + 0.28 * k * sin(g), z]; O.quad('pl_laca', P(a, 1.38, 0.92), P(a, 0.55, 1.08), P(b, 0.55, 1.08), P(b, 1.38, 0.92), verde); O.quad('pl_laca', P(b, 1.44, 1), P(a, 1.44, 1), [0, 0.86, 1.44], [0, 0.86, 1.44], col(0.14, 0.12, 0.1)); tubo(O, 'laton', [P(a, 1.44, 1), P(b, 1.44, 1)], 0.04, 6); }
    O.box('pl_laca', 0, 0.6, 0.96, 0.72, 0.28, 0.84, { color: verde }); O.box('laton', 0, 0.6, 1.42, 0.7, 0.28, 0.07, { bevel: 0.02 }); for (let i = -4; i <= 4; i++) O.box('oscuroP', i * 0.065, 0.63, 1.458, 0.022, 0.36, 0.01);
    O.lathe('laton', 0, 1.15, 1.42, [[0.035, 0], [0.06, 0.05], [0.03, 0.08], [0, 0.1]], 8);
    for (const z of [0.7, 0.95, 1.2]) tubo(O, 'laton', Array.from({ length: 9 }, (_, j) => [-0.41 * cos((j / 8) * PI), 0.86 + 0.305 * sin((j / 8) * PI), z]), 0.008, 4);
    // salpicadero, carrocería abierta con dos bancos de cuero
    O.box('caoba', 0, 0.62, 0.52, 1.18, 0.62, 0.09, { bevel: 0.02 });
    const lado = [[-1.45, 1.22], [-1.38, 0.72], [-1.2, 0.6], [0.48, 0.6], [0.48, 0.96], [0.15, 0.96], [-0.02, 0.8], [-0.28, 0.94], [-0.5, 1.12], [-0.75, 1.12], [-0.9, 0.98], [-1.02, 1.22]];
    for (const s of [-1, 1]) { O.at(s * 0.59, 0, 0, 0, () => { costados(O, 'pl_laca', lado, 0.05, verde); tubo(O, 'laton', [...lado, lado[0]].map(([z, y]) => [s * 0.03, y, z]), 0.014, 4); }); }
    O.box('pl_laca', 0, 0.62, -1.4, 1.14, 0.56, 0.08, { bevel: 0.03, color: verde }); O.box('pl_laca', 0, 0.6, -0.5, 1.14, 0.05, 2, { color: negro });
    for (const z of [-1.08, -0.16]) { O.box('cuero', 0, 0.78, z, 1.08, 0.2, 0.44, { bevel: 0.07 }); O.box('cuero', 0, 0.96, z - 0.24, 1.08, 0.42, 0.13, { bevel: 0.06 }); for (let i = -3; i <= 3; i++) tubo(O, 'cuero', [[i * 0.15, 0.99, z - 0.17], [i * 0.15, 1.33, z - 0.17]], 0.014, 4, 0.7); }
    // volante, columna y palancas (conductor a la derecha)
    tubo(O, 'hierro', [[-0.3, 0.7, 0.5], [-0.3, 1.2, 0.2]], 0.028, 6);
    const V = (a, r) => [-0.3 + r * cos(a), 1.2 + r * sin(a) * 0.5, 0.2 + r * sin(a) * 0.82];
    tubo(O, 'caoba', Array.from({ length: 17 }, (_, i) => V((i / 16) * TAU, 0.21)), 0.024, 6); for (let i = 0; i < 4; i++) tubo(O, 'laton', [V(0, 0), V((i * PI) / 2 + 0.6, 0.2)], 0.012, 4);
    tubo(O, 'laton', [[-0.66, 0.55, 0.05], [-0.68, 1.02, -0.02]], 0.018, 5);
    // parabrisas con marco de latón
    for (const s of [-1, 1]) tubo(O, 'laton', [[s * 0.55, 1.22, 0.53], [s * 0.55, 1.74, 0.45]], 0.022, 5);
    tubo(O, 'laton', [[-0.55, 1.74, 0.45], [0.55, 1.74, 0.45]], 0.022, 5); tubo(O, 'laton', [[-0.55, 1.32, 0.515], [0.55, 1.32, 0.515]], 0.022, 5);
    for (const s of [-1, 1]) {
      // aletas: arco sobre cada rueda y estribo
      for (const [zc, a0, a1] of [[1.12, 0.25, 2.75], [-1.02, 0.35, 2.9]]) for (let i = 0; i < 12; i++) { const a = a0 + ((a1 - a0) * i) / 12, b = a0 + ((a1 - a0) * (i + 1)) / 12, P = (x, g) => [s * x, 0.45 + 0.56 * sin(g), zc + 0.56 * cos(g)], q = [P(0.56, a), P(0.86, a), P(0.86, b), P(0.56, b)]; O.quad('pl_laca', ...q, negro); O.quad('pl_laca', q[3], q[2], q[1], q[0], negro); tubo(O, 'pl_laca', [P(0.86, a), P(0.86, b)], 0.018, 4, verde); }
      O.box('pl_laca', s * 0.71, 0.44, 0.05, 0.3, 0.05, 1.2, { color: negro }); O.box('laton', s * 0.86, 0.46, 0.05, 0.02, 0.02, 1.2);
      // faros delanteros de latón
      tubo(O, 'laton', [[s * 0.5, 0.98, 1.3], [s * 0.5, 0.98, 1.5]], 0.07, 12, 1, 0.12); tubo(O, 'globo', [[s * 0.5, 0.98, 1.495], [s * 0.5, 0.98, 1.515]], 0.095, 12, col(0.85, 0.76, 0.56)); tubo(O, 'hierro', [[s * 0.4, 0.6, 1.36], [s * 0.5, 0.9, 1.4]], 0.02, 4);
      farolito(O, s * 0.66, 1.08, 0.52);
    }
    for (const z of [1.12, -1.02]) tubo(O, 'hierro', [[-0.74, 0.45, z], [0.74, 0.45, z]], 0.035, 8);
    O.box('cuero', 0, 0.62, -1.56, 0.8, 0.32, 0.26, { bevel: 0.06 }); tubo(O, 'hierro', [[0, 0.56, 1.45], [0, 0.56, 1.66], [0.12, 0.5, 1.66]], 0.016, 4);
  }, grupo);
  for (const z of [1.12, -1.02]) for (const s of [-1, 1]) { const m = rueda(ctx, 0.45, 12, 0.1, col(0.8, 0.6, 0.3), 22); m.position.set(s * 0.74, 0.45, z); grupo.add(m); ruedas.push(m); }
  return { grupo, ruedas, asientoCochero: [-0.3, 0.98, -0.16], tiro: [0, 0, 1.7], largo: 3.3 };
}
// Movimiento provisional: desaparece en cuanto el montaje crea sus propios vehículos.
function paseo(ctx) {
  const { grupo, reloj } = ctx, ruta = new Camino(rutaCoche, true), v = 2.4;
  [creaCoche(ctx, true), creaAuto(ctx, true)].forEach((veh, i) => {
    grupo.add(veh.grupo);
    reloj.push((t) => { veh.grupo.visible = !grupo.userData.vehiculosMontaje; if (!veh.grupo.visible) return; const s = t * v + ruta.largo * (i ? 0.62 : 0.955); veh.grupo.rotation.y = ruta.en(s, veh.grupo.position); for (const r of veh.ruedas) r.rotation.x = (s / r.userData.radio) % TAU; });
    reloj.at(-1)(0);
  });
}

export function construir(ctx) {
  materiales(ctx.mats, ctx.uT); _b2 = {}; basto = !ctx.fino;
  terreno(ctx); tallar(ctx); mobiliario(ctx); barcos(ctx); mastiles(ctx); paseo(ctx);
}
