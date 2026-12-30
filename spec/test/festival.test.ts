import { it, expect } from 'vitest';
import { festival } from '../src/festival';
import { FxirSchema } from '../src/fxir';
function read(keys: [number, number][], time: number) {
  let a = keys[0]!;
  for (const b of keys.slice(1)) {
    if (time <= b[0]) return a[1] + ((b[1] - a[1]) * (time - a[0])) / (b[0] - a[0]);
    a = b;
  }
  return a[1];
}

const foods = {
  waffle: ['cake', 'butter'],
  ice: ['cup', 'scoop', 'cherry'],
  bao: ['tray', 'bun_0', 'bun_1', 'bun_2'],
  corn: ['box', 'pile'],
};
for (const kind of ['waffle', 'ice', 'bao', 'corn'] as const) {
  const fx = FxirSchema.parse(festival(kind));
  const parts = fx.emitters.filter((e) => e.id.startsWith('part_'));
  const cue = (name: string) => fx.emitters.find((e) => e.id === name)!.bursts[0]!.time;
  const built = cue('built'),
    ready = cue('ready'),
    reset = cue('reset');
  const span = fx.phases[0]!.end;
  it(kind + ' returns to the same built pose with an empty counter', () => {
    expect(built).toBeLessThan(cue('cook'));
    expect(cue('cook')).toBeLessThan(ready);
    expect(ready).toBeLessThan(cue('collect'));
    expect(cue('collect')).toBeLessThan(reset);
    expect(reset).toBeLessThan(span);
    for (const p of parts) {
      const check = (curve: [number, number][], period: number, angles = false) => {
        const start = read(curve, built / period);
        for (const t of [reset, span]) {
          const delta = read(curve, t / period) - start;
          const diff = angles ? delta - 360 * Math.round(delta / 360) : delta;
          expect(Math.abs(diff), p.id).toBeLessThan(0.00002);
        }
      };
      for (const c of p.offsetOverPhase!) check(c, span);
      for (const c of p.rotation3dOverPhase!) check(c, span, true);
      check(p.sizeOverLifetime!, p.lifetime as number);
    }
  });
  it(kind + ' shows the whole order at ready and clears it after collection', () => {
    const food = parts.filter((e) => foods[kind].includes(e.id.slice(5)));
    expect(food).toHaveLength(foods[kind].length);
    for (const p of food) {
      const size = (t: number) => read(p.sizeOverLifetime!, t / (p.lifetime as number));
      expect(size(0)).toBe(0);
      expect(size(built)).toBe(0);
      expect(size(ready)).toBeCloseTo(0.916, 5);
      expect(size(cue('collect'))).toBeGreaterThan(0.61);
      expect(size(reset)).toBe(0);
    }
    for (const p of fx.emitters) {
      expect(p.anchor).toBe('target');
      const life = typeof p.lifetime === 'number' ? p.lifetime : p.lifetime[1];
      expect(life + p.bursts.at(-1)!.time, p.id).toBeLessThan(fx.duration);
    }
  });
}

it('samples all seven kernels on free flight before they fall into the paper tub', () => {
  const fx = FxirSchema.parse(festival('corn'));
  const kernels = fx.emitters.filter((e) => e.id.startsWith('part_kernel_'));
  expect(kernels.length).toBe(7);
  const step = 1 / 60,
    span = fx.phases[0]!.end;
  for (const [i, p] of kernels.entries()) {
    const start = 1.456 + i * 0.068,
      dt = 0.287 + 0.016 * (i % 3),
      end = start + dt;
    const y = (t: number) => read(p.offsetOverPhase![1], t / span) / 0.916;
    const m = Math.round((start + dt / 2) / step) * step;
    const acceleration = (y(m + step) - 2 * y(m) + y(m - step)) / step ** 2;
    expect(acceleration).toBeCloseTo(-14.5, 1);
    expect(y(end)).toBeCloseTo(0.956 + 0.245 + i * 0.027, 4);
    // The carton is below the spout. The apex is earlier than mid-flight.
    const apex = start + dt / 2 + (y(end) - y(start)) / (14.5 * dt);
    expect(apex).toBeGreaterThan(start);
    expect(apex).toBeLessThan(m);
    expect(y(apex)).toBeGreaterThan(y(start) + 0.02);
    expect(y(apex)).toBeGreaterThan(y(end));
    expect(y(apex)).toBeCloseTo(y(start) + 7.25 * (apex - start) ** 2, 5);
  }
});
