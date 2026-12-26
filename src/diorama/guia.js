// Recorrido guiado en pantalla: la voz marca el tiempo; la cámara y los subtítulos la siguen.
import {progress,remember} from '../mini-links.js';
import { monta } from './recorrido.js';
import { di, idioma } from './idioma.js';
import { conRecorrido } from './catalogo.js';

const VOZ = './assets/dioramas/voz/', $ = (q) => document.querySelector(q), reloj = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch { /* solo esta sesión */ } };
const recuerda = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

export function guia(d, id, { quieto = false } = {}) {
  const caja = $('#guia'), sub = $('#subtitulo'), aviso = $('#guia-aviso'), barra = $('#guia-momento'), tiempo = $('#guia-tiempo'), capitulo = $('#guia-escena'), velo = $('#guia-velo'), empieza = $('#recorrido');
  let savedAt=-1, finished=false;
  function checkpoint(){
    if(!abierta || finished || !G || cambia)return;
    savedAt=t;
    remember(id,{t,lang,phrase:G.tiempos.findLastIndex(([a])=>a<=t)});
  }
  addEventListener('pagehide',checkpoint);
  const pistas = new Map(); // Un solo reproductor, puesto en marcha dentro de la pulsación: el iPhone solo deja sonar así
  const voz = new Audio(), direccion = (l) => new URL(`${VOZ}${id}-${l}.mp3`, location.href).href; voz.preload = 'auto';
  let G = null, audio = null, lang = '', t = 0, marcha = false, abierta = false, espera = false, cambia = false, escondida = false, turno = 0, plano = -1, dibujada = '', techo = null, subs = recuerda('maquetas-subtitulos') !== 'no', guion;
  empieza.hidden = !conRecorrido.has(id);

  // Pista de un idioma: tiempos de las frases y voz. Sin la voz, los mismos tiempos sirven para ir con subtítulos.
  function pista(l) {
    if (!pistas.has(l)) pistas.set(l, (async () => {
      const pide = async (f) => { const r = await fetch(VOZ + f); if (!r.ok) throw Error(`${r.status} ${f}`); return r; };
      guion ||= import(`./recorridos/${id}.js`); const [{ recorrido }, tiempos] = await Promise.all([guion, pide(`${id}-${l}.json`).then((r) => r.json())]);
      return monta(recorrido, tiempos);
    })().catch((e) => { pistas.delete(l); throw e; }));
    return pistas.get(l);
  }
  voz.onwaiting = () => { espera = !!audio; }; voz.onplaying = voz.onpause = () => { espera = false; }; voz.onloadedmetadata = () => { if (abierta && Math.abs(voz.currentTime - t) > 0.3) voz.currentTime = t; }; voz.onerror = () => { if (audio) sinVoz(); };
  const sinVoz = () => { audio = null; espera = false; aviso.textContent = di('sinVoz'); aviso.hidden = false; pinta(true); };
  async function suena() {
    if (!audio) return; if (audio.readyState) audio.currentTime = Math.min(t, G.dur - 0.05); espera = true;
    try { await audio.play(); } catch (e) { if (!audio || e.name === 'AbortError') return; if (e.name === 'NotAllowedError') anda(false); else sinVoz(); } // sin permiso: espera a que se pulse Continuar
  }
  function anda(v) {
    if(!v)checkpoint();
    if (!G || !abierta) return; if (v && t >= G.dur - 0.05) t = 0;
    marcha = v; if (v) { if (!quieto) d.pausa(true); d.guiar(cuadro); plano = -1; suena(); } else { velo.style.opacity = 0; audio?.pause(); d.guiar(null); } d.son?.atenua(v); pinta(true);
  }
  function salta(s, ya) { t = Math.max(0, Math.min(G.dur - 0.1, s)); plano = -1; if (audio) audio.currentTime = t; if (!marcha) anda(true); d.guiar(cuadro, ya); pinta(true); }
  const escena = (n) => { const i = G.escena(t); salta(n < 0 && t - G.escenas[i] > 3 ? G.escenas[i] : i + n >= G.escenas.length ? G.dur - 0.1 : G.escenas[Math.max(0, i + n)]); };

  // La llama el visor en cada cuadro y espera de vuelta el encuadre
  function cuadro(dt) {
    if (marcha && !espera && !cambia) { t += dt; if (audio && !audio.paused) { const falta = audio.currentTime - t; t += Math.abs(falta) > 0.3 ? falta : falta * Math.min(1, dt * 2.5); } }
    if(marcha && Math.abs(t-savedAt)>=5)checkpoint();
    if (t >= G.dur) { t = G.dur; acaba(); return null; }
    const i = G.plano(t); if (i !== plano) { plano = i; const p = G.planos[i]; d.abre(!!p.abre); if (p.aplaude && marcha) d.obra.aplaudir?.(p.aplaude); if (p.hora && marcha) d.hora(p.hora[0] + t - p.desde, p.hora[1]); }
    velo.style.opacity = G.velo(t); pinta(); return G.pose(t, quieto);
  }
  function pinta(todo) {
    if (!G) return; const i = G.frase(t), f = i < 0 ? '' : lang === 'fr' ? G.frases[i].fr.replace(/ ([:;?!»])/g, '\u00a0$1') : G.frases[i][lang], e = G.escena(t), firma = [f, e, Math.floor(t), lang, subs].join('|');
    if (!todo && firma === dibujada) return; dibujada = firma;
    const texto = subs || !audio ? f : ''; if (sub.textContent !== texto) sub.textContent = texto; sub.hidden = !texto; sub.lang = lang;
    barra.max = G.dur; barra.value = t; barra.style.setProperty('--hecho', `${(100 * t) / G.dur}%`); barra.setAttribute('aria-valuetext', `${reloj(t)} / ${reloj(G.dur)}`);
    tiempo.textContent = `${reloj(t)} / ${reloj(G.dur)}`; capitulo.textContent = `${e + 1}/${G.escenas.length} · ${G.escenaTitulo[e][lang]}`;
    $('#guia-marcha').textContent = marcha ? '❚❚' : '▶'; $('#guia-marcha').setAttribute('aria-label', di(marcha ? 'pausa' : 'sigue')); $('#guia-marcha').title = di(marcha ? 'pausa' : 'sigue'); $('#guia-subtitulos').setAttribute('aria-pressed', subs);
    caja.classList.toggle('parada', !marcha);
  }
  async function pon(l) { // cambia de idioma sin perder el hilo: sigue en la misma frase
    const mio = ++turno; cambia = true; audio = voz; aviso.hidden = true; if (voz.src !== direccion(l) || voz.error) { voz.pause(); voz.src = direccion(l); } if (!abierta || marcha) voz.play().catch(() => {}); // dentro de la pulsación
    const nuevo = await pista(l); if (mio !== turno) return false;
    if (G && lang !== l) { const i = G.tiempos.findLastIndex(([a]) => a <= t); t = i < 0 ? 0 : nuevo.tiempos[i][0]; }
    G = nuevo; lang = l; cambia = false; plano = -1; if (voz.error) sinVoz(); return true;
  }
  async function abre() {
    empieza.disabled = true; empieza.setAttribute('aria-busy', true);
    try { if (!(await pon(idioma()))) return;
      const saved=progress(id);
      finished=false;
      t=saved.lang===lang ? Number(saved.t)||0 : G.tiempos[saved.phrase]?.[0]??0;
      if(t<0 || t>=G.dur)t=0;
      techo = d.techado; if (d.obra.boton.quita ? !techo : techo) d.techo(!!d.obra.boton.quita); abierta = true; caja.hidden = false; document.body.classList.add('guiado'); anda(true); $('#guia-marcha').focus({ preventScroll: true }); }
    catch (e) { console.error(e); } finally { empieza.disabled = false; empieza.removeAttribute('aria-busy'); }
  }
  function cierra() { if (!abierta) return; checkpoint(); turno++; marcha = abierta = false; velo.style.opacity = 0; audio?.pause(); d.guiar(null); d.son?.atenua(false); d.abre(false); if (techo !== d.techado) d.techo(techo); caja.hidden = true; document.body.classList.remove('guiado'); d.ir('conjunto'); empieza.focus({ preventScroll: true }); }
  function acaba() {
    finished=true;
    remember(id,{done:true,t:0,phrase:0});
    marcha=false;
    audio?.pause();
    queueMicrotask(()=>{
      cierra();
      const seq=new URLSearchParams(location.search).get('serie')?.split(',')??[];
      const i=seq.indexOf(id);
      if(i>=0 && conRecorrido.has(seq[i+1]))location.hash=seq[i+1];
    });
  }

  const queue=new URLSearchParams(location.search).get('serie')?.split(',')??[];
  if(queue.includes(id)){
    queueMicrotask(abre);
    // Solo se anticipa la pista próxima cuando la visita ya está en marcha.
    let prefetched=false;
    voz.addEventListener('timeupdate',()=>{
      if(prefetched || !abierta || !G || !marcha || G.dur-t>18 ||
        navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType))return;
      const next=queue[queue.indexOf(id)+1];
      if(!conRecorrido.has(next))return;
      prefetched=true;
      const link=document.createElement('link');
      link.rel='prefetch';link.as='audio';link.href=VOZ+next+'-'+lang+'.mp3';
      document.head.append(link);
    });
  }
  empieza.onclick = abre; $('#guia-marcha').onclick = () => anda(!marcha); $('#guia-antes').onclick = () => escena(-1); $('#guia-luego').onclick = () => escena(1); $('#guia-salir').onclick = cierra;
  $('#guia-subtitulos').onclick = () => { subs = !subs; guarda('maquetas-subtitulos', subs ? 'si' : 'no'); pinta(true); };
  barra.oninput = () => salta(+barra.value);
  addEventListener('keydown', (e) => {
    if (!abierta || $('#coleccion').open || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), en = e.target;
    const hace = k === 'escape' ? cierra : k === ' ' && !(en instanceof HTMLButtonElement || en instanceof HTMLAnchorElement || en instanceof HTMLSelectElement) ? () => anda(!marcha) : k === 's' && !(en instanceof HTMLSelectElement) ? $('#guia-subtitulos').onclick : null;
    if (hace && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); hace(); }
  }, true);
  document.addEventListener('visibilitychange', () => { if (!abierta) return; if (document.hidden) { escondida = marcha; if (marcha) anda(false); } else if (escondida) { escondida = false; anda(true); } });
  addEventListener('pagehide', () => audio?.pause());
  return {
    get abierta() { return abierta; }, get t() { return t; }, get marcha() { return marcha; }, get recorrido() { return G; }, salta, cierra, abre,
    tocada() { if (abierta && marcha) anda(false); }, // al arrastrar o acercar, la visita espera
    async idioma(l) { if (!abierta) return; const iba = marcha; try { if (await pon(l) && abierta) { if (iba) anda(true); else pinta(true); } } catch (e) { console.error(e); cambia = false; } },
  };
}
