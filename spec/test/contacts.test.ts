import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { surfaces, contactPrint } from '../src/contacts';
describe('contact prints', () => {
  const build = (duration: number, fan: number[]) =>
    contactPrint('amber_sting', '#ff1133', '#fff57c', duration, fan, 0.23);
  it('rejects a stagnant or ill-formed strike', () => {
    expect(() => build(0.001, [3, 4])).toThrow();
    expect(() => build(0.93, [3, NaN])).toThrow();
    expect(() => build(0.729, [18])).toThrow();
  });
  it('schedules a separate ballistic path for each angle', () => {
    const layers = build(0.863, [50, 160, 278]);
    const tails = layers.filter((x) => x.trail);
    expect(tails).toHaveLength(3);
    expect(new Set(tails.map((x) => String(x.velocity))).size).toBe(3);
    expect(layers.every((x) => x.anchor === 'target')).toBe(true);
    expect(new Set(layers.map((x) => x.id)).size).toBe(layers.length);
  });
  it.each(surfaces)('keeps %s relief and inlay registered to a single sheet', (name) => {
    const marks = contactPrint(name, '#ee5533', '#ffba66', 0.716, [3, 167], 0.166).filter((e) => e.textureSheet);
    expect(marks).toHaveLength(3);
    const file = 'textures/procedural/knock_' + name + '.png';
    for (const m of marks) {
      expect(m.lifetime).toBe(0.716);
      expect(m.render.texture).toEqual({ file });
      expect(m.textureSheet).toMatchObject({ cols: 4, rows: 4, mode: 'lifetime' });
    }
    const png = readFileSync(new URL('../../' + file, import.meta.url));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([512, 512]);
  });
});
