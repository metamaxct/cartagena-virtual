// Lo que comparten las maquetas con revelado de fotografía: montaje, focos de color, fuego, puntos de luz, rótulos y gente.
import * as T from '../../vendor/three.module.js';
import { unpack } from './piezas.js';
import { Obra, dice } from './obra.js';
import { elenco } from './elenco.js';
import { kit, prototipos, REPETIDAS } from './palacio-kit.js';
import { painted } from './pintura.js';
import { modo } from './foto-materiales.js';
const { sin, cos, max, min, hypot, atan2, floor, PI } = Math, TAU = 2 * PI;
const respiro = () => new Promise((r) => setTimeout(r, 0));
export const suave = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- montaje ----------
// escala: la obra entera se levanta en metros y se reduce al final (el visor trabaja con la medida ya reducida)
// receta: { semilla, recursos, focos(nivel), materiales(uT), brillo, fases: [fn(A)], construir(ctx), sonidos(dato), dato, luz, ficha, vistas, capa: { texto, quita }, ... lo demás pasa al visor }
export async function maqueta(op, receta) {
  const luces = receta.focos?.(op.nivel); painted.foto = luces || receta.escala ? { ...modo, ...(luces ? { focos: new Focos(luces) } : {}), escala: receta.escala } : modo;
  try { return await montar(op, receta, painted.foto.focos); } finally { painted.foto = null; }
}
async function montar({ nivel, leer, avisar }, R, focos) {
  const uT = { value: R.empieza ?? 6 }, escena = new T.Group(), soltar = [], rnd = dice(R.semilla), ligera = nivel === 'ligera', lod = { alta: 1, media: 0.62, ligera: 0.36 }[nivel], det = { alta: 1, media: 0.7, ligera: 0.4 }[nivel];
  avisar('Desembalando las figuras…'); const tallas = prototipos();
  for (const u of R.recursos) { for (const [k, l] of unpack(await leer(u))) if (!tallas.has(k) && (!R.sirve || R.sirve(k))) tallas.set(k, l); await respiro(); }
  // La talla fina de las imágenes solo se baja en calidad media y alta: se antepone a los niveles del paquete normal
  for (const u of ligera ? [] : R.finos || []) { for (const [k, l] of unpack(await leer(u))) tallas.set(k, [l[0], ...(tallas.get(k) || [])]); await respiro(); }
  R.tallas?.(tallas);
  avisar(R.levanta || 'Levantando la maqueta…'); const mats = R.materiales(uT); for (const [k, v] of Object.entries(R.brillo || {})) mats[k].emissiveIntensity *= v;
  const O = new Obra(), RO = new Obra(), piezas = {}, pc = {}, capa = { R: RO, piezas: pc, k: kit(RO, pc, det, R.semilla + 1), g: new T.Group() }, A = { O, k: kit(O, piezas, det, R.semilla), piezas, capa, rnd, det, fino: !ligera, ligera, group: escena, nivel, mats, focos, soltar, uT, cartel: cartelero(escena, soltar), molde: (n, ...f) => tallas.set(n, f.map(molde)) };
  A.pon = (n, x, y, z, yaw = 0, s = 1, sy = s, sz = s) => A.k.poner(n, x, y, z, yaw, s, sy, sz);
  let techada = true; Obra.sencilla = ligera; try { for (const f of R.fases) { f(A); await respiro(); } Obra.junta(O, RO); O.meshes(mats, escena); RO.meshes(mats, capa.g); escena.add(capa.g); } finally { Obra.sencilla = false; }
  const lim = R.lod?.[nivel] || { alta: [4.2, 12, 27], media: [3.6, 10, 22], ligera: [8, 20, 46] }[nivel], todos = [];
  const juego = (donde = escena, uPaso, mas = {}) => { const e = elenco({ ...mas, tallas, escena: donde, uT, lod, rnd, uPaso, metal: R.metal ?? true, limites: lim, pueblo: (k) => /^(w_|s_(?!hachote|romano))/.test(k), seda: (k) => (/^(w_g_|n_[afmrspcbt]|r_rom|r_ofi|y_(?!pen|may))/.test(k) ? 0.12 : /^[sw]_/.test(k) ? 0.45 : 0.8) }); todos.push(e); return e; };
  const E = juego(), Ec = juego(capa.g), repite = (e, l) => { for (const [k, m] of Object.entries(l)) { if (!tallas.has(k)) { console.warn('sin talla', k); continue; } const o = R.piezas?.[k] || {}, d = o.lim || REPETIDAS[k]?.[1] || [9, 30]; e.repetir(k, m, mats[o.mat || 'libre'], ligera ? d.map((v) => v * 0.6) : d, { radio: o.radio || 1.2, sombra: o.sombra ?? true, alto: o.alto || 0 }); } };
  const dato = R.dato || {}, S = await R.construir({ dato, A, E, Ec, juego, tallas, mats, escena, uT, nivel, lod, rnd, soltar, avisar, respiro, focos, ligera, det });
  repite(E, piezas); repite(Ec, pc);
  const frustum = new T.Frustum(), mv = new T.Matrix4(), esc = R.escala || 1, reduce = new T.Matrix4().makeScale(esc, esc, esc), ojo = { position: new T.Vector3(), fov: 36 }; escena.scale.setScalar(esc);
  return {
    sonidos: R.sonidos(dato), get tiempo() { return uT.value; }, escena, vistas: R.vistas, ficha: R.ficha, capas: { cubierta: capa }, actores: todos.flatMap((e) => e.actores), bandadas: todos.flatMap((e) => e.bandadas), andantes: Object.assign({}, ...todos.map((e) => e.andantes)), quietos: Object.assign({}, ...todos.map((e) => e.quietos)), focos,
    macizo: (x, z) => R.macizo(x, z, techada), salas: {}, ponTecho(v) { techada = v; capa.g.visible = v; S.ponTecho?.(v); }, ...(R.capa ? { boton: R.capa } : {}), limites: R.limites, radio: R.radio, silueta: R.silueta, centro: new T.Vector3(...R.centro), ...(R.extra || {}), dato, partes: S,
    antesDeReflejar: S.antesDeReflejar,
    actualiza(dt, c) { const t = (uT.value += dt); mv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); if (esc !== 1) { mv.multiply(reduce); ojo.position.copy(c.position).divideScalar(esc); ojo.fov = c.fov; c = ojo; } frustum.setFromProjectionMatrix(mv); S.actualiza?.(t, c, frustum, dt); for (const e of todos) if (e.mira ? e.mira(c) : e !== Ec || techada) e.actualiza(t, c, frustum); },
    dispose() { for (const e of todos) e.dispose(); for (const m of new Set(Object.values(mats))) m.dispose?.(); for (const s of soltar) s.dispose?.(); escena.traverse((o) => { if (o.isMesh || o.isPoints) o.geometry.dispose(); }); },
  };
}
export function molde(fn) { const O = new Obra(), g = new T.Group(); fn(O); O.meshes({ x: { userData: {} } }, g); return g.children[0].geometry; }
export const cuadro = (O, mat, x0, x1, z0, z1, y, c = 1, ao = 1) => O.quad(mat, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c, ao, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]);

