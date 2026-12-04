import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { load as yamlLoad } from 'js-yaml';
import { checkTaxonomyRefs, loadTaxonomy, type Fxir } from '../src/index';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const taxDir = here('../../taxonomy');
const orb = (): Fxir => {
  const fx: Fxir = JSON.parse(readFileSync(here('./fixtures/orb-min.json'), 'utf8'));
  fx.style = 'toon';
  fx.taxonomy = { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' };
  fx.elements = { fire: fx.elements[fx.defaultElement]!, ice: fx.elements[fx.defaultElement]! };
  fx.defaultElement = 'fire';
  return fx;
};
const tax = loadTaxonomy(taxDir);

describe('taxonomy loader', () => {
  it('loads the real taxonomy', () => {
    for (const a of ['role', 'element', 'attach', 'lifecycle', 'style', 'intensity', 'camera', 'perf', 'genre'])
      expect(Object.keys(tax.axes)).toContain(a);
    expect(tax.axes.role!.values.has('projectile')).toBe(true);
    expect(tax.axes.element!.values.has('fire')).toBe(true);
    expect(tax.axes.element!.values.has('ice')).toBe(true);
    expect(tax.statuses.size).toBeGreaterThan(0);
  });

  it('value ids are unique within each axis', () => {
    for (const [axis, def] of Object.entries(tax.axes)) {
      const doc = yamlLoad(readFileSync(`${taxDir}/${axis}.yaml`, 'utf8')) as { values: { id: string }[] };
      expect(def.values.size, axis).toBe(doc.values.length);
    }
  });

  it('throws on duplicate ids', () => {
    expect(() => loadTaxonomy(here('./fixtures/tax-dup'))).toThrow(/duplicate/);
  });
});

describe('checkTaxonomyRefs', () => {
  it('passes the minimal orb', () => {
    expect(checkTaxonomyRefs(orb(), tax)).toEqual([]);
  });

  it('flags unknown role with suggestions', () => {
    const fx = orb();
    fx.taxonomy.role = 'projectle';
    const errs = checkTaxonomyRefs(fx, tax);
    expect(errs.join('\n')).toContain('taxonomy.role');
    expect(errs.join('\n')).toContain('projectle');
    expect(errs.join('\n')).toContain('projectile');
  });

  it('flags unknown element key', () => {
    const fx = orb();
    fx.elements.fyre = fx.elements.fire!;
    const errs = checkTaxonomyRefs(fx, tax);
    expect(errs.join('\n')).toMatch(/elements\.fyre.*fire/);
  });

  it('flags unknown defaultElement, attach, style', () => {
    const fx = orb();
    fx.defaultElement = 'fyre';
    fx.taxonomy.attach = ['from_to', 'nowhere'];
    fx.style = 'tonn';
    const text = checkTaxonomyRefs(fx, tax).join('\n');
    expect(text).toContain('defaultElement');
    expect(text).toContain('taxonomy.attach[1]');
    expect(text).toMatch(/style.*toon/);
  });

  it('flags id role mismatch', () => {
    const fx = orb();
    fx.id = 'slash/arc';
    fx.taxonomy.role = 'projectile';
    expect(checkTaxonomyRefs(fx, tax).join('\n')).toMatch(/id.*slash.*projectile/);
  });
});
