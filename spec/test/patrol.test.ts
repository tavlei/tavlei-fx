import { it, expect } from 'vitest';
import { patrol } from '../src/patrol';
import { FxirSchema } from '../src/fxir';
function read(keys: [number, number][], time: number) {
  let a = keys[0]!;
  for (const b of keys.slice(1)) {
    if (time <= b[0]) return a[1] + ((b[1] - a[1]) * (time - a[0])) / (b[0] - a[0]);
    a = b;
  }
  return a[1];
}
for (const k of ['crab', 'puff', 'ram', 'snail'] as const) {
  const fx = FxirSchema.parse(patrol(k));
  const parts = fx.emitters.filter((e) => e.id.startsWith('part_'));
  const cue = (name: string) => fx.emitters.find((e) => e.id === name)!.bursts[0]!.time;
  const stop = cue('recovered'),
    span = fx.phases[0]!.end;
  it('the ' + k + ' patrol starts and ends on the contact pose', () => {
    expect(stop).toBe(1.7);
    expect(span - stop).toBeCloseTo(1.2);
    let travel = 0;
    for (const p of parts) {
      const check = (c: [number, number][], duration: number, rotation = false) => {
        const start = read(c, 0);
        for (const t of [stop, span]) {
          const change = read(c, t / duration) - start;
          const diff = rotation ? change - 360 * Math.round(change / 360) : change;
          expect(Math.abs(diff), p.id).toBeLessThan(0.00006);
        }
        for (const [t, v] of c) if (t * duration > stop) travel = Math.max(travel, Math.abs(start - v));
      };
      for (const c of p.offsetOverPhase!) check(c, span);
      for (const c of p.rotation3dOverPhase!) check(c, span, true);
      check(p.sizeOverLifetime!, p.lifetime as number);
    }
    expect(travel).toBeGreaterThan(0.02);
  });
  it('the ' + k + ' contact pulse clears before the patrol begins', () => {
    expect(cue('contact')).toBe(0);
    expect(cue('accent')).toBeGreaterThan(0);
    for (const e of fx.emitters) {
      expect(e.anchor).toBe('target');
      expect(e.loop).toBe(false);
      if (e.render.mode === 'mesh' || ['shade', 'recovered'].includes(e.id)) continue;
      const life = typeof e.lifetime === 'number' ? e.lifetime : e.lifetime[1];
      expect(life + e.bursts.at(-1)!.time).toBeLessThan(stop);
    }
  });
}
