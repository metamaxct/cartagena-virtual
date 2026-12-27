// La tela del teatro: un solo sombreador que proyecta los recortes y la mano desde la luz que mueve quien mira.
// Coordenadas de escena: y de -1 a 1, el agua en AGUA, x crece a la derecha.
export const AGUA = -0.42;
const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 tam, centro, luz; uniform float escala, t, brillo, faro, niebla, temblor, zapato;
uniform sampler2D barco, isla, zap, manoA, manoB, claro;
uniform vec4 pose, garra;      // mano que sube: x, y, alto, fuerza · garra que entra por la izquierda
uniform vec3 cuadro, cuadroG;  // casilla anterior, siguiente y mezcla
uniform float blanda, blandaG;
out vec4 sal;
const float AGUA = ${AGUA};
float azar(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + 1.), f.x), f.y); }
float humo(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * ruido(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
// recorte de cartón: caja (centro x, ancho, alto) apoyada en el agua; se emborrona al alejarse de la luz
float carton(sampler2D s, vec2 p, vec3 caja, float borra) {
  vec2 u = vec2((p.x - caja.x) / caja.y + .5, 1. - (p.y - AGUA) / caja.z); float v = 0.;
  vec2 e = borra / caja.yz; float nivel = log2(1. + borra / caja.y * 1400.);
  for (int i = 0; i < 6; i++) { float g = float(i) * 1.047; vec2 q = u + vec2(cos(g), sin(g)) * e; vec2 d = step(vec2(0), q) * step(q, vec2(1)); v += textureLod(s, q, nivel).r * d.x * d.y; }
  return v / 6.;
}
// una casilla del atlas guarda la distancia al borde de la mano: el mismo dibujo vale nítido o difuso
float casilla(sampler2D s, vec2 u, float n, vec2 rej) { n = floor(n + .5); vec2 c = vec2(mod(n, rej.x), floor(n / rej.x)); return texture(s, (c + clamp(u, .006, .994)) / rej).r; }
float dist(sampler2D s, vec2 u, vec3 q, vec2 rej) { return mix(casilla(s, u, q.x, rej), casilla(s, u, q.y, rej), q.z) - .5; }
float mano(vec2 p) {
  if (pose.w < .01) return 0.; vec2 u = vec2((p.x - pose.x) / pose.z + .5, 1. - (p.y - pose.y) / pose.z);
  float lado = smoothstep(-.02, .06, u.x) * smoothstep(1.02, .94, u.x); if (u.y < 0.) return 0.;
  return smoothstep(-blanda, blanda, dist(manoA, u, cuadro, vec2(16, 8))) * lado * pose.w;
}
float zarpa(vec2 p) {
  if (garra.w < .01) return 0.; vec2 u = vec2((p.x - garra.x) / (garra.z * 16. / 9.), .5 - (p.y - garra.y) / garra.z); if (u.x > 1. || u.y < 0. || u.y > 1.) return 0.;
  return smoothstep(-blandaG, blandaG, dist(manoB, u, cuadroG, vec2(8, 15))) * garra.w;
}
float sombras(vec2 p) {
  float q = p.x - luz.x, s = 0.;
  s = max(s, carton(barco, vec2(luz.x + q / 1.05, p.y), vec3(.78, 1.95, 1.097), .0035) * .93);
  s = max(s, mano(p));
  s = max(s, carton(isla, vec2(luz.x + q / 1.14, p.y), vec3(-1.02, 1.62, .911), .0016));
  if (zapato > .01) s = max(s, carton(zap, vec2(luz.x + q / 1.14, p.y - .098), vec3(-.395, .17, .119), .002) * zapato);
  return max(s, zarpa(p));
}
void main() {
  vec2 p = (gl_FragCoord.xy - centro) / escala; p.x += temblor * .012 * sin(t * 71.); vec2 o = p;
  float hondo = max(0., AGUA - p.y), agua = smoothstep(.002, -.002, p.y - AGUA);
  float onda = (ruido(vec2(p.x * 5. + t * .25, p.y * 34. - t * .7)) - .5) * (.03 + hondo * .16) + sin(p.y * 90. + t * 1.3 + sin(p.x * 4.) * 2.) * .004;
  if (agua > .5) { p.y = AGUA + hondo * 1.15; p.x += onda; }
  float s = sombras(p); if (agua > .5) s *= exp(-hondo * 1.1) * .92;
  // luz de vela detrás de la tela
  vec2 dl = o - luz; dl.y *= 1.1; float d = length(dl), l = brillo * (exp(-d * d * 3.4) * .84 + .40 * exp(-d * 1.75));
  vec3 calida = mix(vec3(.95, .34, .09), vec3(1., .77, .42), clamp(l * 1.05, 0., 1.)), noche = vec3(.020, .034, .056);
  float trama = .93 + .07 * sin(gl_FragCoord.x * 1.9) * sin(gl_FragCoord.y * 1.9) + (ruido(o * 260.) - .5) * .09, vieja = .8 + .34 * humo(o * 1.7 + 9.);
  vec3 tela = (noche * (1. + faro * 1.2) + calida * l) * trama * vieja;
  tela += vec3(1., .86, .6) * brillo * exp(-d * d * 260.) * .5;   // la llama, vista a través de la tela
  vec2 fa = o - vec2(luz.x + (-.85 - luz.x) * 1.14, AGUA + .64); tela += vec3(.75, .85, .8) * faro * (.34 * exp(-dot(fa, fa) * 14.) + .10 * exp(-fa.y * fa.y * 60.) * smoothstep(2.4, 0., abs(fa.x)));
  if (agua > .5) { tela *= mix(vec3(.62, .72, .8), vec3(.3, .38, .46), clamp(hondo * 1.6, 0., 1.)); tela += calida * l * .5 * smoothstep(.72, .95, ruido(vec2(o.x * 7., o.y * 60. - t * .9))) * exp(-abs(o.x - luz.x) * 2.4); }
  vec3 c = tela * (1. - .975 * s) + calida * l * s * .012;
  // niebla viva: dos capas que se cruzan; la luz la enciende y la mano que barre la aparta
  float abre = texture(claro, vec2(o.x / 4. + .5, o.y / 2.4 + .5)).r;
  float n1 = humo(vec2(o.x * 1.1 - t * .045, o.y * 2.1 + t * .012)), n2 = humo(vec2(o.x * 1.9 + t * .06, o.y * 3.3 - t * .02) + n1 * 1.4);
  float nb = smoothstep(.26, .74, n1 * .55 + n2 * .6) * niebla * smoothstep(1.5, -.3, o.y) * (1. - abre * .85);
  c = mix(c, (noche * 1.7 + calida * l * .5) * (.62 + .6 * n2), clamp(nb, 0., .93));
  c *= 1. - .32 * smoothstep(.9, 2.1, length(o * vec2(.8, 1.)));
  c += (azar(gl_FragCoord.xy + fract(t) * 61.) - .5) * .016;
  sal = vec4(pow(clamp(c, 0., 1.), vec3(.88)), 1.);
}`;
export async function abre(lienzo, base) {
  const g = lienzo.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!g) throw new Error('sin WebGL2');
  const pieza = (tipo, src) => { const s = g.createShader(tipo); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
  const pr = g.createProgram(); g.attachShader(pr, pieza(g.VERTEX_SHADER, VERT)); g.attachShader(pr, pieza(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr)); g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const u = {}; for (let i = 0; i < g.getProgramParameter(pr, g.ACTIVE_UNIFORMS); i++) { const { name } = g.getActiveUniform(pr, i); u[name] = g.getUniformLocation(pr, name); }
  g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
  const textura = (n, nombre, datos, mips) => { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, g.createTexture()); if (datos) g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, datos); if (mips) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mips ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.uniform1i(u[nombre], n); };
  const trae = async (f) => { const r = await fetch(`${base}${f}.webp`); if (!r.ok) throw new Error(`${f}: ${r.status}`); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
  const nombres = ['barco', 'isla', 'zapato', 'mano', 'garra'], im = await Promise.all(nombres.map(trae));
  ['barco', 'isla', 'zap', 'manoA', 'manoB'].forEach((n, i) => { textura(i, n, im[i], i < 3); im[i].close(); }); textura(5, 'claro', null, false);
  const CW = 64, CH = 40, claro = new Float32Array(CW * CH), bytes = new Uint8Array(CW * CH); let nitidez = 1;
  return {
    calidad(q) { nitidez = q; },
    /** aparta la niebla alrededor de la luz; el hueco se cierra solo */
    barre(x, y, fuerza, dt) { const cierra = Math.exp(-dt * 0.34); for (let j = 0, k = 0; j < CH; j++) for (let i = 0; i < CW; i++, k++) { const dx = (i + 0.5) / CW * 4 - 2 - x, dy = (j + 0.5) / CH * 2.4 - 1.2 - y; claro[k] = Math.min(1, claro[k] * cierra + fuerza * Math.exp(-(dx * dx + dy * dy) * 9)); bytes[k] = claro[k] * 255; } },
    pinta(e) {
      const w = Math.max(1, Math.round(lienzo.clientWidth * nitidez)), h = Math.max(1, Math.round(lienzo.clientHeight * nitidez)); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } g.viewport(0, 0, w, h);
      g.activeTexture(g.TEXTURE5); g.texImage2D(g.TEXTURE_2D, 0, g.R8, CW, CH, 0, g.RED, g.UNSIGNED_BYTE, bytes);
      g.uniform2f(u.tam, w, h); g.uniform2f(u.centro, e.centro[0] * nitidez, e.centro[1] * nitidez); g.uniform1f(u.escala, e.escala * nitidez); g.uniform2f(u.luz, e.luz[0], e.luz[1]);
      for (const k of ['t', 'brillo', 'faro', 'niebla', 'temblor', 'zapato', 'blanda', 'blandaG']) g.uniform1f(u[k], e[k]);
      const casillas = (f, n) => { f = Math.max(0, Math.min(n - 1, f)); const a = Math.floor(f); return [a, Math.min(n - 1, a + 1), f - a]; };
      g.uniform4f(u.pose, ...e.pose); g.uniform4f(u.garra, ...e.garra); g.uniform3f(u.cuadro, ...casillas(e.cuadro, 120)); g.uniform3f(u.cuadroG, ...casillas(e.cuadroG, 120)); g.drawArrays(g.TRIANGLES, 0, 3);
    },
  };
}
