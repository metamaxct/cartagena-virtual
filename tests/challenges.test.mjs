import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createChallenges } from '../src/challenges.js';
import { walkups } from '../src/beacons.js';

const KEY = 'cartagena-desafios-v1';
const photos = [
  { id: 'museonaval', name: 'Museo Naval', x: -197, z: 242 },
  { id: 'cavite', name: 'Monumento a los Héroes de Cavite', x: -88, z: 243 },
  { id: 'arqua', name: 'Museo de Arqueología Subacuática', x: 269, z: 264 },
];

class Element {
  children = [];
  dataset = {};
  style = {};
  open = false;
  className = '';
  textContent = '';
  classList = { toggle() {} };
  append(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  setAttribute(name, value) { this[name] = value; }
  addEventListener(type, cb) { this[type] = cb; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  focus() {}
  querySelector(selector) { return all(this, selector.slice(1))[0]; }
}

function all(node, className) {
  const match = node.className.split(' ').includes(className) ? [node] : [];
  return match.concat(node.children.flatMap(child => all(child, className)));
}

function setup(t, { stored, storageBlocked = false, places = [...walkups, ...photos] } = {}) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let data = stored;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      if (storageBlocked) throw Error('Storage unavailable');
      return { getItem: () => JSON.stringify(data), setItem(key, value) {
        assert.equal(key, KEY);
        data = JSON.parse(value);
      } };
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  function session() {
    const car = { x: 500, z: 500, heading: 0 };
    const guide = { places };
    const nav = { go(target) { this.destination = { ...target }; }, cancel() { this.destination = null; } };
    const doc = { body: new Element(), createElement: () => new Element() };
    let starts = 0;
    const challenges = createChallenges({ car, guide, nav, doc, onStart() {
      assert.equal(challenges.visible, false);
      starts++;
    } });
    const open = () => challenges.open();
    const card = id => all(doc.body, 'challenge-card').find(el => el.dataset.mission === id);
    const button = (id, name = 'challenge-start') => all(card(id), name)[0];
    const arrive = id => {
      const { x, z } = places.find(place => place.id === id);
      Object.assign(car, { x, z });
      challenges.update();
    };
    return { challenges, car, nav, doc, open, button, arrive, get starts() { return starts; } };
  }
  return { session, get saved() { return data; } };
}

test('El reparto guía a pie de baliza y restaura la siguiente parada al continuar', t => {
  const context = setup(t);
  const first = context.session();
  first.open();
  assert.ok(first.challenges.visible);
  first.button('reparto').click();
  assert.equal(first.starts, 1);
  assert.equal(first.nav.destination.id, 'industria1');
  first.arrive('industria1');
  assert.equal(first.nav.destination.id, 'industria2');
  assert.equal(context.saved.active.checkpoint, 1);
  assert.match(all(first.doc.body, 'challenge-hud-step')[0].textContent, /2\/3.*\bm/);
  first.nav.cancel();
  first.car.spec = { walking: true };
  first.challenges.update();
  assert.equal(first.nav.destination.id, 'industria2');

  const restored = context.session();
  restored.arrive('industria2');
  assert.equal(context.saved.active.checkpoint, 1);
  restored.open();
  assert.equal(restored.button('reparto').textContent, 'Continuar');
  restored.button('reparto').click();
  assert.equal(restored.nav.destination.id, 'industria2');
  restored.arrive('industria2');
  restored.arrive('memoria3');
  assert.equal(restored.nav.destination, null);
  assert.deepEqual(context.saved, { completed: ['reparto'], active: null });
  assert.equal(restored.challenges.visible, false);
  assert.match(all(restored.doc.body, 'challenge-hud-target')[0].textContent, /Misión completada/);
});

test('Las fotos solo cuentan si incluyen el objetivo actual y nunca encadenan varias paradas', t => {
  const context = setup(t);
  const game = context.session();
  game.open();
  game.button('fotos').click();
  game.arrive('museonaval');
  game.challenges.photo(['cavite']);
  game.challenges.photo();
  assert.equal(context.saved.active.checkpoint, 0);
  game.challenges.photo(['museonaval', 'cavite']);
  assert.equal(context.saved.active.checkpoint, 1);
  game.challenges.photo(['museonaval']);
  assert.equal(context.saved.active.checkpoint, 1);
  game.challenges.photo(['cavite']);
  game.challenges.photo(['arqua']);
  assert.deepEqual(context.saved, { completed: ['fotos'], active: null });
});

test('Cerrar el diálogo conserva la misión y cancelarla conserva las medallas previas y un GPS ajeno', t => {
  const context = setup(t, { stored: ['fotos'] });
  const game = context.session();
  game.open();
  assert.equal(game.button('fotos').textContent, 'Repetir');
  game.button('tesoro').click();
  game.arrive('pasion1');
  game.nav.go({ id: 'destino-manual' });
  game.open();
  assert.ok(game.button('fotos').disabled);
  game.challenges.close();
  assert.deepEqual(context.saved.active, { id: 'tesoro', checkpoint: 1 });
  game.open();
  game.button('tesoro', 'challenge-cancel').click();
  assert.equal(game.nav.destination.id, 'destino-manual');
  assert.deepEqual(context.saved, { completed: ['fotos'], active: null });
  assert.equal(game.button('tesoro').textContent, 'Empezar');
  assert.equal(game.button('fotos').disabled, false);
});

test('El progreso en sesión funciona sin almacenamiento y no se recogen pistas desde el dron', t => {
  const game = setup(t, { storageBlocked: true }).session();
  game.open();
  game.button('tesoro').click();
  game.car.air = { y: 25 };
  game.arrive('pasion1');
  assert.equal(game.nav.destination.id, 'pasion1');
  delete game.car.air;
  game.challenges.update();
  assert.equal(game.nav.destination.id, 'pasion2');
});
