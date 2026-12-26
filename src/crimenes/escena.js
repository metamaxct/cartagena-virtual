// La mesa, la luz y el libro como objeto. Convierte los pliegos (listas de cartulinas) en mallas.
import * as THREE from '../../vendor/three.module.js';
import { PAG, giroHoja, pliego } from './plegado.js';
import { Pincel, lienzo, azar } from './papel.js';
import { nube, cerro, castillo, vecina, farola } from './decorado.js';
import { crearVela } from './vela.js';
const GRUESO = 0.2, TAPA = 0.05, VUELO = 0.06;

function tela(c, r, color = true) { const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t; }
function cubierta() { // tapa azul marino con el título en papel y una ventana troquelada
  const W = PAG.w + VUELO, D = PAG.d + VUELO * 2, p = new Pincel([0, W, -D / 2, D / 2], 440, 5), O = '#c9a35a'; p.caja(0, -D / 2, W, D, '#1b2740', 0); p.aguada('#33466b', 14, 0.35); p.aguada('#0c1220', 12, 0.4);
  const r = azar(3), x = p.x; for (let i = 0; i < 5200; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.1)'; x.fillRect(r() * p.c.width, r() * p.c.height, 1 + r() * 5, 1); }
  p.caja(0, -D / 2, 0.17, D, '#111a2d', 0.008); const a = 0.27, b = W - 0.11, c = D / 2 - 0.11; p.raya([[a, -c], [b, -c], [b, c], [a, c], [a, -c]], O, 0.014); p.raya([[a + 0.04, -c + 0.04], [b - 0.04, -c + 0.04], [b - 0.04, c - 0.04], [a + 0.04, c - 0.04], [a + 0.04, -c + 0.04]], O, 0.005);
  const m = (a + b) / 2; p.letra('CRÍMENES', m, 0.79, 0.27, '#ecd9ac', { peso: 'bold', ancho: 1.72 }); p.letra('DE CARTAGENA', m, 0.56, 0.155, '#ecd9ac', { peso: 'bold', ancho: 1.72 }); p.raya([[m - 0.3, 0.46], [m + 0.3, 0.46]], O, 0.007);
  const ven = [['M', m - 0.74, -0.86], ['L', m - 0.74, -0.06], ['C', m - 0.74, 0.44, m + 0.74, 0.44, m + 0.74, -0.06], ['L', m + 0.74, -0.86], ['Z']]; p.rec(ven, '#39445f', 0); x.save(); p.traza(x, ven); x.clip();
  p.en(m, -0.86, 0.42, (q) => { q.disco(0.9, 2.35, 0.24, 0.24, '#f3dfa8', 0.012); nube(q, -0.7, 2.2, 1.3, '#6a728b'); nube(q, 1.1, 2.05, 1, '#58617c'); cerro(q, [[-1.9, 1.5], [-1, 1.85], [0, 1.5], [0.9, 1.65], [1.9, 1.4]], '#2c3650'); castillo(q, -1.0, 1.78, 0.9, '#1d253a', true); vecina(q, -1.85, -1.05, 1.3, '#6b6a78', 1, true); vecina(q, -1.0, -0.42, 1.55, '#85776a', 2, true); vecina(q, 0.45, 1.0, 1.45, '#7a6f6b', 3, true); vecina(q, 1.05, 1.85, 1.25, '#5e6677', 0, true); q.rec([[-0.42, 0], [-0.12, 1.0], [0.12, 1.0], [0.45, 0]], '#8f8169', 0.01); q.en(0.56, 0, 1.25, (g) => farola(g, 0.8)); q.rec([['M', -0.09, 0.2], ['L', -0.05, 0.62], ['Q', 0, 0.7, 0.05, 0.62], ['L', 0.09, 0.2], ['Z']], '#171219', 0.014); q.disco(0, 0.73, 0.05, 0.06, '#171219', 0.01); q.rec([[-0.08, 0.77], [0.08, 0.77], [0.045, 0.79], [0.04, 0.88], [-0.04, 0.88], [-0.045, 0.79]], '#171219', 0.006); }); x.restore();
  p.traza(x, ven); x.strokeStyle = O; x.lineWidth = 7; x.stroke(); p.traza(x, ven); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; x.stroke(); p.letra('Libro desplegable', m, -1.05, 0.085, O, { peso: 'italic' }); p.acaba(0); return p.c;
}
function cantos() { const c = lienzo(64, 256), x = c.getContext('2d'), r = azar(9); for (let y = 0; y < 256; y += 2) { const v = 190 + r() * 45; x.fillStyle = `rgb(${v},${v * 0.91 | 0},${v * 0.72 | 0})`; x.fillRect(0, y, 64, 2); if (r() < 0.25) { x.fillStyle = 'rgba(60,40,20,.35)'; x.fillRect(0, y, 64, 1); } } return c; }

