import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { drawSequence } from '../src/semantics/render';
import { FxirSchema } from '../src/fxir';

const fixture = (name: string) =>
  JSON.parse(readFileSync(new URL('./fixtures/' + name + '.json', import.meta.url), 'utf8'));

it('renders solids before smoke even when the visual layer orders disagree', () => {
  const smoke = { id: 'smoke', render: { order: -6, blend: 'alpha' } };
  const { emitters } = fixture('solid-plates');
  expect(drawSequence([smoke, ...emitters])).toEqual(['red', 'blue', 'smoke']);
});

it('allows depth-writing solid meshes only', () => {
  const plates = fixture('solid-plates');
  expect(FxirSchema.parse(plates).emitters[0]?.render.blend).toBe('opaque');
  const flat = fixture('loop-min');
  const trail = fixture('mesh-min');
  const material = fixture('mesh-min');
  delete trail.emitters[0].render.material;
  delete material.emitters[0].trail;
  for (const item of [flat, trail, material]) {
    item.emitters[0].render.blend = 'opaque';
    const parsed = FxirSchema.safeParse(item);
    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(parsed.error.issues.some((e) => e.path.includes('blend'))).toBe(true);
  }
});
