import {completed,modelCount} from './mini-links.js';
import { documentaries, beaconId } from './beacons.js';
import { specials } from './beacon-stories.js';
import { films, trails, timeStops } from './visits.js';
import { VEHICLES } from './vehicles.js';

export function destinations(places) {
  const links = [];
  const add = (type, id, name, action) => links.push({ type, id, name, action });
  for (const [id, title] of Object.entries(timeStops)) add('historia', id, title, 'story');
  for (const film of [...documentaries, ...specials]) {
    for (const s of film.stops) add(film.key === 'leyendas' ? 'leyenda' : 'historia', s.id, s.name, 'story');
  }
  for (const p of places) add('lugar', p.id, p.name, 'go');
  for (const [i, t] of trails.entries())
    add('ruta', ['romana', 'modernista', 'militar', 'maritima'][i], t[0], films[i]);
  for (const f of documentaries)
    add(
      'ruta',
      f.key,
      f.title,
      f.stops.map((s) => s.id),
    );
  for (const [id, v] of Object.entries(VEHICLES)) add('vehiculo', id, v.name, 'drive');
  return links;
}
export function resolveLink(query, links) {
  const aliases = {
    'teatro-romano': 'teatro',
    'dona-sol': 'donsol',
    'barco-fantasma': 'ley01',
    'isaac-peral': 'inventor',
    'carmen-conde': 'per02',
  };
  for (const [type, raw] of new URLSearchParams(query)) {
    const id = Object.hasOwn(aliases, raw) ? aliases[raw] : raw;
    const match = links.find(
      (l) => l.id === id && (l.type === type || (type === 'historia' && l.type === 'leyenda')),
    );
    if (match) return match;
  }
}
function sharePanel(links, current) {
  const modal = document.createElement('dialog');
  modal.className = 'portal-dialog';
  modal.innerHTML =
    '<button class="dismiss">Cerrar</button><h2>Compartir Cartagena</h2><label>Destino<select></select></label><canvas aria-label="Código QR"></canvas><input readonly aria-label="Enlace directo"><button>Copiar enlace</button> <button>Compartir</button> <button>Guardar QR</button><p role="status"></p>';
  const [close, copy, send, save] = modal.querySelectorAll('button'),
    select = modal.querySelector('select'),
    url = modal.querySelector('input'),
    qr = modal.querySelector('canvas'),
    status = modal.querySelector('p');
  for (const l of links) select.add(new Option(l.type + ' · ' + l.name, l.type + '=' + l.id));
  if (current) select.value = 'lugar=' + current;
  select.onchange = async () => {
    url.value = new URL('?' + select.value, location.href).href;
    status.textContent = '';
    const { default: QR } = await import('../vendor/qr.js');
    const code = new QR(-1, 0);
    code.addData(url.value);
    code.make();
    qr.width = qr.height = (code.modules.length + 8) * 10;
    const ctx = qr.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, qr.width, qr.height);
    ctx.fillStyle = 'black';
    code.modules.forEach((row, y) =>
      row.forEach((on, x) => {
        if (on) ctx.fillRect(40 + x * 10, 40 + y * 10, 10, 10);
      }),
    );
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url.value);
      status.textContent = 'Enlace copiado';
    } catch {
      url.select();
      status.textContent = 'Copia el texto seleccionado';
    }
  };
  send.hidden = !navigator.share;
  send.onclick = () => navigator.share({ title: 'Cartagena Virtual', url: url.value }).catch(() => {});
  save.onclick = () => {
    const a = document.createElement('a');
    a.href = qr.toDataURL();
    a.download = 'Cartagena-' + select.value + '.png';
    a.click();
  };
  close.onclick = () => modal.close();
  modal.onclose = () => modal.remove();
  document.body.append(modal);
  modal.showModal();
  select.onchange();
}

export function setupPortal({ guide, visits, cinematic, go, drive, archive }) {
  const el = (id) => document.getElementById(id),
    home = el('welcome'),
    panel = el('portal');
  const links = destinations(guide.places);
  const api = {
    story: (id) => visits.watch(id),
    archive,
    go: (id) => {
      const p = guide.places.find((p) => p.id === beaconId(id));
      if (p) go(p);
    },
  };
  const target = resolveLink(location.search, links);
  const direct = el('open-target');
  if (target) {
    direct.hidden = false;
    direct.textContent = 'Abrir · ' + target.name;
    direct.onclick = () =>
      Array.isArray(target.action)
        ? visits.watch(target.action[0], true)
        : target.action === 'drive'
          ? drive(target.id)
          : api[target.action](target.id);
  }
  function page(landing) {
    home.classList.toggle('landing', landing);
    home.scrollTop = 0;
    (landing ? (target ? direct : el('prepare')) : el('play')).focus();
  }
  const sea=el('sea-start');
  if(sea)sea.onclick=()=>{
    el('missions4').click();
    const card=document.querySelector('[data-kind="mar"]');
    card?.scrollIntoView({block:'start'});
    card?.querySelector('button')?.focus({preventScroll:true});
  };
  const n=completed();
  if(n)el('four-cities').dataset.progress=n+' / '+modelCount+' ✓';
  el('prepare').onclick = () => page(false);
  el('back-portal').onclick = () => page(true);
  el('quick-tour').onclick = () => drive('tuktuk');
  el('intro-flight').onclick = () => {
    cinematic.open();
    cinematic.startIntro(el('start-sound').checked);
  };
  el('docs4').onclick = () => {
    visits.show('chronicles');
  };
  el('routes4').onclick = () => {
    visits.show('routes');
  };
  for (const b of document.querySelectorAll('[data-hub]'))
    b.onclick = async () => {
      const tab = b.dataset.hub;
      if (tab === 'album') return (await import('./travel-album.js')).openAlbum(() => visits.show('album'));
      if (tab === 'share') return sharePanel(links, guide.active?.id);
      if (tab === 'access') return el('access4').showModal();
      (await import('./history-hub.js')).openHistory(tab, api);
    };
  const prefs = el('access4');
  for (const input of prefs.querySelectorAll('input')) {
    const name = input.name;
    try {
      input.checked = localStorage.getItem('cv-' + name) === '1';
    } catch {}
    const apply = () => document.body.classList.toggle('cv-' + name, input.checked);
    apply();
    input.onchange = () => {
      apply();
      try {
        localStorage.setItem('cv-' + name, input.checked ? '1' : '0');
      } catch {}
    };
  }
  panel.onkeydown = (e) => e.stopPropagation();
  page(true);
}
