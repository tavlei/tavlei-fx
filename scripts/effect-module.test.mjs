import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { moduleGuide, packModule } from '../examples/previews/module.mjs';

const slug = 'nova/shard/toon';
const effect = readFileSync('effects/' + slug + '.fx.json');
const image = 'textures/toon/frost_flake.png';
const png = readFileSync(image);
const source = Buffer.from('// Tavlei FX single effect module v1\nexport default __TAVLEI_EFFECT__;');
const files = {
  ['data/' + slug + '.json']: effect,
  ['assets/' + image]: png,
  ['assets/' + image + '.provenance.json']: readFileSync(image + '.provenance.json'),
  'kit/effect.mjs.txt': source,
};
function build(options, overrides = {}, signal = new AbortController().signal) {
  const read = (path) => {
    assert.ok(Object.hasOwn(files, path), path);
    return overrides[path] ?? files[path];
  };
  return packModule({ slug, element: 'ice', ...options }, read, signal);
}

test('A preview can show the exact instructions before reading the runtime or artwork', async () => {
  for (const id of ['shield/dome', 'pickup/coin', 'nova/shard', 'status/burn']) {
    const fx = JSON.parse(readFileSync('effects/' + id + '/toon.fx.json'));
    const choice = { slug: id + '/toon', element: fx.defaultElement, study: true, event: 'user-supplied' };
    const guide = moduleGuide(fx, choice);
    const reaction = /^(shield|pickup)\//.test(id);
    assert.equal(guide.task.includes('handle.proc()'), reaction);
    assert.equal(guide.replay.length > 0, reaction);
    assert.ok(guide.task.includes(guide.filename));
    assert.ok(guide.task.includes('study in review'));
    assert.doesNotMatch(guide.task + guide.snippet, /user-supplied/);
  }
  const choice = { slug, element: 'ice', event: 'landing', study: true };
  const guide = moduleGuide(JSON.parse(effect), choice);
  const data = await build(choice);
  assert.equal(data.task, guide.task);
  for (const line of (guide.setup + '\n' + guide.snippet).split('\n'))
    assert.ok(new TextDecoder().decode(data.bytes).includes('// ' + line + '\n'));
  assert.match(guide.snippet, /landingPoint/);
  assert.throws(
    () => moduleGuide(JSON.parse(effect), { ...choice, slug: 'nova/ring/toon' }),
    /Selection changed/,
  );
});

test('A downloaded file, its task and the preview agree on the event, element and name', async () => {
  const result = await build({ event: 'landing' });
  assert.equal(result.filename, 'tavlei-nova-shard-toon-ice.mjs');
  const code = new TextDecoder().decode(result.bytes);
  for (const text of [code, result.task]) {
    assert.ok(text.includes(result.filename));
    assert.match(text, /await createFx/);
    assert.match(text, /fx\.play\('nova\/shard:ice', \{ at: landingPoint/);
    assert.match(text, /fx\.dispose\(\)/);
  }
  assert.doesNotMatch(result.task, /npm install|serve the selected assets/);
  const raw = Buffer.from(result.bytes).toString('base64');
  const { default: payload } = await import('data:text/javascript;base64,' + raw);
  assert.deepEqual(payload.effect, JSON.parse(effect));
  assert.deepEqual(payload.provenance[image], JSON.parse(files['assets/' + image + '.provenance.json']));
  assert.equal(payload.images[image], 'data:image/png;base64,' + png.toString('base64'));
  assert.equal(payload.element, 'ice');
});

test('Only the selected files are requested. A missing file or changed selection fails the export', async () => {
  await assert.rejects(build({ slug: 'nova/../toon' }), /Invalid selection/);
  await assert.rejects(build({ element: 'missing' }), /Selection changed/);
  await assert.rejects(
    build({}, { 'kit/effect.mjs.txt': Buffer.from('<html>404</html>') }),
    /Unexpected runtime/,
  );
  await assert.rejects(build({}, { ['assets/' + image]: Buffer.from('404') }), /Invalid texture/);
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(build({}, {}, controller.signal), { name: 'AbortError' });
});

test('Asset credits stay JSON data. Free text is absent from the module and task', async () => {
  const credit = { notes: 'line\u2028$&\n</script>\n\\quote" and backtick `' };
  const result = await build(
    { event: 'unrecognized-trigger' },
    {
      ['assets/' + image + '.provenance.json']: Buffer.from(JSON.stringify(credit)),
    },
  );
  const { default: payload } = await import(
    'data:text/javascript;base64,' + Buffer.from(result.bytes).toString('base64')
  );
  assert.deepEqual(payload.provenance[image], credit);
  assert.doesNotMatch(new TextDecoder().decode(result.bytes), /<\/script>|unrecognized-trigger/);
  assert.doesNotMatch(result.task, /unrecognized-trigger/);
});