// ---------- focos de color ----------
// Lista de luces sencillas que todos los materiales suman en su sombreador
export class Focos {
  constructor(n) { this.n = n; this.lista = []; this.uFocoP = { value: Array.from({ length: n }, () => new T.Vector4(0, -900, 0, 1)) }; this.uFocoC = { value: Array.from({ length: n }, () => new T.Vector3()) }; }
  pon(hex, fuerza, x, y, z, alcance = 16) { const i = this.lista.length; if (i >= this.n) return -1; const c = new T.Color(hex); this.lista.push({ c, fuerza }); this.uFocoP.value[i].set(x, y, z, alcance); this.uFocoC.value[i].set(c.r, c.g, c.b).multiplyScalar(fuerza); return i; }
  brilla(i, k) { if (i < 0) return; const { c, fuerza } = this.lista[i]; this.uFocoC.value[i].set(c.r, c.g, c.b).multiplyScalar(fuerza * k); }
}

// ---------- rótulos que dan su propia luz ----------
export function cartelero(group, soltar) {
  return (t, w, h, x, y, z, yaw, { tinta = '#f4ead0', fondo, k = 0.4, borde, fuente = '"Trajan Pro", "Cinzel", "Times New Roman", serif', peso = 700, cara } = {}) => {
    const c = document.createElement('canvas'); c.width = min(1024, max(256, round2(w * 150))); c.height = max(32, Math.round((c.width * h) / w)); const g = c.getContext('2d'); if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height); } if (borde) { g.strokeStyle = borde; g.lineWidth = c.height * 0.05; g.strokeRect(g.lineWidth, g.lineWidth, c.width - 2 * g.lineWidth, c.height - 2 * g.lineWidth); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const l = Array.isArray(t) ? t : [t]; g.fillStyle = tinta; l.forEach((s, i) => { let f = (c.height / l.length) * 0.72; g.font = `${peso} ${f}px ${fuente}`; const m = g.measureText(s).width; if (m > c.width * 0.94) { f *= (c.width * 0.94) / m; g.font = `${peso} ${f}px ${fuente}`; } g.fillText(s, c.width / 2, ((i + 0.52) * c.height) / l.length); });
    const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; const mat = cara || new T.MeshBasicMaterial({ map: m, transparent: !fondo, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); mat.color.setScalar(k); const q = new T.Mesh(new T.PlaneGeometry(w, h), mat); q.position.set(x, y, z); q.rotation.y = yaw; q.userData.k = k; group.add(q); soltar.push(m, mat); return q;
  };
}
const round2 = (v) => 2 ** Math.round(Math.log2(v));

