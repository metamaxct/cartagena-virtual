import {miniLabel} from './mini-links.js';
import { VEHICLES, pickVehicle } from './vehicles.js';
import { clockLabel } from './daylight.js';

const copy = {
  es: {
    planner:'Crear ruta', stories:'Leyendas, misterios y personajes', yesterday:'Ayer y hoy',
    liveCity:'Ciudad viva', cinema:'Dron cinematográfico', tourist:'Mapa turístico', missions:'Misiones y desafíos',
    title:'Prepara tu visita', language:'Idioma y guía', quality:'Calidad gráfica', weather:'Clima', time:'Hora de salida', sound:'Sonido',
    play:'Jugar', tour:'Iniciar ruta guiada', back:'Continuar', load:'Recuperar partida', error:'No se pudo leer la partida guardada.',
    previous:'Vehículo anterior', next:'Vehículo siguiente',
    names:['Descapotable','Tuk-tuk · Ruta guiada','Moto de reparto','Tesla','Bici eléctrica','Dron','Lancha'],
  },
  en: {
    planner:'Plan a route', stories:'Legends and people', yesterday:'Then and now',
    liveCity:'Lively city', cinema:'Cinematic drone', tourist:'Tourist map', missions:'Missions & challenges',
    title:'Plan your visit', language:'Language & guide', quality:'Graphics', weather:'Weather', time:'Start time', sound:'Sound',
    play:'Play', tour:'Start guided tour', back:'Continue', load:'Load saved game', error:'Could not read the saved game.',
    previous:'Previous vehicle', next:'Next vehicle',
    names:['Convertible','Tuk-tuk · Guided tour','Delivery scooter','Tesla','E-bike','Drone','Speedboat'],
    dynamic:'Changing weather', clear:'Clear', cloud:'Cloudy', rain:'Rain', storm:'Thunderstorm', fog:'Fog', classic:'Classic (original effects)', auto:'Automatic', low:'Power saving', medium:'Medium', high:'High with shadows', max:'Maximum (far view)',
  },
  fr: {
    planner:'Créer un parcours', stories:'Légendes et portraits', yesterday:'Hier et aujourd’hui',
    liveCity:'Ville animée', cinema:'Drone cinéma', tourist:'Carte touristique', missions:'Missions et défis',
    title:'Préparez votre visite', language:'Langue et guide', quality:'Graphismes', weather:'Météo', time:'Heure de départ', sound:'Son',
    play:'Jouer', tour:'Commencer la visite', back:'Continuer', load:'Charger la partie', error:'Impossible de lire la sauvegarde.',
    previous:'Véhicule précédent', next:'Véhicule suivant',
    names:['Cabriolet','Tuk-tuk · Visite guidée','Scooter de livraison','Tesla','Vélo électrique','Drone','Bateau à moteur'],
    clear:'Ciel dégagé', cloud:'Nuageux', rain:'Pluie', storm:'Tempête et éclairs', dynamic:'Météo variable', fog:'Brouillard', classic:'Classique (effets d’origine)', auto:'Automatique', low:'Économie', medium:'Moyenne', high:'Avec ombres', max:'Maximale (vue lointaine)',
  },
};

const ids = Object.keys(VEHICLES);
const fields = ['language','voice','weather','quality'];
const key = 'cartagena-inicio-v2';

