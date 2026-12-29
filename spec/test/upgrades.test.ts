import { it, expect } from 'vitest';
import { upgrades } from '../src/upgrades';
import { FxirSchema } from '../src/fxir';
function read(keys: [number, number][], time: number) {
  let a = keys[0]!;
  for (const b of keys.slice(1)) {
    if (time <= b[0]) return a[1] + ((b[1] - a[1]) * (time - a[0])) / (b[0] - a[0]);
    a = b;
  }
  return a[1];
}

const hosts = { beacon: 'lens', lily: 'pearl', clock: 'minute', kite: 'rotor' };
for (const kind of ['beacon', 'lily', 'clock', 'kite'] as const) {
  const fx = FxirSchema.parse(upgrades(kind));
  const parts = fx.emitters.filter((e) => e.id.startsWith('part_'));
  const marker = (id: string) => fx.emitters.find((e) => e.id === id)!;
  const span = fx.phases[0]!.end;
  it(kind + ' fires power and settled on the named moving device', () => {
    const device = marker('part_' + hosts[kind]);
    expect(parts.length).toBeGreaterThan(3);
    let previous = 0;
    for (const name of ['built', 'unlock', 'ready', 'power', 'settled']) {
      const cue = marker(name);
      const t = cue.bursts[0]!.time;
      expect(t).toBeGreaterThan(previous);
      expect(t).toBeLessThan(span);
      previous = t;
      if (name !== 'power' && name !== 'settled') continue;
      expect(cue.bursts).toEqual([{ time: t, count: 1 }]);
      device.offsetOverPhase!.forEach((keys, k) => {
        expect(read(keys, t / span)).toBeCloseTo(cue.offsetOverPhase![k]![0]![1], 5);
      });
    }
    for (const e of fx.emitters) {
      expect(e.anchor).toBe('target');
      const life = typeof e.lifetime === 'number' ? e.lifetime : e.lifetime[1];
      expect(life + e.bursts.at(-1)!.time, e.id).toBeLessThan(fx.duration);
    }
  });
  it(kind + ' leaves its final tier at rest and starts from zero size', () => {
    for (const p of parts) {
      const check = (curve: [number, number][], period: number) => {
        const at = marker('settled').bursts[0]!.time;
        expect(read(curve, at / period), p.id).toBeCloseTo(read(curve, span / period), 4);
      };
      for (const c of [...p.offsetOverPhase!, ...p.rotation3dOverPhase!]) check(c, span);
      check(p.sizeOverLifetime!, p.lifetime as number);
      expect(p.sizeOverLifetime![0]).toEqual([0, 0]);
    }
  });
}

it('the clock hands meet at noon, then separate at a 12 to 1 ratio', () => {
  const fx = FxirSchema.parse(upgrades('clock'));
  const angle = (id: string, t: number) =>
    read(fx.emitters.find((e) => e.id === id)!.rotation3dOverPhase![2], t / fx.phases[0]!.end);
  for (const t of [1.421, 1.906, 2.725, 3.6]) {
    expect(angle('part_minute', t)).toBeCloseTo(12 * angle('part_hour', t), 4);
  }
  expect(angle('part_minute', 1.906)).toBeCloseTo(0, 4);
  expect(angle('part_minute', 3.6)).toBeCloseTo(-42, 4);
});

it('the four streams carry droplets over a ballistic arc twice', () => {
  const fx = FxirSchema.parse(upgrades('lily'));
  const drops = fx.emitters.filter((e) => e.id.startsWith('part_drop_'));
  expect(drops).toHaveLength(4);
  const span = fx.phases[0]!.end,
    step = 1 / 60;
  for (const [i, p] of drops.entries()) {
    const y = (t: number) => read(p.offsetOverPhase![1], t / span) / 0.927;
    for (const k of [0, 1]) {
      const start = 1.724 + i * 0.073 + 0.744 * k,
        dt = 0.529;
      const peak = start + dt * (0.5 + 0.443 / (2 * 2.212));
      const t = Math.round((start + 0.19) / step) * step;
      expect(y(start)).toBeCloseTo(0.902, 4);
      expect(y(start + dt)).toBeCloseTo(1.345, 4);
      expect(y(peak)).toBeGreaterThan(y(peak - step));
      expect(y(peak)).toBeGreaterThan(y(peak + step));
      expect((y(t + step) - 2 * y(t) + y(t - step)) / step ** 2).toBeCloseTo(-4.424 / dt ** 2, 1);
    }
  }
});
