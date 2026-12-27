// Idioma de «Cartagena en miniatura»: el mismo que se elige en el menú de salida o en la guía (guia-idioma).
import { catalogoEn, vistasEn, botonesEn, avisosEn } from './textos-en.js';
import { catalogoFr, vistasFr, botonesFr, avisosFr } from './textos-fr.js';

export const idiomas = { es: 'Español', en: 'English', fr: 'Français' };
const CLAVE = 'guia-idioma';
let actual = 'es';
try { const l = localStorage.getItem(CLAVE); if (Object.hasOwn(idiomas, l)) actual = l; } catch { /* sin almacenamiento */ }
export const idioma = () => actual;
export function ponIdioma(l) {
  if (!Object.hasOwn(idiomas, l)) return;
  actual = l;
  try { localStorage.setItem(CLAVE, l); } catch { /* solo esta sesión */ }
}

// Controles comunes. {n} se sustituye por el nombre de la maqueta.
export const pagina = {
  es: {
    miniatura: 'Cartagena en miniatura', crimenes: 'Libro desplegable: crímenes de Cartagena', sombras: 'Teatro de sombras: la mano de la Hormiga', menu: 'Menú principal', todas: 'Todas las maquetas', idioma: 'Idioma', cerrar: 'Cerrar', anterior: 'Anterior: {n}', siguiente: 'Siguiente: {n}',
    camara: 'Cámara', acercar: 'Acercar', alejar: 'Alejar', girar: 'Girar la maqueta sola', detener: 'Detener las figuras', mover: 'Poner en marcha las figuras', vistas: 'Vistas de la maqueta',
    sonido: 'Sonido', sinSonido: 'Sin sonido', aplaudir: 'Aplaudir', real: 'Qué es real', ficha: 'Qué está documentado y qué es interpretación', documentado: 'Documentado', interpretado: 'Interpretado', imaginado: 'Imaginado', fuentes: 'Fuentes', soloEs: '',
    lienzo: 'Maqueta: {n}. Arrastra para girar, usa la rueda o pellizca para acercarte y las flechas para mover la cámara.', titulo: 'Maqueta: {n} · Cartagena Virtual', preparando: 'Preparando la vitrina…',
    fallo: 'No se pudo abrir la maqueta. Comprueba que el navegador tenga WebGL activado y recarga la página.',
    recorrido: 'Recorrido guiado', barra: 'Recorrido guiado', pausa: 'Pausa', sigue: 'Continuar', escenaAntes: 'Escena anterior', escenaLuego: 'Escena siguiente', subtitulos: 'Subtítulos', ambiente: 'Sonido ambiente', salir: 'Salir del recorrido', momento: 'Momento del recorrido', sinVoz: 'La voz no está disponible. El recorrido sigue con subtítulos.', escena: 'Escena {a} de {b}',
    portada: 'Elige una maqueta. Dentro puedes girarla, acercarte a sus personajes y pasar de una a otra.', filtrar: 'Filtrar por época', todasEpocas: 'Todas', pie: 'Reconstrucciones propias. Cada maqueta explica qué está documentado y qué es interpretación en «Qué es real».', conRecorrido: '▶ Recorrido con voz',
  },
  en: {
    miniatura: 'Cartagena in miniature', crimenes: 'Pop-up book: crimes of Cartagena (in Spanish)', sombras: 'Shadow theatre: the hand of La Hormiga (in Spanish)', menu: 'Main menu', todas: 'All the models', idioma: 'Language', cerrar: 'Close', anterior: 'Previous: {n}', siguiente: 'Next: {n}',
    camara: 'Camera', acercar: 'Zoom in', alejar: 'Zoom out', girar: 'Turn the model on its own', detener: 'Stop the figures', mover: 'Set the figures in motion', vistas: 'Views of the model',
    sonido: 'Sound', sinSonido: 'No sound', aplaudir: 'Applaud', real: 'What is real', ficha: 'What is documented and what is interpretation', documentado: 'Documented', interpretado: 'Interpreted', imaginado: 'Imagined', fuentes: 'Sources', soloEs: 'These notes are only available in Spanish for now.',
    lienzo: 'Model: {n}. Drag to turn, use the wheel or pinch to zoom, and the arrow keys to move the camera.', titulo: 'Model: {n} · Cartagena Virtual', preparando: 'Preparing the display case…',
    fallo: 'The model could not be opened. Check that WebGL is enabled in your browser and reload the page.',
    recorrido: 'Guided tour', barra: 'Guided tour', pausa: 'Pause', sigue: 'Continue', escenaAntes: 'Previous scene', escenaLuego: 'Next scene', subtitulos: 'Subtitles', ambiente: 'Ambient sound', salir: 'Leave the tour', momento: 'Position in the tour', sinVoz: 'The voice is not available. The tour continues with subtitles.', escena: 'Scene {a} of {b}',
    portada: 'Choose a model. Inside you can turn it, get close to its characters and move from one to another.', filtrar: 'Filter by period', todasEpocas: 'All', pie: 'Our own reconstructions. Under “What is real”, each model explains what is documented and what is interpretation.', conRecorrido: '▶ Narrated tour',
  },
  fr: {
    miniatura: 'Carthagène en miniature', crimenes: 'Livre animé : crimes de Carthagène (en espagnol)', sombras: 'Théâtre d’ombres : la main de La Hormiga (en espagnol)', menu: 'Menu principal', todas: 'Toutes les maquettes', idioma: 'Langue', cerrar: 'Fermer', anterior: 'Précédente : {n}', siguiente: 'Suivante : {n}',
    camara: 'Caméra', acercar: 'Zoomer', alejar: 'Dézoomer', girar: 'Faire tourner la maquette', detener: 'Arrêter les personnages', mover: 'Animer les personnages', vistas: 'Vues de la maquette',
    sonido: 'Son', sinSonido: 'Pas de son', aplaudir: 'Applaudir', real: 'Ce qui est réel', ficha: 'Ce qui est attesté et ce qui est interprété', documentado: 'Attesté', interpretado: 'Interprété', imaginado: 'Imaginé', fuentes: 'Sources', soloEs: 'Ces notes ne sont disponibles qu’en espagnol pour le moment.',
    lienzo: 'Maquette : {n}. Faites glisser pour tourner, utilisez la molette ou pincez pour zoomer, et les flèches pour déplacer la caméra.', titulo: 'Maquette : {n} · Cartagena Virtual', preparando: 'Préparation de la vitrine…',
    fallo: 'Impossible d’ouvrir la maquette. Vérifiez que WebGL est activé dans votre navigateur et rechargez la page.',
    recorrido: 'Visite guidée', barra: 'Visite guidée', pausa: 'Pause', sigue: 'Continuer', escenaAntes: 'Scène précédente', escenaLuego: 'Scène suivante', subtitulos: 'Sous-titres', ambiente: 'Son d’ambiance', salir: 'Quitter la visite', momento: 'Position dans la visite', sinVoz: 'La voix n’est pas disponible. La visite continue avec les sous-titres.', escena: 'Scène {a} sur {b}',
    portada: 'Choisissez une maquette. Vous pouvez la faire tourner, vous approcher des personnages et passer de l’une à l’autre.', filtrar: 'Filtrer par époque', todasEpocas: 'Toutes', pie: 'Reconstitutions originales. Sous « Ce qui est réel », chaque maquette précise ce qui est attesté et ce qui est interprété.', conRecorrido: '▶ Visite commentée',
  },
};
export const di = (clave, datos = {}) => pagina[actual][clave].replace(/\{(\w+)\}/g, (_, k) => datos[k]);

const catalogos = { en: catalogoEn, fr: catalogoFr }, vistas = { en: vistasEn, fr: vistasFr }, botones = { en: botonesEn, fr: botonesFr }, avisos = { en: avisosEn, fr: avisosFr };
// d: ficha del catálogo o época; devuelve sus textos en el idioma elegido
export const deCatalogo = (d) => ({ ...d, ...catalogos[actual]?.[d.id] });
export const deVista = (id, k, texto) => vistas[actual]?.[id]?.[k] ?? texto;
export const deBoton = (texto) => botones[actual]?.[texto] ?? texto;
export const deAviso = (texto) => avisos[actual]?.[texto] ?? texto;
