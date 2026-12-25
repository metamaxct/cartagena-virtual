// Fichas «Qué es real» traducidas. Si faltara alguna, se muestra en español, con un aviso.
import { antiguas } from './fichas-antiguas.js';
import { modernas } from './fichas-modernas.js';
import { nuevas } from './fichas-nuevas.js';
import { idioma } from './idioma.js';
const F = {
  ...antiguas, ...modernas, ...nuevas,
  teatro: {
    en: {
      titulo: 'Roman Theatre', lugar: 'Carthago Nova · around AD 90',
      documentado: ['Seating 87 m in diameter: 17, 5 and 6 rows in three sections, with five stairways below and nine above.', 'A 13 m orchestra, three rows of honour and a marble parapet.', 'A 43.66 m stage. A stage front with two storeys and three recesses: grey podium, red travertine shafts, and Corinthian capitals and bases in white marble.', 'Three altars with the eagle, the peacock and the owl of the Capitoline Triad, each with three dancing maidens.', 'Lintels dedicated to Lucius Caesar and, probably, Gaius Caesar, shortened here to their names.', 'A double-galleried portico with a garden behind the stage.', 'What the tour says about the audience’s seats, the fire, the later market and neighbourhood, and the rediscovery.'],
      interpretado: ['Sources give heights of 14.60 m and of almost 16 m. Here the front is 14.60 m high above a 1.40 m stage.', 'One museum page counts seven stairways in the upper seating and the teaching guide nine. We follow the guide.', 'The number of columns, the size of each row, the doors, the coffers and the roofs.', 'The colours of the clothes in each section, and the altars’ place at the edge of the stage.'],
      imaginado: ['The music and sounds: newly composed and synthesised to evoke aulos, cithara and frame drum, not a surviving ancient melody.', 'The play being performed, the faces, the clothes, the neighbourhood and the vegetation. The figures are invented miniatures.'],
      fuentes: ['Museum teaching guide, pp. 22-24 (Spanish)', 'Parts of the monument (Spanish)', 'Roman Theatre, Cartagena Puerto de Culturas (Spanish)'],
    },
    fr: {
      titulo: 'Théâtre romain', lugar: 'Carthago Nova · vers 90 apr. J.-C.',
      documentado: ['Des gradins de 87 m de diamètre : 17, 5 et 6 rangs en trois secteurs, avec cinq escaliers en bas et neuf en haut.', 'Une orchestra de 13 m, trois rangs d’honneur et un parapet de marbre.', 'Une scène de 43,66 m. Un mur de scène à deux étages et trois niches : podium gris, fûts en travertin rouge, bases et chapiteaux corinthiens en marbre blanc.', 'Trois autels ornés de l’aigle, du paon et de la chouette de la Triade capitoline, chacun avec trois jeunes danseuses.', 'Des linteaux dédiés à Lucius César et, probablement, à Caius César, abrégés ici à leur nom.', 'Un portique à double galerie avec jardin derrière la scène.', 'Ce que la visite raconte sur la place de chacun, l’incendie, le marché et le quartier postérieurs, et la redécouverte.'],
      interpretado: ['Les sources donnent des hauteurs de 14,60 m et de près de 16 m. Ici, le mur mesure 14,60 m au-dessus d’une scène de 1,40 m.', 'Une page du musée compte sept escaliers dans les gradins supérieurs, et le guide pédagogique neuf. Nous suivons le guide.', 'Le nombre de colonnes, la taille de chaque rang, les portes, les caissons et les toits.', 'Les couleurs des vêtements selon le secteur, et la place des autels au bord de la scène.'],
      imaginado: ['La musique et les sons : une composition et une synthèse nouvelles qui évoquent l’aulos, la cithare et le tambourin, et non une mélodie antique conservée.', 'La pièce représentée, les visages, les vêtements, le quartier et la végétation. Les personnages sont des miniatures inventées.'],
      fuentes: ['Guide pédagogique du musée, p. 22-24 (en espagnol)', 'Parties du monument (en espagnol)', 'Théâtre romain, Cartagena Puerto de Culturas (en espagnol)'],
    },
  },
};
export const fichasTraducidas = F;
export function fichaDe(id, original) {
  const f = F[id]?.[idioma()]; if (!f) return { ...original, traducida: idioma() === 'es' };
  return { ...f, traducida: true, fuentes: f.fuentes.map((t, i) => [t, original.fuentes[i][1]]) };
}
