// The book's menus in English. Same keys as ../textos.js.
export const TEXTOS = {
  pagina: 'Crimes of Cartagena, a pop-up book · Cartagena Virtual',
  abrir: 'Break the seal', voz: 'Voice on', silencio: 'Silent', sonidoSi: 'Sound: on', sonidoNo: 'Sound: off',
  sumario: 'Case file', documentado: 'Documented', dudoso: 'Disputed or unverified', imaginado: 'Imagined for the book', fuentes: 'Sources',
  siguiente: 'Next page', cerrar: 'Close the case file', sellada: (n) => `Exhibit ${n}, sealed: open the previous one first`,
  cerrado: 'Closed', medias: 'Half read', otro: 'Next:', ultimo: 'Close the book', comparte: 'Share', copiado: 'Link copied', copia: 'Copy the link',
  // [selector]: contenido de crimenes.html
  fijos: {
    '#portada h1': 'Crimes of Cartagena', '#portada p': 'Twelve true cases from Cartagena and nearby, set in paper. Pull it, open it, and sometimes it <em>jumps</em>.<small>Best in the dark, with sound. There are scares. Narrated in Spanish.</small>',
    '#elegir': 'Choose a case file', '#abrir b': 'Preparing the file…', '.colgante[href] span': 'Main menu', '#casos': 'Cases', '#real': 'What is real', '#idioma': 'Español',
    '#indice .folio': 'Paper court · Cartagena', '#indice h2': 'Case files', '#ficha h2': 'What is real', '#cierre h2': 'End of the file', '#cierre .t-sabe': 'What is known', '#cierre .t-duda': 'What is not', '#cierre .tampon': 'Case<br>closed', '#comparte': 'Share', '#dudas': 'What is real', '[data-cierra]': 'Back to the book',
  },
  rotulos: { '#libro': 'Three-dimensional pop-up book. The buttons on the page do the same as touching the pieces.', '.barra': 'Book', '.colgante[href]': 'Main menu', '#atras': 'Previous page', '#sigue': 'Next page', '#piezas': 'Exhibits on this page, in order', '#idioma': 'Cambiar a español' },
};
