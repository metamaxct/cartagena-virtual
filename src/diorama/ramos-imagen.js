// PROVISIONAL: hasta que estén las tallas, ocupan su sitio figuras del propio paquete.
import { SITIO } from './ramos-trono.js';
export async function imagen({ ea }) { const f = { fijo: 0, escala: 1, fase: 0 }; ea.pon('ra_pollino', 0, SITIO.jesus[1], 0.3, 0, { ...f, escala: 1.45 }); ea.pon('ra_pollino', ...SITIO.pollino, { ...f, escala: 0.9 }); ea.pon('ra_moises', ...SITIO.hombre, { ...f, escala: 1.25, c: { tela: 0xa03028, manto: 0x3f7a4a, orla: 0xd0a040 } }); ea.pon('ra_olivo2', ...SITIO.mujer, { ...f, escala: 1.3, c: { tela: 0xe0d6c0, manto: 0x9a6a3a, orla: 0xd0a040 } }); }
