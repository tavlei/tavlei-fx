import { expect, it } from 'vitest';
import { landmark, windmill, teahouse, dome, gatehouse } from '../src/landmarks';
import { type Fxir, FxirSchema } from '../src/fxir';

function parts(fx: Fxir) {
  return fx.emitters.filter((e) => e.id.startsWith('part_'));
}
for (const design of [windmill, teahouse, dome, gatehouse]) {
  it(design.rise + ' hands off exactly to ' + design.fall, () => {
    const build = landmark(design, true);
    const blow = landmark(design, false);
    for (const fx of [build, blow]) {
      expect(FxirSchema.safeParse(fx).success).toBe(true);
      expect(fx.emitters.every((e) => e.anchor === 'target' && !e.aim)).toBe(true);
    }
    const start = parts(build),
      end = parts(blow);
    expect(end.map((e) => e.id)).toEqual(start.map((e) => e.id));
    for (const [i, part] of start.entries()) {
      const other = end[i]!;
      expect(part.render).toEqual(other.render);
      expect(part.render.blend).toBe('opaque');
      expect(part.sizeOverLifetime![0]![1]).toBe(0);
      expect(other.sizeOverLifetime!.at(-1)![1]).toBe(0);
      expect(part.sizeOverLifetime!.at(-1)![1]).toBe(other.sizeOverLifetime![0]![1]);
      for (const name of ['rotation3dOverPhase', 'offsetOverPhase'] as const) {
        const last = part[name]!.map((axis) => axis.at(-1)![1]);
        const first = other[name]!.map((axis) => axis[0]![1]);
        expect(last).toEqual(first);
      }
    }
  });
}
it('all four vanes turn on one axle with quarter-turn spacing', () => {
  const sails = parts(landmark(windmill, true)).filter((e) => e.id.startsWith('part_sail'));
  expect(sails).toHaveLength(4);
  const lead = sails[0]!;
  for (const [i, s] of sails.entries()) {
    expect(s.offsetOverPhase).toEqual(lead.offsetOverPhase);
    const angles = s.rotation3dOverPhase![2];
    const base = lead.rotation3dOverPhase![2];
    expect(angles.map(([t]) => t)).toEqual(base.map(([t]) => t));
    angles.forEach(([, a], j) => expect(a - base[j]![1]).toBeCloseTo(90 * i, 5));
  }
});
