// Cross-check the static responses against the pages, files and code that ship.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { gameEvents } from '../../scripts/game-events.mjs';
import { indexSchema, effectSchema, gameplaySchema } from '../src/agent-data.mjs';
import { assetsFor } from '../../scripts/fx-assets.mjs';
import { callFor, endCall, unityExample, gameplayFor } from '../../scripts/effect-call.mjs';

const base = 'https://tavlei.github.io/tavlei-fx/catalog/';
export function checkAgents(root, text, ids) {
  const data = (path) => JSON.parse(text(path));
  const index = indexSchema.parse(data('index.json'));
  assert.equal(index.$schema, data('index.schema.json').$id);
  const schema = data('effect.schema.json').$id;
  const hooksSchema = data('gameplay.schema.json').$id;
  let calls = 0;
  assert.equal(index.effects.length, ids.size);
  assert.deepEqual(new Set(index.effects.map((e) => e.id)), ids);
  for (const { id, url, variants } of index.effects) {
    const path = 'en/effects/' + id + '/';
    const page = base + path;
    assert.equal(url, page + 'index.json');
    const html = text(path + 'index.html');
    assert.ok(html.includes('type="application/json" href="' + url + '"'));
    const detail = effectSchema.parse(data(path + 'index.json'));
    const { rows } = JSON.parse(
      html.match(/<script id="study" type="application\/json">([^<]+)<\/script>/)[1],
    );
    const hooks = gameplaySchema.parse(data(path + 'events.json'));
    assert.equal(hooks.$schema, hooksSchema);
    assert.equal(hooks.sourceRevision, index.sourceRevision);
    assert.equal(hooks.id, id);
    assert.equal(hooks.effect, url);
    assert.ok(html.includes('href="' + page + 'events.json"'));
    assert.ok(text(path + 'index.md').includes(page + 'events.json'));
    const expected = rows.flatMap((row) => row.elements.map((element) => ({
      style: row.style,
      element,
      events: gameEvents(row).map((event) => gameplayFor(row, element, event)),
    })));
    assert.deepEqual(hooks.examples, expected);
    for (const example of expected) calls += example.events.length;
    assert.equal(detail.$schema, schema);
    assert.equal(detail.sourceRevision, index.sourceRevision);
    assert.equal(detail.id, id);
    assert.equal(detail.page, page);
    assert.equal(detail.markdown, page + 'index.md');
    assert.deepEqual(
      detail.variants.map((v) => v.style),
      rows.map((r) => r.style),
    );
    assert.equal(variants.length, rows.length);
    for (const [i, row] of rows.entries()) {
      const v = detail.variants[i];
      const fx = data('data/' + row.slug + '.json');
      const { lifecycle, perf, attach } = fx.taxonomy;
      const summary = { style: fx.style, elements: Object.keys(fx.elements), lifecycle, attach, perf };
      assert.deepEqual(variants[i], summary);
      for (const [key, value] of Object.entries(summary)) assert.deepEqual(v[key], value);
      assert.equal(v.defaultElement, fx.defaultElement);
      assert.equal(v.source, row.source);
      assert.equal(v.fxir, base + 'data/' + row.slug + '.json');
      assert.equal(v.poster, base + 'thumbs/' + row.slug + '.png');
      assert.deepEqual(
        v.assets.map((a) => a.path),
        assetsFor(fx)
          .sort()
          .map((p) => 'assets/' + p),
      );
      for (const asset of v.assets) {
        assert.equal(asset.url, base + asset.path);
        assert.equal(asset.provenance, asset.url + '.provenance.json');
        for (const suffix of ['', '.provenance.json']) assert.ok(existsSync(join(root, asset.path + suffix)));
      }
      assert.deepEqual(
        v.examples.map((e) => e.element),
        row.elements,
      );
      for (const { element, preview, three, unity } of v.examples) {
        assert.equal(preview, page + '?style=' + row.style + '&element=' + element);
        assert.equal(three.source, callFor(row, element));
        assert.equal(three.cleanup, endCall(row));
        assert.deepEqual(unity, unityExample(row, element));
      }
    }
  }
  console.log('Verified', calls, 'gameplay responses');
  console.log('Verified JSON links, assets and both engine examples for', ids.size, 'effects');
}