// ---------- puntos de luz: bombillas, estrellas de móvil, ventanas lejanas ----------
const tamPunto = (p) => { p.onBeforeRender = (r) => { const t = r.getRenderTarget(); p.material.uniforms.uAlto.value = (t ? t.height : r.domElement.height) * 0.5; }; p.frustumCulled = false; return p; };
export function bombillas(lista, { radio = 0.035, k = 9, minimo = 1.6 } = {}) { // lista: [x, y, z, hex, tamaño?]
  const g = new T.BufferGeometry(), c = new T.Color(); g.setAttribute('position', new T.Float32BufferAttribute(lista.flatMap((p) => p.slice(0, 3)), 3)); g.setAttribute('aCol', new T.Float32BufferAttribute(lista.flatMap((p) => { c.set(p[3]); return [c.r * k, c.g * k, c.b * k, p[4] ?? 1]; }), 4));
  const m = new T.ShaderMaterial({ uniforms: { uAlto: { value: 500 } }, depthWrite: true, vertexShader: `attribute vec4 aCol; varying vec3 vC; uniform float uAlto; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; float s=${(radio * 2).toFixed(4)}*aCol.w*projectionMatrix[1][1]*uAlto/-p.z; vC=aCol.rgb*min(1.,s*s/${(minimo * minimo).toFixed(2)}+.08); gl_PointSize=max(${minimo.toFixed(2)},s); }`, fragmentShader: 'varying vec3 vC; void main(){ vec2 q=gl_PointCoord-.5; if(dot(q,q)>.25) discard; gl_FragColor=vec4(vC,1.); }' });
  return tamPunto(new T.Points(g, m));
}

