import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadCore, repoRoot, showEffect } from '../src/core';
const core = loadCore();

it('links each supported palette to the matching gallery call, including unrated variants', () => {
  let seen = 0;
  for (const [id, styles] of core.files) {
    const base = showEffect(core, id);
    if (!base.ok) throw Error(id);
    expect(base.examples.map((x) => x.style)).toEqual([...styles.keys()].sort());
    for (const example of base.examples) {
      const fx = JSON.parse(readFileSync(join(repoRoot, 'effects', id, example.style + '.fx.json'), 'utf8'));
      expect(example.element).toBe(fx.defaultElement);
      expect(example.lifecycle).toBe(fx.taxonomy.lifecycle);
      expect(!!example.cleanup).toBe(example.lifecycle !== 'one_shot');
    }
    for (const name of new Set([...styles.values()].flat())) {
      const exact = showEffect(core, id + ':' + name);
      if (!exact.ok) throw Error(id + ':' + name);
      expect(exact.examples.map(({ style, element }) => ({ style, element }))).toEqual(exact.variants);
      for (const row of exact.examples) {
        const fx = JSON.parse(readFileSync(join(repoRoot, 'effects', row.registryKey + '.fx.json'), 'utf8'));
        const suffix = name === fx.defaultElement ? '' : '.' + name;
        expect(row.poster).toBe('https://tavlei.github.io/tavlei-fx/catalog/thumbs/' + row.registryKey + suffix + '.png');
        const url = new URL(row.preview);
        expect(url.origin).toBe('https://tavlei.github.io');
        expect(url.pathname).toBe('/tavlei-fx/catalog/en/effects/' + id + '/');
        expect(url.searchParams.get('style')).toBe(row.style);
        expect(url.searchParams.get('element')).toBe(name);
        expect(row.registryKey).toBe(id + '/' + row.style);
        expect(row.unity.source).toContain('"' + id + '"');
        expect(row.unity.source).toContain('element: "' + name + '"');
        expect(row.unity.source).toContain('style: "' + row.style + '"');
        const status = row.lifecycle === 'compound' && id.startsWith('status/');
        if (row.lifecycle === 'one_shot') {
          expect(row.unity.source).toMatch(/^Fx\.Play\(/);
          expect(row.unity.cleanup).toBeUndefined();
        } else {
          expect(row.unity.source).toContain(status ? 'Fx.Status(' : 'Fx.Loop(');
          expect(row.unity.cleanup).toBe(status ? 'handle.Remove();' : 'handle.Stop();');
          expect(row.cleanup).toBe(status ? 'handle.remove()' : 'handle.stop()');
        }
        expect(row.source).toContain(id + ':' + name);
        expect(row.source).toContain("style: '" + row.style + "'");
        expect(row.assets.every((f) => f.startsWith('assets/') && !f.includes('..'))).toBe(true);
        seen++;
      }
    }
  }
  expect(seen).toBe([...core.files.values()].flatMap((m) => [...m.values()].flat()).length);
}, 20000);
