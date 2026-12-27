// La tela del teatro: un solo sombreador que proyecta los recortes y la mano desde la luz que mueve quien mira.
// Coordenadas de escena: y de -1 a 1, el agua en `mar`, x crece a la derecha.
const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 centro, luz, foco; uniform vec3 fondo, pluma, quilla; uniform float escala, t, brillo, faro, niebla, temblor, mar, oleaje, bajo, sumergida, telon, dia;
uniform sampler2D pieza0, pieza1, pieza2, pieza3, manoA, manoB, claro;
uniform vec4 caja[4], giro[4]; // recortes: x, ancho, base, fuerza · ángulo, distancia a la tela, borrosidad, alto/ancho
uniform vec4 pose, garra;      // mano que sube: x, y, alto, fuerza · garra que entra por la izquierda
uniform vec2 giroA, giroB;     // espejo (1 o -1) y ángulo de cada mano: pueden entrar por cualquier lado
uniform float suelo;           // 1: bajo la línea hay suelo opaco en vez de agua
uniform vec4 llama[8];         // luces pequeñas: x, y, fuerza, tamaño
uniform vec3 cuadro, cuadroG;  // casilla anterior, siguiente y mezcla
uniform float blanda, blandaG;
uniform float corte;           // por debajo de esta altura la mano queda tapada (dentro del pozo)
uniform vec4 coro; uniform vec3 palmeo; // público que aplaude: separación, base, alto, fuerza · cuadro, quietud (1: manos abiertas y quietas), borrosidad
out vec4 sal;
float azar(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + 1.), f.x), f.y); }
float humo(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * ruido(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
// recorte de cartón apoyado en su base; se emborrona al separarse de la tela
float carton(sampler2D s, vec2 p, vec4 c, vec4 g) {
  if (c.w < .01) return 0.; p.x = luz.x + (p.x - luz.x) / g.y; p -= c.xz; float co = cos(g.x), se = sin(g.x); p = vec2(co * p.x + se * p.y, co * p.y - se * p.x);
  bool sube = g.w < 0.; g.w = abs(g.w); vec2 tam = vec2(c.y, abs(c.y) * g.w), u = vec2(p.x / tam.x + .5, 1. - p.y / tam.y); if (suelo < .5 && g.w < .6 && u.y > .985 && u.y < 1. + .09 / tam.y) u.y = .985;  // el cartón sigue un poco bajo el agua: con oleaje no se ve el corte
  if (sube) u.y = max(u.y, .04);  // la cuerda del cubo sigue hacia arriba
  if (c.y > 3.59) u.y = clamp(u.y, .03, .955);  // los decorados que envuelven (galería, bodega) siguen fuera del cuadro: en vertical tampoco se ve el corte
  if (u.x < -.02 || u.x > 1.02 || u.y < -.02 || u.y > 1.02) return 0.;
  vec2 e = g.z / tam; float v = 0., nivel = log2(1. + g.z / abs(tam.x) * 1400.);
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.047; vec2 q = u + vec2(cos(a), sin(a)) * e; vec2 d = step(vec2(0), q) * step(q, vec2(1)); v += textureLod(s, q, nivel).r * d.x * d.y; }
  return v / 6. * c.w;
}
// una casilla del atlas guarda la distancia al borde de la mano: el mismo dibujo vale nítido o difuso
float casilla(sampler2D s, vec2 u, float n, vec2 rej) { n = floor(n + .5); vec2 c = vec2(mod(n, rej.x), floor(n / rej.x)); return textureLod(s, (c + clamp(u, .006, .994)) / rej, 0.).r; }
float dist(sampler2D s, vec2 u, vec3 q, vec2 rej) { return mix(casilla(s, u, q.x, rej), casilla(s, u, q.y, rej), q.z) - .5; }
vec2 gira(vec2 p, vec2 g) { float co = cos(g.y), se = sin(g.y); return vec2((co * p.x + se * p.y) * g.x, co * p.y - se * p.x); }
float mano(vec2 p) {
  if (pose.w < .01) return 0.; vec2 q = gira(p - pose.xy, giroA) / pose.z, u = vec2(q.x + .5, 1. - q.y);
  float lado = smoothstep(-.02, .06, u.x) * smoothstep(1.02, .94, u.x); if (u.y < 0.) return 0.;
  return smoothstep(-blanda, blanda, dist(manoA, u, cuadro, vec2(16, 8))) * lado * pose.w * smoothstep(corte - .006, corte + .006, p.y);
}
float zarpa(vec2 p) {
  if (garra.w < .01) return 0.; vec2 q = gira(p - garra.xy, giroB) / garra.z, u = vec2(q.x * 9. / 16., .5 - q.y); if (u.x > 1. || u.y < 0. || u.y > 1.) return 0.;
  return smoothstep(-blandaG, blandaG, dist(manoB, u, cuadroG, vec2(8, 15))) * garra.w;
}
// tres filas de manos sacadas del mismo dibujo; cada pareja lleva su compás, su tamaño y su altura
float publico(vec2 p) {
  if (coro.w < .01) return 0.; float s = 0.;
  for (int r = 0; r < 3; r++) {
    float fr = float(r), alto = coro.z * (1. - .17 * fr), sep = coro.x * (1. - .17 * fr), x = p.x / sep + fr * .41, i = floor(x), az = azar(vec2(i + 7., fr * 3. + 1.)), ta = alto * (.88 + .2 * az);
    vec2 q = vec2((fract(x) - .5) * sep * (az > .5 ? 1. : -1.), p.y - coro.y - fr * coro.z * .30 - (azar(vec2(i, fr + 4.)) - .5) * .16 * alto) / ta, u = vec2(q.x + .5, 1. - q.y); if (u.x < 0. || u.x > 1. || u.y < 0.) continue;
    float n = mod(palmeo.x * (.92 + .16 * az) + az * 24., 24.); n = mix(n, 12. + 1.5 * sin(t * 1.3 + az * 6.), palmeo.y); s = max(s, smoothstep(-palmeo.z, palmeo.z, dist(manoA, u, vec3(floor(n), floor(n) + 1., fract(n)), vec2(16, 8))) * (1. - .24 * fr));
  }
  return s * coro.w;
}
float penacho(vec2 p) {
  float d = pluma.x - p.x; if (pluma.z < .01 || d < 0.) return 0.; float w = .022 + d * .10, y = p.y - pluma.y - .16 * (1. - exp(-d * 1.6)) - (humo(vec2(p.x * 3. + t * .35, p.y * 3.)) - .5) * .34 * min(1., d * 2.);
  return exp(-y * y / (w * w)) * exp(-d * .75) * smoothstep(.2, .6, humo(vec2(p.x * 5. + t * .5, p.y * 7.) + 4.)) * pluma.z;
}
float sombras(vec2 p) {
  float s = penacho(p) * .62; s = max(s, carton(pieza0, p, caja[0], giro[0]) * .93); if (sumergida < .5) s = max(s, mano(p));
  s = max(s, carton(pieza1, p, caja[1], giro[1])); s = max(s, carton(pieza2, p, caja[2], giro[2])); s = max(s, carton(pieza3, p, caja[3], giro[3])); return max(s, max(zarpa(p), publico(p)));
}
void main() {
  vec2 p = (gl_FragCoord.xy - centro) / escala; p.x += temblor * .012 * sin(t * 71.); vec2 o = p;
  float linea = mar + oleaje * (.034 * sin(p.x * 3.1 + t * 1.1) + .017 * sin(p.x * 7.3 - t * 1.7)), hondo = max(0., linea - p.y), agua = suelo > .5 ? 0. : smoothstep(.002, -.002, p.y - linea);
  float onda = (ruido(vec2(p.x * 5. + t * .25, p.y * 34. - t * .7)) - .5) * (.03 + hondo * .16) + sin(p.y * 90. + t * 1.3 + sin(p.x * 4.) * 2.) * .004;
  if (agua > .5) { p.y = linea + hondo * 1.15; p.x += onda * (1. + oleaje); }
  float s = sombras(p), k = agua > .5 ? bajo : 0.; if (suelo > .5) s = max(s, smoothstep(.003, -.003, p.y - mar - .007 * (ruido(vec2(p.x * 9., 3.)) - .5) * oleaje));
  if (agua > .5) {
    s *= exp(-hondo * 1.1) * .92;
    if (k > .01) {  // la luz bajo el agua: el reflejo se va y aparece lo que hay debajo
      vec2 q = o + vec2(sin(o.y * 14. + t * 1.4) * .006, sin(o.x * 11. + t) * .004); float x = (q.x - quilla.x) / max(.01, quilla.y * .5), casco = quilla.z * smoothstep(.012, -.012, hondo - .11 * pow(max(0., 1. - pow(abs(x), 6.)), .5));
      s = mix(s, max(sumergida > .5 ? mano(q) : 0., casco), k);
    }
  }
  // luz de vela detrás de la tela
  vec2 dl = o - luz; dl.y *= 1.1; float d = length(dl), l = brillo * (exp(-d * d * 3.4) * .84 + .40 * exp(-d * 1.75)) * (1. - dia * .45);
  vec3 calida = mix(vec3(.95, .34, .09), vec3(1., .77, .42), clamp(l * 1.05 + dia * .5, 0., 1.));
  float trama = .93 + .07 * sin(gl_FragCoord.x * 1.9) * sin(gl_FragCoord.y * 1.9) + (ruido(o * 260.) - .5) * .09, vieja = .8 + .34 * humo(o * 1.7 + 9.);
  vec3 tela = (fondo * (1. + faro * 1.2 * (1. - dia)) + calida * l) * trama * vieja;
  tela += vec3(1., .86, .6) * brillo * exp(-d * d * 260.) * .5;   // la llama, vista a través de la tela
  vec3 ascua = vec3(0); for (int i = 0; i < 8; i++) { vec4 q = llama[i]; if (q.z < .01) continue; vec2 r = (o - q.xy) / q.w; float vive = q.z * (.9 + .1 * sin(t * (7. + float(i)) + float(i) * 2.1) * sin(t * 3.1 + float(i))); tela += vec3(1., .5, .17) * vive * (.42 * exp(-dot(r, r) * 22.) + .10 * exp(-dot(r, r) * 4.)); r.y -= .006; r.x *= 1.9 + r.y * 14.; ascua += vec3(1., .74, .36) * vive * smoothstep(.0011, .0002, dot(r, r)) + vec3(1., .45, .12) * vive * .22 * exp(-dot(r, r) * 160.); }
  vec2 fa = o - vec2(luz.x + (foco.x - luz.x) * 1.14, foco.y); tela += vec3(.75, .85, .8) * faro * (.34 * exp(-dot(fa, fa) * 14.) + .10 * exp(-fa.y * fa.y * 60.) * smoothstep(2.4, 0., abs(fa.x)));
  if (agua > .5) {
    vec3 cerrada = tela * mix(vec3(.62, .72, .8), vec3(.3, .38, .46), clamp(hondo * 1.6, 0., 1.)) + calida * l * .5 * smoothstep(.72, .95, ruido(vec2(o.x * 7., o.y * 60. - t * .9))) * exp(-abs(o.x - luz.x) * 2.4);
    float rayo = .75 + .5 * ruido(vec2(o.x * 6. + o.y * 2.5 + t * .2, t * .15)); vec3 abierta = (fondo * .55 + calida * l * 1.25) * vec3(.34, .66, .78) * trama * rayo; tela = mix(cerrada, abierta, k);
  }
  vec3 c = tela * (1. - .975 * s) + calida * l * s * .012 + ascua;
  // niebla viva: dos capas que se cruzan; la luz la enciende y la mano que barre la aparta
  float abre = texture(claro, vec2(o.x / 4. + .5, o.y / 2.4 + .5)).r;
  float n1 = humo(vec2(o.x * 1.1 - t * .045, o.y * 2.1 + t * .012)), n2 = humo(vec2(o.x * 1.9 + t * .06, o.y * 3.3 - t * .02) + n1 * 1.4);
  float nb = smoothstep(.26, .74, n1 * .55 + n2 * .6) * niebla * smoothstep(1.5, -.3, o.y) * (1. - abre * .85) * (1. - k);
  c = mix(c, (fondo * mix(1.7, 1.05, dia) + calida * l * .5) * (.62 + .6 * n2), clamp(nb, 0., .93));
  c *= 1. - .32 * smoothstep(.9, 2.1, length(o * vec2(.8, 1.)));
  c += (azar(gl_FragCoord.xy + fract(t) * 61.) - .5) * .016;
  sal = vec4(pow(clamp(c * telon, 0., 1.), vec3(.88)), 1.);
}`;
export async function abre(lienzo, base, recortes, otras = []) {
  const g = lienzo.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!g) throw new Error('sin WebGL2');
  const pieza = (tipo, src) => { const s = g.createShader(tipo); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
  const pr = g.createProgram(); g.attachShader(pr, pieza(g.VERTEX_SHADER, VERT)); g.attachShader(pr, pieza(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr)); g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const u = {}; for (let i = 0; i < g.getProgramParameter(pr, g.ACTIVE_UNIFORMS); i++) { const { name } = g.getActiveUniform(pr, i); u[name] = g.getUniformLocation(pr, name); }
  g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
  const textura = (datos, mips) => { const x = g.createTexture(); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, x); if (datos) g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, datos); if (mips) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mips ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return x; };
  const trae = async (f) => { const r = await fetch(`${base}${f}.webp`); if (!r.ok) throw new Error(`${f}: ${r.status}`); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
  const MANOS = ['mano', 'garra', 'toca', ...otras], nombres = [...recortes, ...MANOS], im = await Promise.all(nombres.map(trae)), T = {}, puesta = [];
  nombres.forEach((n, i) => { T[n] = textura(im[i], !MANOS.includes(n)); im[i].close(); }); T.claro = textura(null, false); T.nada0 = textura(null, false);
  const pon = (n, x) => { if (puesta[n] === x) return; puesta[n] = x; g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, T[x]); };
  ['pieza0', 'pieza1', 'pieza2', 'pieza3', 'manoA', 'manoB', 'claro'].forEach((n, i) => g.uniform1i(u[n], i)); pon(5, 'garra'); pon(6, 'claro');
  const cajas = new Float32Array(16), giros = new Float32Array(16), luces = new Float32Array(32);
  const CW = 64, CH = 40, claro = new Float32Array(CW * CH), bytes = new Uint8Array(CW * CH); let nitidez = 1;
  return {
    calidad(q) { nitidez = q; },
    /** aparta la niebla alrededor de la luz; el hueco se cierra solo */
    barre(x, y, fuerza, dt) { const cierra = Math.exp(-dt * 0.34); for (let j = 0, k = 0; j < CH; j++) for (let i = 0; i < CW; i++, k++) { const dx = (i + 0.5) / CW * 4 - 2 - x, dy = (j + 0.5) / CH * 2.4 - 1.2 - y; claro[k] = Math.min(1, claro[k] * cierra + fuerza * Math.exp(-(dx * dx + dy * dy) * 9)); bytes[k] = claro[k] * 255; } },
    pinta(e) {
      const w = Math.max(1, Math.round(lienzo.clientWidth * nitidez)), h = Math.max(1, Math.round(lienzo.clientHeight * nitidez)); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } g.viewport(0, 0, w, h);
      g.activeTexture(g.TEXTURE6); g.texImage2D(g.TEXTURE_2D, 0, g.R8, CW, CH, 0, g.RED, g.UNSIGNED_BYTE, bytes);
      g.uniform2f(u.centro, e.centro[0] * nitidez, e.centro[1] * nitidez); g.uniform1f(u.escala, e.escala * nitidez); g.uniform2f(u.luz, e.luz[0], e.luz[1]);
      for (const k of ['t', 'brillo', 'faro', 'niebla', 'temblor', 'mar', 'oleaje', 'bajo', 'sumergida', 'telon', 'dia', 'suelo', 'blanda', 'blandaG']) g.uniform1f(u[k], e[k]);
      g.uniform2f(u.foco, ...e.foco); g.uniform3f(u.fondo, ...e.fondo); g.uniform3f(u.pluma, ...e.pluma); g.uniform3f(u.quilla, ...e.quilla); pon(4, e.fuente);
      for (let i = 0; i < 4; i++) { const p = e.piezas[i]; pon(i, p?.tex ?? 'nada0'); cajas.set(p ? [p.x, p.ancho, p.base, p.f] : [0, 1, 0, 0], i * 4); giros.set(p ? [p.ang, p.prof, p.borra, p.sube ? -p.raz : p.raz] : [0, 1, 0, 1], i * 4); } g.uniform4fv(u['caja[0]'], cajas); g.uniform4fv(u['giro[0]'], giros);
      for (let i = 0; i < 8; i++) { const q = e.llamas[i]; luces.set(q ? [e.luz[0] + (q[0] - e.luz[0]) * (q[4] ?? 1), q[1], q[2], q[3]] : [0, 0, 0, 1], i * 4); } g.uniform4fv(u['llama[0]'], luces); g.uniform2f(u.giroA, ...e.giroA); g.uniform2f(u.giroB, ...e.giroB);
      const casillas = (f, n) => { f = Math.max(0, Math.min(n - 1, f)); const a = Math.floor(f); return [a, Math.min(n - 1, a + 1), f - a]; };
      g.uniform4f(u.pose, ...e.pose); g.uniform4f(u.garra, ...e.garra); g.uniform1f(u.corte, e.corte); g.uniform4f(u.coro, ...e.coro); g.uniform3f(u.palmeo, ...e.palmeo); g.uniform3f(u.cuadro, ...casillas(e.cuadro, 120)); g.uniform3f(u.cuadroG, ...casillas(e.cuadroG, 120)); g.drawArrays(g.TRIANGLES, 0, 3);
    },
  };
}
