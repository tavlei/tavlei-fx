import { expect, it } from 'vitest';
import { flies, suit, pulseTone, skin, answer, eject } from '../src/conditions';
import { carried } from '../src/bands';
import { fade, glow } from '../src/layers';

it('keeps proc responses on the wearer even when the target is different', () => {
  const sparks = eject('sparks', 0.1, 16, 0.66, 0.22, 1.13, [0, 0.42, 0], 0.25, fade('#fcfdd1'), glow());
  const [mark, burst] = answer('shine', [0.42, 0.7, 0], 1.43, 0.39, '#ffffdf', '#fabd22');
  for (const e of [sparks, mark!, burst!]) {
    expect(e.anchor).toBe('source');
    expect(e.loop).toBe(false);
  }
  expect(mark!.phase).toBe('proc');
  expect(burst!.sub).toBe(true);
});
it('matches both ends of a sustained response', () => {
  const tint = pulseTone('#4e3526', '#a65125', 0.6, 0.87);
  expect(tint.at(-1)!.a).toBe(tint[0]!.a);
  expect(tint.at(-1)!.color).toBe(tint[0]!.color);
  expect(() => pulseTone('#ffffff', '#ffffff', 0.98, 0.57)).toThrow();
  for (const e of [skin('pelt', 2, 1.31, tint), suit('war_horns', 2, 0.8, [0, -6, 0])]) {
    expect(e.space).toBe('local');
    expect(e.phase).toBe('loop');
  }
});
it('closes the fast and backward paths as well as the normal flight', () => {
  const parts = flies(3, 2.4, 24);
  for (let j = 0; j < 3; j++) {
    const id = 'insect_' + j + '_';
    const start = carried(parts.find((p) => p.id === id + '0_place')!.velocity!, 0.05);
    const last = carried(parts.find((p) => p.id === id + '23_place')!.velocity!, 0.05);
    const v = parts.find((p) => p.id === id + '23')!.velocity!;
    for (const k of [0, 1, 2] as const) expect(last[k] + 0.1 * v[k]).toBeCloseTo(start[k], 4);
  }
  expect(() => flies(3, 0.2, 24)).toThrow();
});