export function createWelcome({ current, choose, daylight, sound, toggleSound, explorer }) {
  const el = id => document.getElementById(id);
  const dialog = el('welcome'), fleet = el('fleet'), time = el('start-time');
  const field = name => el('start-' + name);
  let index, words, returning, held, initialTime, departureTime;
  for (const name of fields) {
    for (const option of el(name).options) field(name).add(option.cloneNode(true));
  }
  const buttons = ids.map((id,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const img = document.createElement('img');
    img.src = './assets/vehicles/' + id + '.webp';
    img.alt = '';
    button.append(img);
    button.onclick = () => select(i);
    fleet.append(button);
    return button;
  });

  function select(i) {
    index = (i + ids.length) % ids.length;
    buttons.forEach((b,j) => b.setAttribute('aria-pressed',j === index));
    el('preview').src = buttons[index].firstChild.src;
    el('vehicle-name').textContent = words.names[index];
    el('play').textContent = returning && pickVehicle(current()) === ids[index] ? words.back :
      ids[index] === 'tuktuk' ? words.tour : words.play;
  }
  function translate() {
    dialog.lang = field('language').value;
    field('voice').parentElement.hidden = dialog.lang !== 'es';
    words = copy[dialog.lang];
    const tarjetas = {
      es: { 'four-cities': ['Cartagena en miniatura', miniLabel('es')], crimes: ['Crímenes de Cartagena', 'Casos reales en un libro desplegable'], shadows: ['Teatro de sombras', 'Historias de miedo. La luz la llevas tú'] },
      en: { 'four-cities': ['Cartagena in miniature', miniLabel('en')], crimes: ['Crimes of Cartagena', 'Real cases in a pop-up book (in Spanish)'], shadows: ['Shadow theatre', 'Ghost stories. You carry the light (English captions)'] },
      fr: { 'four-cities': ['Carthagène en miniature', miniLabel('fr')], crimes: ['Crimes de Carthagène', 'Des affaires réelles dans un livre animé (en espagnol)'], shadows: ['Théâtre d’ombres', 'Histoires de peur. La lumière, c’est vous (en espagnol)'] },
    }[dialog.lang];
    for (const [id, [titulo, nota]] of Object.entries(tarjetas)) {
      const tarjeta = document.getElementById(id);
      if (tarjeta) { tarjeta.firstChild.data = titulo; tarjeta.querySelector('small').textContent = nota; }
    }
    for (const node of dialog.querySelectorAll('[data-copy]')) node.textContent = words[node.dataset.copy];
    for (const name of ['weather','quality']) {
      for (const option of field(name).options) option.text = words[option.value] ?? el(name).options[option.index].text;
    }
    for (const id of ['previous','next']) el(id).setAttribute('aria-label', words[id]);
    buttons.forEach((b,i) => {
      b.title = words.names[i];
      b.setAttribute('aria-label', words.names[i]);
    });
    select(index);
  }
  function open(again = false) {
    returning = again;
    held = null;
    let prefs;
    if (!again) {
      try { prefs = JSON.parse(localStorage.getItem(key)); } catch { /* ajustes opcionales */ }
    }
    for (const name of fields) {
      const value = name !== 'language' && prefs?.[name];
      field(name).value = [...field(name).options].some(o => o.value === value) ? value : el(name).value;
    }
    initialTime = clockLabel(daylight.hour);
    time.value = typeof prefs?.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(prefs.time) ? prefs.time : initialTime;
    if (!again) departureTime = time.value;
    field('sound').checked = !sound.muted;
    el('resume').hidden = !explorer.hasSave();
    el('load-error').hidden = true;
    index = ids.indexOf(pickVehicle(current()));
    translate();
    sound.context?.suspend();
    dialog.classList.add('landing');
    dialog.showModal();
  }
  function play(load, keepVehicle = false) {
    if (load && !explorer.loadGame()) {
      el('load-error').hidden = false;
      return;
    }
    for (const name of fields) {
      if (load && name === 'weather') continue;
      if (el(name).value !== field(name).value) {
        el(name).value = field(name).value;
        el(name).dispatchEvent(new Event('change'));
      }
    }
    if (field('sound').checked === sound.muted) toggleSound();
    if (!load) {
      if (!returning || time.value !== initialTime) departureTime = time.value;
      if (time.value !== initialTime) daylight.setHour(time.valueAsNumber / 3600000);
      if (!keepVehicle && pickVehicle(current()) !== ids[index]) choose(ids[index]);
      try {
        localStorage.setItem(key,JSON.stringify({time:departureTime,weather:field('weather').value,quality:field('quality').value}));
      } catch { /* el juego funciona sin almacenamiento */ }
    }
    dialog.close();
    sound.unlock();
  }
  field('language').onchange = () => {
    translate();
    // Las páginas a las que lleva este menú leen el mismo idioma
    try { localStorage.setItem('guia-idioma', field('language').value); } catch { /* solo esta sesión */ }
  };
  el('previous').onclick = () => select(index - 1);
  el('next').onclick = () => select(index + 1);
  el('departure').onsubmit = event => { event.preventDefault(); play(false); };
  el('resume').onclick = () => play(true);
  dialog.oncancel = event => {
    if (!returning) event.preventDefault();
    else sound.unlock();
  };
  dialog.onkeydown = event => {
    event.stopPropagation();
    if (event.target.matches('select,input') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      select(index + (event.key === 'ArrowLeft' ? -1 : 1));
      if (fleet.contains(event.target)) buttons[index].focus();
    }
  };
  function poll() {

    let pads;
    try { pads = navigator.getGamepads?.(); } catch { return; }
    if (!pads) return;
    const pad = Array.from(pads).find(p => p?.mapping === 'standard');
    if (!pad || document.querySelector('dialog[open]:not(#welcome)')) return;
    const action = pad.buttons[14]?.pressed ? -1 : pad.buttons[15]?.pressed ? 1 : pad.buttons[0]?.pressed ? 2 : 0;
    if (action && held === 0) {
      if(dialog.classList.contains('landing')){
        const stops=[...el('portal').querySelectorAll('button:not([hidden]),a')];
        const i=Math.max(0,stops.indexOf(document.activeElement));
        if(action===2)stops[i].click();
        else stops[(i+action+stops.length)%stops.length].focus();
      }else if (action === 2) el('departure').requestSubmit();
      else select(index + action);
    }
    held = action;
  }
  return { open, poll, play, get visible() { return dialog.open; } };
}
