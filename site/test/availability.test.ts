import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, expect, it } from 'vitest';
import { buildSite } from '../src/build';
import { loadSiteData } from '../src/data';

const root = mkdtempSync(join(tmpdir(), 'fx-site-filter-'));
afterAll(() => rmSync(root, { force: true, recursive: true }));
cpSync(join(import.meta.dirname, '../../taxonomy'), join(root, 'taxonomy'), { recursive: true });
const cells = [
  ['orb', 'fire', 'toon'],
  ['orb', 'ice', 'realistic'],
  ['orb', 'ice', 'toon'], // both axes exist, but this pairing does not
  ['orb', 'fire', 'stylized_realistic'], // missing style
  ['orb', 'dark', 'toon'], // missing element
  ['comet', 'fire', 'toon'], // missing id
].map(([variant, element, style], i) => ({
  key: ['projectile/' + variant, element, style, 'damage'].join(':'),
  id: 'projectile/' + variant, role: 'projectile', variant, element, style,
  intensity: 'damage', synonyms: { en: ['phrase' + i] },
}));
for (const name of ['catalog.json', 'catalog.yaml']) writeFileSync(join(root, name), JSON.stringify({ cells }));
mkdirSync(join(root, 'effects/projectile/orb'), { recursive: true });
for (const { id, style, element } of cells.slice(0, 2)) {
  writeFileSync(join(root, 'effects', id, style + '.fx.json'), JSON.stringify({ id, style, elements: { [element!]: {} } }));
}

it('keeps only authored combinations in pages, routing, synonyms and agent output', () => {
  const data = loadSiteData(root);
  expect(data.cellCount).toBe(2);
  expect(data.effects.map(e => e.id)).toEqual(['projectile/orb']);
  expect(data.effects[0]!.synonyms.en).toEqual(['phrase0', 'phrase1']);
  const { files } = buildSite(data);
  expect(files.has('en/effects/projectile/comet/index.html')).toBe(false);
  expect(files.has('en/elements/dark/index.html')).toBe(false);
  expect(files.get('sitemap.xml')).not.toContain('projectile/comet');
  for (const file of ['en/effects/projectile/orb/index.md', 'llms-full.txt']) {
    const text = files.get(file)!;
    expect(text).toContain('toon — Fire');
    expect(text).toContain('realistic — Ice');
    expect(text).not.toContain('toon — Ice');
    expect(text).not.toContain('phrase2');
  }
});

it('renders extra FXIR palettes and styles with taxonomy synonyms and authored intensity', () => {
  const data = loadSiteData(join(import.meta.dirname, '../..'));
  const summon = data.effects.find(e => e.id === 'magic_circle/summon')!;
  expect(summon.styles).toContainEqual({ name: 'stylized_realistic', elements: ['tech'] });
  expect(summon.intensities).toContain('basic');
  const claw = data.effects.find(e => e.id === 'slash/claw')!;
  expect(claw.elements).toContain('ice');
  expect(claw.elements).not.toContain('neutral');
  expect(claw.synonyms.en).toContain('ice');
});