// ---------- fuego ----------
export class Fuego { // fuentes: [x, y, z, tamaño]
  constructor(fuentes, { n = 46, semilla = 5, k = 1 } = {}) {
    const r = dice(semilla), p = [], a = []; for (const [x, y, z, s = 1] of fuentes) for (let i = 0; i < n; i++) { p.push(x, y, z); a.push(r(), r(0, TAU), r() ** 0.6, s); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aF', new T.Float32BufferAttribute(a, 4));
    this.u = { uT: { value: 0 }, uK: { value: k }, uAlto: { value: 500 } };
    this.m = tamPunto(new T.Points(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute vec4 aF; uniform float uT, uK, uAlto; varying vec2 vF; void main(){ float v=fract(uT*(.95+.5*aF.x)+aF.x*17.), s=aF.w*mix(.35,1.,uK), r=.24*s*aF.z*(1.-.55*v); vec3 p=position+vec3(cos(aF.y)*r+.10*s*v*sin(uT*5.3+aF.y*3.), s*(1.55*v*(1.15-.55*aF.z)), sin(aF.y)*r+.10*s*v*sin(uT*4.1+aF.y*2.+1.)); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=uK<.01?vec4(2.,2.,2.,1.):projectionMatrix*q; vF=vec2(v,aF.z); gl_PointSize=.44*s*(1.-.75*v)*projectionMatrix[1][1]*uAlto/-q.z; }`, fragmentShader: 'varying vec2 vF; uniform float uK; void main(){ vec2 q=gl_PointCoord-.5; float d=exp(-dot(q,q)*17.)*smoothstep(.5,.3,length(q)); vec3 c=mix(vec3(1.5,.82,.28),vec3(1.1,.20,.02),smoothstep(.1,.8,vF.x+vF.y*.25)); gl_FragColor=vec4(c*d*(1.-vF.x)*.62*uK,1.); }' })));
  }
  actualiza(t, k = 1) { this.u.uT.value = t; this.u.uK.value = k; }
  dispose() { this.m.material.dispose(); }
}
export const parpadeo = (t, f = 0) => 0.86 + 0.09 * sin(t * 11.3 + f) + 0.07 * sin(t * 17.9 + 2.3 * f) + 0.05 * sin(t * 29.7 + f);

// ---------- caminos ----------
// Vuelta cerrada con esquinas redondeadas; en(s, donde) pone x y z y devuelve el rumbo. lado: separación del eje
export function vuelta(pts, radio = 3) {
  const P = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], u = (p) => { const l = hypot(p[0] - b[0], p[1] - b[1]), k = min(radio, l * 0.48) / l; return [b[0] + (p[0] - b[0]) * k, b[1] + (p[1] - b[1]) * k]; }, p = u(a), q = u(c); for (let j = 0; j <= 8; j++) { const t = j / 8, v = 1 - t; P.push([v * v * p[0] + 2 * v * t * b[0] + t * t * q[0], v * v * p[1] + 2 * v * t * b[1] + t * t * q[1]]); } }
  const S = [0]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; S.push(S[i] + hypot(b[0] - a[0], b[1] - a[1])); } const L = S.at(-1);
  const en = (s, d, lado = 0) => { s = ((s % L) + L) % L; let a = 0, b = P.length; while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? (a = m) : (b = m); } const p = P[a], q = P[(a + 1) % P.length], l = S[a + 1] - S[a] || 1, t = (s - S[a]) / l, ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; d.x = p[0] + ux * l * t - uz * lado; d.z = p[1] + uz * l * t + ux * lado; return atan2(ux, uz); };
  return { L, en, fila: (lado) => ({ L, en: (s, d) => en(s, d, lado) }) };
}

// ---------- lámpara con sombra ----------
// Conos muy abiertos que miran al suelo; las sombras se renuevan por turno
export function lamparas(escena, nivel) {
  const l = []; let turno = 0;
  return {
    pon(hex, fuerza, x, y, z, { hacia = [x, 0, z], cono = 1.22, lejos = 34, tam = nivel === 'alta' ? 2048 : 1024, borde = 1, radio = 3 } = {}) { const s = new T.SpotLight(hex, fuerza, 0, cono, borde, 2); s.position.set(x, y, z); s.target.position.set(...hacia); s.castShadow = true; s.shadow.mapSize.setScalar(tam); s.shadow.camera.near = 0.9; s.shadow.camera.far = lejos; s.shadow.bias = -0.0022; s.shadow.normalBias = 0.055; s.shadow.radius = radio; s.shadow.autoUpdate = false; s.shadow.needsUpdate = true; escena.add(s, s.target); l.push(s); return s; },
    actualiza() { if (l.length) l[turno++ % l.length].shadow.needsUpdate = true; },
  };
}

// ---------- más allá del tablero ----------
// Aparece al meterse en la maqueta y se deshace al alejarse
export function afueras(escena, dibuja, mats, { borde: [x0, x1, z0, z1], alto = 34, dentro = [12, 22], choca = () => 1 }) {
  const uFunde = { value: 1 }, calle = { uFunde, uFar: { value: [new T.Vector3(0, -900, 0)] }, n: 1 }, O = new Obra(), g = new T.Group(), M = {}, uvs = { vertexHead: 'varying vec2 vPl;', vertexBody: 'vPl=uv;' }, K = 1.634, c = (h) => new T.Color(h).multiplyScalar(K);
  const F = (hex, op = {}) => painted({ color: c(hex), strokes: 0.4, tone: 0.4, bump: 0.6, calle, ...op });
  Object.assign(M, { fondoS: F(0x75726c, { rough: 0.9 }), fondoV: F(0xffffff, { strokes: 1.4, tone: 0.8, bump: 1.6, rough: 0.9, side: T.DoubleSide }), fondoL: F(0xffffff, { rough: 0.7 }), fondoC: F(0xffffff, { grime: 0.4, rough: 0.8, ...uvs, key: 'fondoC', fragmentHead: 'varying vec2 vPl; float azar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }', fragmentColor: `
    { vec2 p=vPl, id=vec2(floor(p.x/3.),floor(p.y/3.05)), f=vec2(fract(p.x/3.)*3.-1.5,fract(p.y/3.05)*3.05); float s=azar(id+floor(base.rg*31.)), hueco=step(abs(f.x),.72)*step(.55,f.y)*step(f.y,2.3); base*=1.-.3*smoothstep(.1,.0,f.y); if(hueco>.5){ float per=step(2.3-1.6*azar(id+3.),f.y); base=mix(vec3(.05,.07,.09),vec3(.42,.40,.36),per); gRug=mix(.15,.7,per); if(s>${(mats.umbralLuz ?? 0.72).toFixed(3)}&&per<.5) gEmi=mix(vec3(1.,.62,.3),vec3(.8,.9,1.),step(.8,azar(id+8.)))*(.12+.4*azar(id+2.))*${(mats.fuerzaLuz ?? 1).toFixed(2)}; } }` }) });
  dibuja(O, M, F); O.meshes({ ...mats, ...M }, g); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); escena.add(g);
  const ve = ({ x, y, z }) => { let k = (1 - suave(...dentro, hypot(max(0, x - x1, x0 - x), max(0, z - z1, z0 - z)))) * (1 - suave(alto, alto + 14, y)); k *= choca(x, y, z); uFunde.value = k; g.visible = k > 0.002; return k; };
  return { g, uFunde, ve, dispose() { for (const m of Object.values(M)) m.dispose(); } };
}
export const uno = (rnd, l) => l[floor(rnd() * l.length * 0.9999)]; void cos;
