// Sonidos de la villa hacia 1275, sintetizados: macetas y cinceles, campana de la iglesia, plaza, agua en los cascos, maderas y gaviotas.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
export const sonidos = () => [
  { id: 'canteros', crea: son.golpes(0.62, 13, 760, 1272, { filo: 0.55, rms: 0.03 }), pos: [12, 16, -26], cerca: 9, vol: 0.45 },
  { id: 'torre', crea: son.golpes(0.94, 9, 520, 1273, { filo: 0.4, rms: 0.028 }), pos: [-6, 25, -30], cerca: 11, vol: 0.38 },
  { id: 'campana', crea: son.campana(440, 7, 2, 1274, 0.04), pos: [-45, 16, 3], cerca: 15, vol: 0.34 },
  { id: 'plaza', crea: son.voces(9, 1275, 0.03), pos: [5, 4, 15], cerca: 9, vol: 0.5 },
  { id: 'orden', crea: son.voces(4, 1276, 0.022), pos: [36, 5, 14], cerca: 8, vol: 0.34 },
  { id: 'muelle', crea: son.olas(1277), pos: [6, 0, 34], cerca: 20, vol: 0.55 },
  { id: 'naos', crea: son.olas(1278), pos: [0, 0, 80], cerca: 20, vol: 0.55 },
  { id: 'gaviotas', crea: gaviotas, pos: [10, 14, 50], cerca: 20, vol: 0.32 },
  { id: 'viento', crea: son.brisa(1279), pos: [0, 28, -20], cerca: 60, vol: 0.4 },
];
