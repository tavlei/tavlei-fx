import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matches, selectClip, still, task, permalink, snippet } from './catalog.mjs';

const model = {
  id: 'panda-steamer',
  title: 'Panda steamer',
  ru: 'Пароварка панды',
  collection: 'Festival',
  studies: [{ slug: 'spawn/panda_steamer/toon' }],
  aliases: ['bamboo steamer', 'бамбуковая пароварка', '蒸笼'],
  sockets: ['pickup'],
  file: 'Models/tavlei-panda-steamer.glb',
  gzip: 'https://tavlei.github.io/tavlei-fx/models/glb/tavlei-panda-steamer.glb.gz',
  sha256: 'a'.repeat(64),
  clips: [
    { name: 'Build', seconds: 0.848, events: { built: 0.848 } },
    { name: 'Cook', seconds: 1.629, events: { ready: 1.629 } },
    { name: 'Serve', seconds: 1.223, events: { collect: 0.587, reset: 1.103 } },
  ],
};
test('search combines file names, aliases, sockets and events on one model', () => {
  for (const term of ['PANDA_steamer', 'парОварка bamboo', 'pickup collect', '蒸笼', model.file, 'toon']) {
    assert(matches(model, term), term);
  }
  assert(matches(model, 'bamboo', 'Cook', 'Festival'));
  assert(!matches(model, 'bamboo', 'Fire'));
  assert(!matches(model, 'bamboo', '', 'Patrol'));
  assert(!matches(model, 'pickup muzzle'));
});

test('one frame has one shareable timestamp and an agent task in either language', () => {
  const clip = selectClip(model, 'missing');
  assert.equal(clip.name, 'Serve');
  assert.equal(still(clip), 0.587);
  assert.equal(still(clip, null), 0.587);
  assert.equal(still(clip, 'NaN'), 0.587);
  assert.equal(still(clip, '-1'), 0);
  assert.equal(still(clip, '9'), clip.seconds);
  assert.equal(still(clip, '0'), 0);
  for (const ru of [true, false]) {
    const link = new URL(permalink(model, clip, 0.587, ru));
    assert.equal(link.origin, 'https://tavlei.github.io');
    assert.equal(link.searchParams.has('lang'), ru);
    assert.equal(still(selectClip(model, link.searchParams.get('clip')), link.searchParams.get('at')), 0.587);
    const prompt = task(model, clip, 0.587, ru);
    for (const field of [link.href, model.sha256, model.gzip, 'pickup', 'collect', 'Serve', model.file])
      assert(prompt.includes(field), field);
    assert(!task(model, clip, 0.5, ru).includes('collect'));
  }
});

test('generated three.js example samples the right clip and handles optional sockets', () => {
  const clip = selectClip(model, 'Cook');
  const code = snippet(model, clip, clip.seconds);
  assert.match(code, /tavlei-panda-steamer\.glb/);
  assert.match(code, /findByName\(gltf.animations, 'Cook'\)/);
  assert.match(code, /Math.min\(1.629, clip.duration\)/);
  assert.match(code, /getObjectByName\('pickup'\)/);
  assert.match(code, /getWorldPosition/);
  assert(!snippet({ ...model, sockets: [] }, clip, 0).includes('socket'));
});
