import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('la interfaz arranca simplificada y la hoja de la ayuda se carga y se guarda en caché', () => {
  const html = read('index.html');
  assert.match(html, /<body class="simple">/);
  assert.match(html, /<link rel="stylesheet" href="\.\/src\/hud\.css">/);
  assert.match(read('sw.js'), /'src\/hud\.css'/);
});

test('la interfaz simplificada deja calle, mapa, velocidad y balizas, y esconde el resto', () => {
  const css = read('src/hud.css');
  for (const id of ['explore', 'vehicles', 'camera-buttons', 'map-open']) assert.ok(css.includes('body.simple #' + id), id);
  // Las balizas y la velocidad nunca se esconden en ese modo.
  const hidden = css.slice(css.indexOf('body.simple #explore'), css.indexOf('display: none !important'));
  for (const id of ['#speed', '#minimap', '#street', 'guide']) assert.ok(!hidden.includes(id), id);
});

test('el botón del ojo y la tecla O alternan la ayuda, y el minimapa abre el mapa', () => {
  const main = read('src/main.js');
  assert.match(main, /classList\.toggle\('simple'\)/);
  assert.match(main, /KeyO[^\n]*toggleHelp\(\)/);
  assert.match(main, /mini\.addEventListener\('click'/);
});
