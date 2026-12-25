// Sonidos de la Catedral Vieja, sintetizados. La campana y el murmullo del templo callan cuando el edificio ya no está entero.
import { son } from './aire.js';
import { gaviotas } from './palacio-sonido.js';
export const sonidos = () => [
  { id: 'campana', crea: son.campana(392, 6, 3, 3209, 0.05), pos: [14.3, 17, 26], cerca: 12, vol: 0.4 },
  { id: 'nave', crea: son.voces(9, 3203, 0.024), pos: [0, 2, 16], cerca: 8, vol: 0.35 },
  { id: 'plaza', crea: son.voces(4, 3205, 0.026), pos: [4, 1.5, -7], cerca: 6, vol: 0.4 },
  { id: 'calle', crea: son.voces(4, 3207, 0.024), pos: [0, -2, 38.5], cerca: 6, vol: 0.35 },
  { id: 'gaviotas', crea: gaviotas, pos: [0, 20, 36], cerca: 18, vol: 0.4 },
  { id: 'aire', crea: son.brisa(3211), pos: [0, 12, 14], cerca: 30, vol: 0.5 },
];
