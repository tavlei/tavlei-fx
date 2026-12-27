import { expect, it } from 'vitest';
import { lens, streamDrop } from '../src/lenses';
import { fade } from '../src/layers';
it('keeps static masks still and animated masks phase aligned', () => {
  const tint = fade('#fff6db');
  expect(lens('edge', 'lens_pulse', 2, tint, 0).textureSheet).toBeUndefined();
  const e = lens('bend', 'lens_heat', 3.2, tint, 1, { turns: 2, material: 'heat' });
  expect(e.textureSheet?.fps).toBe(10);
  expect(e.render.material).toBe('heat');
  expect(() => lens('bad', 'lens_turn', 2, tint, 0, { turns: 1.5 })).toThrow();
});
it('allows both stationary and falling lens drops', () => {
  for (const slide of [0, 0.17]) {
    const [setup, drop] = streamDrop('water', [0.3, 1, 0], 0.4, 1.32, 0.61, fade('#99efff'), slide, -7);
    expect(setup!.bursts[0]!.time).toBe(0.4);
    expect(drop!.gravity).toBe(slide);
    expect(drop!.render.material).toBe('water');
  }
});
