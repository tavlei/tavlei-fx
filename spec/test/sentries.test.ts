import { it, expect } from 'vitest';
import { sentry } from '../src/sentries';
import { FxirSchema } from '../src/fxir';

function value(curve: [number, number][], t: number) {
  let a = curve[0]!;
  for (const b of curve.slice(1)) {
    if (t <= b[0]) return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
    a = b;
  }
  return a[1];
}
for (const kind of ['koi', 'oak', 'prism', 'bell'] as const) {
  const fx = FxirSchema.parse(sentry(kind));
  const mesh = fx.emitters.filter((e) => e.id.startsWith('part_'));
  const marker = (name: string) => fx.emitters.find((e) => e.id === name)!.bursts[0]!.time;
  const arm = marker('armed'),
    fire = marker('release');
  const span = fx.phases[0]!.end;
  it(fx.id + ' joins its build, fire and reload poses', () => {
    expect(arm).toBeLessThan(fire);
    expect(fire).toBeLessThan(span);
    expect(mesh.length).toBeGreaterThanOrEqual(4);
    expect(new Set(fx.emitters.map((e) => e.id)).size).toBe(fx.emitters.length);
    for (const e of mesh) {
      expect(e.bursts).toEqual([{ time: 0, count: 1 }]);
      expect(typeof e.lifetime).toBe('number');
      const life = e.lifetime as number;
      const size = (t: number) => value(e.sizeOverLifetime!, t / life);
      expect(size(0)).toBe(0);
      expect(size(span)).toBeCloseTo(size(arm), 5);
      for (const keys of [...e.offsetOverPhase!, ...e.rotation3dOverPhase!]) {
        const start = value(keys, arm / span);
        const end = value(keys, 1);
        expect((end - start) / 360).toBeCloseTo(Math.round((end - start) / 360), 6);
      }
    }
  });
  it(fx.id + ' has one release at a fixed point, and no live particles past the end', () => {
    expect(fx.emitters.find((e) => e.id === 'release')!.bursts).toEqual([{ time: fire, count: 1 }]);
    for (const e of fx.emitters) {
      expect(e.space).toBe('local');
      expect(e.anchor).toBe('target');
      expect(e.loop).toBe(false);
      const life = typeof e.lifetime === 'number' ? e.lifetime : e.lifetime[1];
      expect(e.bursts.at(-1)!.time + life, e.id).toBeLessThan(fx.duration);
    }
    const muzzle = fx.emitters.find((e) => e.id === 'release')!.offsetOverPhase!.map((c) => c[0]![1]);
    for (const e of fx.emitters.filter((e) => e.id.startsWith('focus_'))) {
      const t = e.bursts[0]!.time;
      const dt = fire - t;
      expect(e.lifetime).toBeCloseTo(dt, 6);
      for (let i = 0; i < 3; i++) {
        const arrival = e.offsetOverPhase![i]![0]![1] + dt * e.velocity![i]!;
        expect(arrival).toBeCloseTo(muzzle[i]!, 5);
      }
    }
  });
}
