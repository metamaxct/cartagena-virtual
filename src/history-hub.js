import { storyFilms } from './story-films.js';
import { documentaries, beaconId } from './beacons.js';
import { timeStops } from './visits.js';
import { specials } from './beacon-stories.js';
import { voiceFile } from './voice-file.js';

export function stageVoice(quest, step) {
  return voiceFile(`aventuras/aventura-${quest + 1}-${step + 1}-es.mp3`);
}

export const eras = [
  [
    'Púnica',
    'punica3',
    'Qart Hadasht fue una ciudad estratégica junto a una bahía protegida. Sus restos y relatos ayudan a imaginar una comunidad conectada con el Mediterráneo.',
  ],
  [
    'Romana',
    'teatro',
    'Carthago Nova creció como ciudad romana. El teatro, las calles y los espacios públicos permiten seguir la huella de esa vida urbana.',
  ],
  [
    'Medieval',
    'castillo',
    'Las alturas y fortificaciones fueron decisivas para vigilar el puerto y controlar los accesos. Cartagena conservó su valor defensivo en distintos periodos.',
  ],
  [
    'Siglo XVIII',
    'museonaval',
    'La actividad naval transformó el puerto y reforzó la relación entre la ciudad, la Armada y sus instalaciones.',
  ],
  [
    'Modernista',
    'granhotel',
    'El crecimiento de finales del siglo XIX y comienzos del XX dejó edificios de gran riqueza ornamental, vinculados a una ciudad próspera.',
  ],
  [
    'Guerra Civil',
    'refugio',
    'Los refugios antiaéreos conservan la memoria de la población civil durante los bombardeos de la Guerra Civil.',
  ],
  [
    'Industrial',
    'industria2',
    'La minería, la industria y el ferrocarril conectaron la ciudad con su territorio y dieron forma a barrios y paisajes de trabajo.',
  ],
  [
    'Actual',
    'palacio',
    'La Cartagena contemporánea convive con el puerto, los museos y un patrimonio que sigue formando parte de la vida diaria.',
  ],
];
import { dramas } from './guide-dramas.js';
const guides = storyFilms[2].stops.map((stop) => ({
  ...stop,
  text: dramas[stop.id],
  music: storyFilms[2].music,
}));
export const quests = [
  {
    title: 'Tras la huella de Escipión',
    prize: 'Estrategia',
    steps: [
      [
        'punica1',
        'El campamento de Escipión necesita una entrada. Observa el frente de la muralla.',
        '¿Dónde se concentraría la vigilancia?',
        'Por tierra solo había un paso estrecho.',
        ['En el istmo', 'En las minas', 'En las islas'],
        0,
      ],
      [
        'punica3',
        'Compara la orilla antigua con las calles de hoy. Los soldados levantan sus armas al avanzar.',
        '¿Qué accidente del terreno atravesaron?',
        'Era una extensión de agua poco profunda.',
        ['El canal del Arsenal', 'La laguna', 'La rambla de Benipila'],
        1,
      ],
      [
        'neptuno',
        'El plan funciona y las escalas llegan a la muralla. Escucha cómo lo contó Polibio.',
        '¿De quién prometió ayuda Escipión?',
        'El dios del mar aparece en sueños.',
        ['Marte', 'Júpiter', 'Neptuno'],
        2,
      ],
    ],
  },
  {
    title: 'Planos bajo el agua',
    prize: 'Ingeniería naval',
    steps: [
      [
        'peral',
        'Examina la réplica para recuperar el perfil del plano.',
        '¿Qué sobresale del casco?',
        'Observa la parte superior del submarino.',
        ['Una torre de velas', 'Una torreta', 'Una chimenea'],
        1,
      ],
      [
        'industria2',
        'El plano del motor ha perdido una leyenda. Busca cómo navegaba el submarino sumergido.',
        '¿Qué suministraba energía a los motores?',
        'La electricidad debía viajar a bordo.',
        ['Las baterías', 'Una caldera de carbón', 'Una turbina de viento'],
        0,
      ],
      [
        'industria1',
        'Falta situar los talleres junto al puerto.',
        '¿Para qué se construyó el Arsenal?',
        'La flota necesitaba instalaciones en tierra.',
        ['Para desembarcar mineral', 'Para almacenar grano', 'Para construir y reparar buques'],
        2,
      ],
    ],
  },
  {
    title: 'El barco fantasma',
    prize: 'Leyendas del mar',
    steps: [
      [
        'moros',
        'Una historia de celos y persecución nos lleva a la costa. Escucha la leyenda de la nao.',
        '¿Cómo se llamaba la mujer que amaba don Luis Garre?',
        'Su nombre empieza por la misma letra que Luis.',
        ['Leonor', 'Sol', 'Inés'],
        0,
      ],
      [
        'castillos1',
        'Sigue a los amantes por el monte Sicilia, asociado al castillo de la Atalaya.',
        '¿Hacia dónde se dirigían?',
        'Busca la ensenada al oeste del puerto.',
        ['Cabo de Palos', 'La Algameca', 'La Azohía'],
        1,
      ],
      [
        'ley01',
        'La bruma oculta el desenlace. Recupera la fecha de la aparición legendaria.',
        '¿Cuándo regresa la nave según la tradición?',
        'En pleno verano, al amanecer.',
        ['El primero de enero', 'El día de San Juan', 'El quince de agosto'],
        2,
      ],
    ],
  },
  {
    title: 'El enigma de Torre Ciega',
    prize: 'Epigrafía',
    steps: [
      [
        'ciega',
        'Examina el exterior del monumento junto al camino.',
        '¿Qué falta en las caras de la torre?',
        'Su nombre da una pista.',
        ['Piedras', 'Ventanas', 'Juntas'],
        1,
      ],
      [
        'didio',
        'Compara el aparejo con el de la fotografía de Italia.',
        '¿Qué dibujo forman las piedras?',
        'Imagina una red colocada en diagonal.',
        ['Rombos', 'Círculos', 'Espigas'],
        0,
      ],
      [
        'redescubrimiento',
        'Como en la excavación del teatro, reúne indicios separados. Vuelve a la inscripción de la Torre Ciega.',
        '¿Qué nombre recuperamos gracias a las copias?',
        'Era hijo de Publio.',
        ['Augusto', 'Asdrúbal', 'Tito Didio'],
        2,
      ],
    ],
  },
  {
    title: 'Paseo con Beltrí',
    prize: 'Modernismo',
    steps: [
      [
        'granhotel',
        'Observa el giro de los balcones del Gran Hotel.',
        '¿Quién inició el proyecto que continuó Beltrí?',
        'Busca al otro arquitecto del documental de personajes.',
        ['Tomás Rico', 'Antonio Oliver', 'Isaac Peral'],
        0,
      ],
      [
        'aguirre',
        'El Palacio de Aguirre guarda otra firma del modernismo.',
        '¿Qué motivos rodean los huecos de la fachada?',
        'Fíjate en hojas y tallos.',
        ['Armas', 'Formas vegetales', 'Instrumentos'],
        1,
      ],
      [
        'beltri',
        'Busca una superficie que cambie al acercarte.',
        '¿Qué técnica crea una imagen con piezas diminutas?',
        'Cada pieza aporta un poco de color.',
        ['El grabado', 'La talla', 'El mosaico'],
        2,
      ],
    ],
  },
  {
    title: 'Voces bajo tierra',
    prize: 'Memoria',
    steps: [
      [
        'refugio',
        'Una alarma interrumpe la noche. Busca el acceso al refugio de Cartagena.',
        '¿En qué calle se encuentra el museo?',
        'La calle atraviesa la colina por un túnel.',
        ['Mayor', 'Gisbert', 'Jara'],
        1,
      ],
      [
        'mis04',
        'Las familias descienden bajo la colina. Piensa en el aire que necesitan.',
        '¿Qué limitaba el uso de cada refugio?',
        'El espacio cerrado necesitaba renovar el aire.',
        ['La capacidad y la ventilación', 'El calado del puerto', 'La anchura del ferrocarril'],
        0,
      ],
      [
        'memoria3',
        'Sal al frente marítimo y contrasta el relato con las fotografías aéreas.',
        '¿Qué permite comprobar una fotografía fechada?',
        'Una imagen conserva formas visibles de un momento.',
        [
          'Los pensamientos de cada vecino',
          'La duración de cada alarma',
          'La disposición de los edificios visibles',
        ],
        2,
      ],
    ],
  },
];
let cssLoaded = false;
let volatileQuestState = {};
function loadCss() {
  if (cssLoaded) return;
  cssLoaded = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('./history-hub.css', import.meta.url);
  document.head.append(link);
}
export function openHistory(tab = 'epocas', api = {}) {
  loadCss();
  const d = document.createElement('dialog');
  d.className = 'history-hub';
  d.setAttribute('aria-labelledby', 'history-title');
  const shell = document.createElement('section');
  shell.className = 'hh-shell';
  const h = document.createElement('h2');
  h.id = 'history-title';
  h.textContent = 'Historias de Cartagena';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'hh-close';
  close.textContent = 'Cerrar';
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Secciones de historias');
  const content = document.createElement('div');
  content.className = 'hh-content';
  shell.append(h, close, nav, content);
  d.append(shell);
  document.body.append(d);
  const ids = new Set([
    ...documentaries.flatMap((f) => f.stops.map((s) => s.id)),
    ...specials.flatMap((f) => f.stops.map((s) => s.id)),
  ]);
  let section = ['epocas', 'guias', 'aventuras'].includes(tab) ? tab : 'epocas';
  const storage = (() => {
    try {
      return globalThis.localStorage;
    } catch {
      return null;
    }
  })();
  let state = { ...volatileQuestState };
  try {
    const saved = storage?.getItem('cartagena-history-quests-v2');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) state = { ...state, ...parsed };
    }
  } catch {}
  function persistQuestState() {
    volatileQuestState = { ...state };
    try {
      storage?.setItem('cartagena-history-quests-v2', JSON.stringify(state));
    } catch {}
  }
  function card(title, img, body) {
    const el = document.createElement('article');
    const image = document.createElement('img');
    const plate=img==='punica3'||img==='industria2'?'cronicas/laminas/'+img+'-1':'time-tour/plates/'+img;
    image.src = new URL('../assets/'+plate+'.webp', import.meta.url);
    image.alt = `Ilustración: ${title}`;
    const hh = document.createElement('h3');
    hh.textContent = title;
    const p = document.createElement('p');
    p.textContent = body;
    el.append(image, hh, p);
    return el;
  }
  let playingStage;
  function silence() {
    if (playingStage) {
      const { audio, button } = playingStage;
      playingStage = undefined;
      audio.pause();
      button.textContent = 'Escuchar etapa';
    }
    globalThis.speechSynthesis?.cancel();
    for (const audio of d.querySelectorAll('audio')) audio.pause();
  }
  function playStage(button, url, text) {
    const stopping = playingStage?.button === button;
    silence();
    if (stopping) return;
    const audio = new Audio(url);
    playingStage = { audio, button };
    button.textContent = 'Detener locución';
    const finish = () => {
      if (playingStage?.audio !== audio) return;
      playingStage = undefined;
      button.textContent = 'Escuchar etapa';
    };
    audio.onended = finish;
    audio.play().catch(() => {
      // Puede haber cambiado de etapa mientras se descargaba la voz.
      if (playingStage?.audio !== audio) return;
      try {
        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = 'es-ES';
        speech.onend = speech.onerror = finish;
        globalThis.speechSynthesis.speak(speech);
      } catch {
        finish();
        button.textContent = 'Reintentar locución';
      }
    });
  }
  function render() {
    silence();
    nav.replaceChildren();
    for (const [id, label] of [
      ['epocas', 'Épocas'],
      ['guias', 'Guías'],
      ['aventuras', 'Aventuras'],
    ]) {
      const b = document.createElement('button');
      b.textContent = label;
      b.setAttribute('aria-current', section === id ? 'page' : 'false');
      b.onclick = () => {
        section = id;
        render();
      };
      nav.append(b);
    }
    content.replaceChildren();
    const grid = document.createElement('div');
    grid.className = 'hh-grid';
    if (section === 'epocas')
      for (const [name, id, desc] of eras) {
        if (!ids.has(id) && !Object.hasOwn(timeStops, id)) continue;
        const context={
          punica3:['Siglo III a. C.','per05','Asdrúbal'],
          teatro:['Antigüedad','redescubrimiento','El hallazgo del teatro'],
          castillo:['Edad Media','donsol','Doña Sol y don Mendo'],
          museonaval:['Siglo XVIII','temporal','El temporal de 1723'],
          granhotel:['Entre dos siglos','beltri','Víctor Beltrí'],
          refugio:['1936–1939','mis04','La vida en el refugio'],
          industria2:['Siglos XIX y XX','inventor','Isaac Peral'],
          palacio:['Siglo XXI','memoria1','La transformación de la plaza'],
        }[id];
        const c = card(context[0]+' · '+name, id, desc);
        const more=document.createElement('button');
        more.textContent=context[2];
        more.onclick=()=>{d.close();api.story?.(context[1]);};
        const go=document.createElement('button');
        go.textContent='Visitar en 3D';go.onclick=()=>{d.close();api.go?.(id);};
        const b = document.createElement('button');
        b.textContent = 'Abrir historia';
        b.onclick = () => {
          d.close();
          api.story?.(id);
        };
        const a = document.createElement('button');
        a.textContent = 'Ver archivo de baliza';
        a.onclick = () => {
          d.close();
          api.archive?.(beaconId(id));
        };
        c.append(b, more, a, go);
        grid.append(c);
      }
    if (section === 'guias')
      for (const guide of guides) {
        const c = document.createElement('article');
        const image = document.createElement('img');
        image.src = new URL(`../assets/${guide.plates[0]}`, import.meta.url);
        image.alt = `Lámina de ${guide.name}`;
        const heading = document.createElement('h3');
        heading.textContent = guide.name + ' · Recreación en primera persona';
        const p = document.createElement('p');
        p.textContent = guide.text || `Historia de ${guide.site}.`;
        const listen = document.createElement('button');
        listen.textContent = 'Escuchar narración';
        listen.onclick = () => {
          const synth = globalThis.speechSynthesis;
          if (!synth || typeof globalThis.SpeechSynthesisUtterance !== 'function') {
            listen.textContent = 'Voz no disponible en este dispositivo';
            return;
          }
          try {
            synth.cancel();
            const u = new SpeechSynthesisUtterance(guide.text);
            u.lang = 'es-ES';
            synth.speak(u);
          } catch {
            p.textContent = 'No se pudo iniciar la locución.';
          }
        };
        c.append(image, heading, p, listen);
        if (guide.music) {
          const music = document.createElement('button');
          music.textContent = 'Música de época';
          music.onclick = () => {
            let audio = c.querySelector('audio');
            if (!audio) {
              audio = document.createElement('audio');
              audio.src = new URL(`../assets/time-tour/music/${guide.music}.mp3`, import.meta.url);
              audio.loop = true;
              c.append(audio);
            }
            audio.volume = 0.15;
            if (audio.paused) {
              for (const other of d.querySelectorAll('audio')) other.pause();
            }
            if (audio.paused)
              audio.play().catch(() => {
                p.textContent = 'No se pudo reproducir la música.';
              });
            else audio.pause();
          };
          c.append(music);
        }
        grid.append(c);
      }
    if (section === 'aventuras')
      quests.forEach((q, i) => {
        const saved = Number.isInteger(state[i]) ? Math.min(q.steps.length, state[i]) : 0;
        const c = document.createElement('article');
        const hh = document.createElement('h3');
        hh.textContent = q.title;
        c.append(hh);
        q.steps.forEach(([id, narr, question, hint, choices, key], j) => {
          const box = document.createElement('section');
          box.className = 'hh-stage';
          const p = document.createElement('p');
          p.textContent = `Etapa ${j + 1}: ${narr}`;
          const speak = document.createElement('button');
          speak.textContent = 'Escuchar etapa';
          speak.onclick = () => playStage(speak, stageVoice(i, j), `${narr} ${question}`);
          const ask = document.createElement('fieldset');
          const legend = document.createElement('legend');
          legend.textContent = question;
          ask.append(legend);
          const answer = { options: choices, correct: key };
          const options = answer.options;
          let picked = -1,
            answered = false;
          options.forEach((option, k) => {
            const label = document.createElement('label');
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = `quest-${i}-${j}`;
            radio.value = String(k);
            radio.disabled = j !== saved;
            radio.onchange = () => (picked = k);
            label.append(radio, document.createTextNode(option));
            ask.append(label);
          });
          const feedback = document.createElement('p');
          feedback.setAttribute('aria-live', 'polite');
          const check = document.createElement('button');
          check.textContent = 'Comprobar respuesta';
          check.disabled = j !== saved;
          check.onclick = () => {
            if (picked !== answer.correct) {
              feedback.textContent =
                'Esa respuesta no coincide con la pista. Vuelve a observarla e inténtalo otra vez.';
              return;
            }
            feedback.textContent = `Correcto. ${hint}`;
            answered = true;
            done.disabled = false;
            check.disabled = true;
            options.forEach((_, k) => {
              const r = ask.querySelectorAll('input')[k];
              if (r) r.disabled = true;
            });
          };
          const tip = document.createElement('details');
          const sum = document.createElement('summary');
          sum.textContent = 'Mostrar pista';
          const text = document.createElement('p');
          text.textContent = hint;
          tip.append(sum, text);
          const b = document.createElement('button');
          b.textContent = `Ir a ${timeStops[id] || specials.flatMap((f) => f.stops).find((s) => s.id === id)?.name || documentaries.flatMap((f) => f.stops).find((s) => s.id === id)?.name || id}`;
          b.onclick = () => {
            d.close();
            api.go?.(id);
          };
          const done = document.createElement('button');
          done.textContent = j < saved ? 'Etapa completada' : 'Completar etapa';
          done.disabled = j !== saved || !answered;
          done.onclick = () => {
            state[i] = saved + 1;
            persistQuestState();
            render();
          };
          const story = document.createElement('button');
          story.textContent = 'Ver relato';
          story.onclick = () => {
            d.close();
            api.story?.(id);
          };
          box.append(p, speak, ask, tip, check, feedback, b, story, done);
          c.append(box);
        });
        const status = document.createElement('p');
        status.setAttribute('role', 'status');
        status.textContent =
          saved === q.steps.length
            ? `Premio conseguido: ${q.prize}`
            : `Progreso: ${saved} de ${q.steps.length} etapas`;
        c.append(status);
        grid.append(c);
      });
    content.append(grid);
  }
  close.onclick = () => d.close();
  d.addEventListener(
    'close',
    () => {
      silence();
      d.remove();
    },
    { once: true },
  );
  render();
  d.showModal();
  close.focus();
  return d;
}
