import { readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createYesterday, STREET_VIEWS, YESTERDAY_STOPS } from '../src/yesterday.js';

test('each historical stop has an archived JPEG, a documented modern JPEG and a map view', async () => {
  assert.equal(YESTERDAY_STOPS.length,53);
  assert.deepEqual(STREET_VIEWS.map(stop => stop.id), ['palacio', 'puerto', 'arsenal']);

  for (const stop of [...STREET_VIEWS,...YESTERDAY_STOPS]) {
    for (const coordinate of [stop.x, stop.z, stop.heading, stop.altitude]) {
      assert.ok(Number.isFinite(coordinate), stop.id);
    }
    assert.ok(stop.description);
    for (const picture of [stop.past, stop.present]) {
      assert.match(picture.source, /^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|www\.ign\.es\/wms)/);
      assert.ok(picture.author && picture.license && picture.alt && picture.date, picture.file);
      const data = await readFile(new URL('../assets/history/' + picture.file, import.meta.url));
      assert.equal(data.readUInt16BE(), 0xffd8, picture.file);
      assert.equal(data.readUInt16BE(data.length - 2), 0xffd9, picture.file);
    }
  }
});

test('the archive can be initialized before a document exists', () => {
  const yesterday = createYesterday({ doc: null });
  yesterday.open('arsenal');
  yesterday.close();
  assert.equal(yesterday.visible, false);
});
