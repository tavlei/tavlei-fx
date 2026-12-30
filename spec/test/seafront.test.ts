import { expect, it } from 'vitest';
import { seafront, opera, cannery, dock, clock } from '../src/seafront';
import { type Fxir, FxirSchema } from '../src/fxir';

function parts(fx: Fxir) {
  return fx.emitters.filter((e) => e.id.startsWith('part_'));
}
for (const design of [opera, cannery, dock, clock]) {
  it(design.rise + ' hands off exactly to ' + design.fall, () => {
    const build = seafront(design, true);
    const blow = seafront(design, false);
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

it('the shell has seven ribs on one shared hinge at rest', () => {
  const fx = seafront(opera, true);
  const fan = parts(fx).filter((p) => p.id.startsWith('part_shell_'));
  expect(fan).toHaveLength(7);
  const tip = (p: (typeof fan)[number]) => p.offsetOverPhase!.map((c) => c.at(-1)![1]);
  for (const [i, p] of fan.entries()) {
    expect(tip(p)).toEqual(tip(fan[0]!));
    expect(p.rotation3dOverPhase![2].at(-1)![1]).toBe((i - 3) * 18);
  }
});
