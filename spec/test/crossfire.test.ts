import { expect, it } from 'vitest';
import { patterns, fieldAt, inThreat, type Threat } from '../src/threat';
import { contacts, crossfire } from '../src/crossfire';
import { readFileSync } from 'node:fs';
it('samples inside each fixed footprint and uses the last tile when the hit arrives', () => {
  expect(Object.keys(patterns)).toHaveLength(24);
  for (const key of Object.keys(patterns) as Threat[]) {
    const samples = contacts(key, 26, 3.411);
    expect(
      samples.every(({ p, arrival }) => inThreat(key, p[0], p[2], 3.411) && arrival >= 0 && arrival <= 1),
    ).toBe(true);
    expect(samples.map((s) => s.arrival)).toEqual(samples.map((s) => s.arrival).sort((a, b) => a - b));
    const layers = crossfire(key, 3.411, 1.604, '#7a2519', '#f47540', '#ffdda4', 17, 'spark');
    expect(layers.slice(0, 4).every((e) => e.size === 3.411 && e.anchor === 'target')).toBe(true);
    expect(layers[2]?.textureSheet).toEqual(layers[3]?.textureSheet);
    expect(layers[2]?.textureSheet).toMatchObject({ startFrame: 23, cols: 6, rows: 4 });
    const img = readFileSync(new URL('../../textures/procedural/danger_' + key + '.png', import.meta.url));
    expect(img.readUInt32BE(16)).toBe(1152);
    expect(img.readUInt32BE(20)).toBe(768);
    // Reject fields leaking out of the atlas cell.
    for (let i = 0; i < 73; i++) {
      const u = i / 36 - 1;
      for (const s of [-1, 1]) {
        if (fieldAt(key, u, s).edge < 0.006 || fieldAt(key, s, u).edge < 0.006) throw Error('Clipped ' + key);
      }
    }
  }
});
it('holds safe areas open at the centre and scales the same world coordinates', () => {
  expect(inThreat('safe_lane', 0.3, -0.3, 2)).toBe(false);
  expect(inThreat('safe_lane', 0.3, 0.3, 2)).toBe(true);
  expect(inThreat('checkerboard', 0.392, 0, 2)).toBe(false);
  expect(inThreat('checkerboard', 0.392, 0.392, 2)).toBe(true);
  expect(inThreat('rail_pair', 0.467, 0, 2)).toBe(true);
  expect(inThreat('rail_pair', 0.467, 0, 4)).toBe(false);
  expect(() => contacts('hex_ring', -1, 2)).toThrow();
  expect(() => inThreat('twin_fans', 0, 0, 0)).toThrow();
});
