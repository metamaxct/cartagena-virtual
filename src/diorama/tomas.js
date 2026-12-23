// Ayudas para escribir los recorridos: planos a partir de las vistas de cada maqueta y frases que llevan dentro sus variantes.
// Texto: {210 a. C.|doscientos diez antes de Cristo} se lee como lo primero y se dice como lo segundo; [softly] y *énfasis* son solo para ElevenLabs.
const limpia = (s) => s.replace(/\s+/g, ' ').replace(/C\.\./g, 'C.').replace(/ ([,.…])/g, '$1').trim(), llano = (s) => s.replace(/\[[^\]]*\]/g, ' ').replace(/\*/g, '');
const escrito = (s) => limpia(llano(s).replace(/\{([^|}]*)\|([^}]*)\}/g, '$1')), hablado = (s) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, '$2');
export function frase(es, en, fr) {
  const dicho = (s) => limpia(llano(hablado(s))); const voz = {};
  for (const [l, s] of Object.entries({ es, en, fr })) if (s.includes('{')) voz[l] = dicho(s);
  return { es: escrito(es), en: escrito(en), fr: escrito(fr), ...(Object.keys(voz).length && { voz }), cora: limpia(hablado(es).replace(/\*([^*]+)\*/g, (_, p) => p.toUpperCase())) };
}
export const escena = (id, [es, en, fr], planos, frases, mas) => ({ id, ...mas, titulo: { es, en, fr }, planos, frases: frases.map((f) => frase(...f)) });
// plano(en, vista, opciones): entra desde un poco más lejos y a un lado, y acaba en la vista.
//   hora: [segundo, ciclo] = momento de la escena en el que tiene que estar al empezar el plano; sin ciclo, el instante exacto
//   corte: se entra con un fundido, sin recorrer el camino desde el plano anterior
//   movil: [x, y, z, giro] que se suman en una pantalla de pie
//   g = giro en radianes durante el plano; z = [alejamiento al entrar, al salir]; b = inclinación añadida al entrar; t = desplaza el punto de mira al entrar; mira = lo desplaza todo el plano
export const planosDe = (vistas) => (en, k, { g = 0.22, z = [1.22, 0.98], b = 0.05, t = [0, 0, 0], mira = [0, 0, 0], ...mas } = {}) => {
  const v = vistas[k]; if (!v) throw Error('No hay vista ' + k); const cerca = v.d <= 20 ? Math.min(v.ancho || 1.45, 2.2) : v.max ? v.max / v.d : undefined;
  return { en, vista: k, ...(cerca && { tope: cerca }), ...(v.abre && { abre: true }), ...(v.ancla && { ancla: v.ancla }), ...mas, de: { a: v.a - g / 2, b: v.b + b, d: v.d * z[0], t: v.t.map((n, i) => n + mira[i] + t[i]) }, a: { a: v.a + g / 2, b: v.b, d: v.d * z[1], t: v.t.map((n, i) => n + mira[i]) } };
};
