import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildAgentFiles } from '../src/agent-data.mjs';
import { makeExample } from '../../tools/cli/src/example.mjs';
import { gameplayRow } from '../../scripts/gameplay-row.ts';

const base = 'https://tavlei.github.io/tavlei-fx/catalog/';
const revision = 'a'.repeat(40);
const read = (path) => JSON.parse(readFileSync(new URL('../../' + path, import.meta.url), 'utf8'));
const rig = read('spec/render-rig.json');
function publish(slug, change = () => {}) {
  const fx = read('effects/' + slug + '.fx.json');
  const {
    id,
    defaultElement: element,
    taxonomy: { role },
  } = fx;
  const row = {
    ...gameplayRow(fx, rig),
    slug,
    element,
    source: 'https://github.com/tavlei/tavlei-fx/blob/' + revision + '/effects/' + slug + '.fx.ts',
  };
  const effect = { id, role, synonyms: { en: ['name'], ru: [], zh: [], ja: [] } };
  change(row);
  const files = buildAgentFiles([{ rows: [row], effect }], base, revision, () => fx);
  const index = JSON.parse(files.get('index.json'));
  const path = 'en/effects/' + id + '/index.json';
  expect(index.effects[0].url).toEqual(base + path);
  const detail = JSON.parse(files.get(path));
  const hooks = JSON.parse(files.get('en/effects/' + id + '/events.json'));
  expect(hooks.effect).toEqual(base + path);
  return { fx, variant: detail.variants[0], hooks };
}

it.each(['projectile/orb/toon', 'portal/vertical/realistic', 'status/burn/toon'])(
  'matches the CLI and MCP calls, cleanup, assets and preview of %s',
  (slug) => {
    const { fx, variant } = publish(slug);
    for (const { element, three, unity, preview } of variant.examples) {
      const cli = makeExample(fx, element);
      expect(three.source).toEqual(cli.source);
      expect(three.cleanup).toEqual(cli.cleanup);
      expect(unity).toEqual(cli.unity);
      expect(preview).toEqual(cli.preview);
      expect(variant.assets.map((a) => a.path)).toEqual(cli.assets);
    }
  },
);

it.each(['projectile/missile/toon', 'aura/wings/realistic', 'nova/ring/toon', 'status/burn/toon'])(
  'returns the same gameplay task, calls and link as the local tools for %s',
  (slug) => {
    const { fx, hooks } = publish(slug);
    expect(hooks.examples.length).toEqual(Object.keys(fx.elements).length);
    for (const { element, style, events } of hooks.examples) {
      expect(style).toEqual(fx.style);
      expect(events.length).toBeGreaterThan(0);
      for (const hook of events)
        expect(hook).toEqual(makeExample(fx, element, { event: hook.event }).gameplay);
    }
  },
);

it('rejects unbuilt palette combinations, duplicate entries and local paths', () => {
  const publishOrb = (change) => publish('projectile/orb/toon', change);
  expect(() => publishOrb((row) => row.elements.push('unpublished'))).toThrow(/Unmatched/);
  expect(() => publishOrb((row) => row.elements.fill(row.element))).toThrow(/Unmatched/);
  expect(() =>
    publishOrb((row) => {
      row.source = 'file:///draft';
    }),
  ).toThrow();
});