/** Fibra del papel en relieve: con la luz rasante de la vela se nota */
function fibra(r) { const n = 256, c = lienzo(n, n), x = c.getContext('2d'), az = azar(77), h = new Float32Array(n * n), d = x.createImageData(n, n); for (let i = 0; i < 2600; i++) { const a = az() * 6.3, l = 3 + az() * 14, k = az() - 0.45; let px = az() * n, py = az() * n; for (let j = 0; j < l; j++) { h[((py | 0) + n) % n * n + ((px | 0) + n) % n] += k; px += Math.cos(a); py += Math.sin(a); } } const H = (i, j) => { let s = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) s += h[((j + b + n) % n) * n + (i + a + n) % n]; return s / 5; }; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4; d.data[o] = 128 + (H(i - 1, j) - H(i + 1, j)) * 46; d.data[o + 1] = 128 + (H(i, j + 1) - H(i, j - 1)) * 46; d.data[o + 2] = 255; d.data[o + 3] = 255; } x.putImageData(d, 0, 0); const t = tela(c, r, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

export function crearEscena(canvas, { movil }) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.75 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const s = new THREE.Scene(); s.background = new THREE.Color('#050304'); s.fog = new THREE.Fog('#050304', 11, 24); const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 60), ppu = movil ? 300 : 460, suelo = -GRUESO - TAPA;
  // una sola luz de verdad: la llama. Lo demás es el poco rebote que devuelve la habitación
  s.add(new THREE.HemisphereLight('#6d7690', '#7a4a28', 0.62)); const vela = crearVela(r, s, { suelo, movil });
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.MeshStandardMaterial({ color: '#7d6047', roughness: 0.6 })); mesa.rotation.x = -Math.PI / 2; mesa.position.set(0.3, suelo, 0.4); mesa.receiveShadow = true; s.add(mesa);
  const listo = Promise.all(['color', 'relieve', 'brillo'].map((n) => new THREE.TextureLoader().loadAsync(`./assets/crimenes/mesa-${n}.webp`))).then(([c, n, b]) => { for (const t of [c, n, b]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(4, 4); t.anisotropy = r.capabilities.getMaxAnisotropy(); } c.colorSpace = THREE.SRGBColorSpace; Object.assign(mesa.material, { map: c, normalMap: n, roughnessMap: b, roughness: 1 }); mesa.material.color.set('#fff'); mesa.material.normalScale.set(0.9, 0.9); mesa.material.needsUpdate = true; }).catch(() => {});
  const papelN = fibra(r);
  // el libro: dos bloques de hojas con su tapa. El izquierdo gira con la cubierta.
  const mc = new THREE.MeshStandardMaterial({ map: tela(cantos(), r), roughness: 0.95 }), azul = new THREE.MeshStandardMaterial({ color: '#1b2740', roughness: 0.75 }), frente = new THREE.MeshStandardMaterial({ map: tela(cubierta(), r), roughness: 0.72 });
  const bloque = (lado) => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(PAG.w - 0.012, GRUESO - 0.004, PAG.d - 0.012), mc); b.position.set(lado * PAG.w / 2, -GRUESO / 2 - 0.004, 0); const t = new THREE.Mesh(new THREE.BoxGeometry(PAG.w + VUELO, TAPA, PAG.d + VUELO * 2), azul); t.position.set(lado * (PAG.w + VUELO) / 2, -GRUESO - TAPA / 2, 0); for (const o of [b, t]) { o.castShadow = o.receiveShadow = true; g.add(o); } s.add(g); return g; };
  bloque(1); const izq = bloque(-1), cara = new THREE.Mesh(new THREE.PlaneGeometry(PAG.w + VUELO, PAG.d + VUELO * 2), frente); { const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)); cara.quaternion.setFromRotationMatrix(m); } cara.position.set(-(PAG.w + VUELO) / 2, -GRUESO - TAPA - 0.002, 0); cara.receiveShadow = true; izq.add(cara);
  const lomo = new THREE.Mesh(new THREE.BoxGeometry(0.05, GRUESO * 2 + TAPA * 2, PAG.d + VUELO * 2), azul); lomo.position.set(-0.03, 0, 0); lomo.castShadow = true; s.add(lomo);

  let caso = null, n = 0; const cache = new Map(), base = new THREE.Matrix4(), M = new THREE.Matrix4(), vx = new THREE.Vector3(), vy = new THREE.Vector3(), vz = new THREE.Vector3();
  const reverso = (m) => { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb = vec3(.5,.39,.26);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if(!gl_FrontFacing) totalEmissiveRadiance *= 0.;'); }; return m; };
  function material(p, corte) { const m = new THREE.MeshStandardMaterial({ map: tela(p.c, r), roughness: 0.92, side: THREE.DoubleSide }); if (corte) m.alphaTest = 0.5; if (p.brillo) { m.emissiveMap = tela(p.brillo, r); m.emissive = new THREE.Color('#ffb866'); m.emissiveIntensity = 0.85; } return reverso(m); }
  function monta(k) {
    if (cache.has(k)) return cache.get(k); const P = caso.pliegos[k](), g = new THREE.Group(), mats = new Map(), mallas = []; let i = 1;
    for (const q of P.piezas) {
      let m, rl = q.r; if (q.liso) { m = mats.get(q.liso) || new THREE.MeshStandardMaterial({ color: q.liso, roughness: 1, side: THREE.DoubleSide }); mats.set(q.liso, m); }
      else { rl = q.lienzo.r; m = mats.get(q.lienzo.clave); if (!m) { const p = new Pincel(rl, ppu, i++ + k * 40); q.lienzo.arte(p); p.acaba(0.009); m = material(p, true); mats.set(q.lienzo.clave, m); } }
      const [x0, x1, y0, y1] = q.r, geo = new THREE.BufferGeometry(), u = (x) => (x - rl[0]) / (rl[1] - rl[0]), v = (y) => (y - rl[2]) / (rl[3] - rl[2]); geo.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0], 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([u(x0), v(y0), u(x1), v(y0), u(x1), v(y1), u(x0), v(y1)], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
      const o = new THREE.Mesh(geo, m); o.matrixAutoUpdate = false; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.userData = { q, gesto: q.gesto }; g.add(o); mallas.push(o);
    }
    const hojas = [-1, 1].map((lado) => { const rr = lado < 0 ? [-PAG.w, 0, -PAG.d / 2, PAG.d / 2] : [0, PAG.w, -PAG.d / 2, PAG.d / 2], p = new Pincel(rr, ppu, 900 + k * 2 + lado); (lado < 0 ? P.pag.izq : P.pag.der)(p); p.acaba(0); const o = new THREE.Mesh(new THREE.PlaneGeometry(PAG.w, PAG.d), new THREE.MeshStandardMaterial({ map: tela(p.c, r), roughness: 0.9, normalMap: papelN, normalScale: new THREE.Vector2(0.55, 0.55) })); o.geometry.translate(lado * PAG.w / 2, 0, 0); o.matrixAutoUpdate = false; o.receiveShadow = true; o.castShadow = true; o.userData = { hoja: lado }; g.add(o); return o; });
    g.matrixAutoUpdate = false; s.add(g); const e = { P, g, mallas, hojas, v: Object.fromEntries(P.gestos.map((x) => [x.id, 0])) }; cache.set(k, e); return e;
  }
  const marco = (o, m) => { vx.set(...m.ex); vy.set(...m.ey); vz.crossVectors(vx, vy).normalize(); o.matrix.makeBasis(vx, vy, vz).setPosition(...m.o); o.matrixWorldNeedsUpdate = true; };
  function coloca(paso) {
    izq.rotation.z = -(Math.PI - giroHoja(0, paso)); { const t = giroHoja(0, paso) / 2, R = 0.03 + (GRUESO + TAPA) * Math.sin(t); lomo.rotation.z = t; lomo.position.set(-Math.cos(t) * R, -Math.sin(t) * R, 0); } // el lomo se acuesta sobre la mesa al abrir
    for (let k = 0; k < n; k++) { const { media, giro } = pliego(k, paso), visto = media > 0.004; if (!visto && !cache.has(k)) continue; const c = visto ? monta(k) : cache.get(k); c.g.visible = visto; if (!visto) continue; const e = { media, v: c.v }; for (const o of c.mallas) { const q = o.userData.q; marco(o, q.marco(e)); if (q.fulgor) o.material.emissiveIntensity = q.fulgor(c.v[q.gesto] ?? 0, c.v); if (q.oculta) o.visible = c.v[q.gesto] > (q.oculta === true ? 0.04 : q.oculta); } c.hojas.forEach((h, i) => { const l = i ? 1 : -1, si = Math.sin(media), co = Math.cos(media); marco(h, { o: [0, 0, 0], ex: [si, l * co, 0], ey: [0, 0, -1] }); }); c.g.matrix.copy(base.makeRotationZ(giro)); c.g.matrixWorldNeedsUpdate = true; }
  }
  function tira(i) { const c = cache.get(i); s.remove(c.g); c.g.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.emissiveMap?.dispose(); o.material.dispose(); } }); cache.delete(i); }
  function olvida(k) { for (const i of [...cache.keys()]) if (Math.abs(i - k) > 1) tira(i); }
  /** Cambia el caso: suelta los pliegos del anterior */
  function usa(c) { for (const i of [...cache.keys()]) tira(i); caso = c; n = c.pliegos.length; }
  return { r, s, cam, monta, coloca, olvida, usa, cache, vela, listo, tapa: cara, THREE };
}
