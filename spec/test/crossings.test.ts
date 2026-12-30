import { it, expect } from 'vitest';
import { crossings } from '../src/crossings';
import { FxirSchema } from '../src/fxir';
function read(keys: [number, number][], time: number) {
  let a = keys[0]!;
  for (const b of keys.slice(1)) {
    if (time <= b[0]) return a[1] + ((b[1] - a[1]) * (time - a[0])) / (b[0] - a[0]);
    a = b;
  }
  return a[1];
}

const cases = ['maple', 'sun', 'pine', 'mine'] as const;
for (const kind of cases) {
  const fx = FxirSchema.parse(crossings(kind));
  const find = (name: string) => fx.emitters.find((e) => e.id === name)!;
  const cue = (name: string) => find(name).bursts[0]!.time;
  const span = fx.phases[0]!.end;
  const value = (key: string, rotation: boolean, axis: 0 | 1 | 2, t: number) => {
    const e = find('part_' + key);
    return read((rotation ? e.rotation3dOverPhase : e.offsetOverPhase)![axis], t / span);
  };
  it(kind + ' signals before moving and stops before the crossing is ready', () => {
    expect(['signal', 'depart', 'arrive', 'ready'].map(cue)).toEqual([0.179, 0.437, 2.734, 3.221]);
    for (const e of fx.emitters) {
      const life = typeof e.lifetime === 'number' ? e.lifetime : e.lifetime[1];
      expect(e.bursts.at(-1)!.time + life, e.id).toBeLessThan(fx.duration);
      if (!e.id.startsWith('part_')) continue;
      expect(e.anchor).toBe('target');
      for (const curve of [...e.offsetOverPhase!, ...e.rotation3dOverPhase!]) {
        expect(read(curve, cue('depart') / span)).toBeCloseTo(read(curve, 0), 4);
        expect(read(curve, cue('ready') / span)).toBeCloseTo(read(curve, 1), 4);
      }
    }
  });
  it(kind + ' keeps the mechanism engaged throughout the travel', () => {
    for (let i = 0; i <= 185; i++) {
      const t = 0.02 * i;
      if (kind === 'maple') {
        const a = value('west', true, 2, t);
        expect(value('east', true, 2, t)).toBeCloseTo(a, 6);
        expect(value('west_drum', true, 2, t)).toBeCloseTo(a, 6);
        expect(value('east_drum', true, 2, t)).toBeCloseTo(-a, 6);
        expect(a).toBeGreaterThanOrEqual(0);
        if (t >= cue('arrive')) expect(a).toBe(0);
      } else if (kind === 'sun') {
        const yaw = value('track', true, 1, t) - 21;
        const gear = value('bearing', true, 1, t) - 21;
        const arm = value('east_signal', true, 2, t);
        const lock = value('west_lock', false, 1, t) / 0.887;
        expect(gear).toBeCloseTo(-yaw * 2, 4);
        if (Math.abs(yaw) > 0.001) expect(lock).toBeCloseTo(0.344, 4);
        if (arm > 0.001) expect(lock).toBeCloseTo(0.704, 4);
      } else if (kind === 'pine') {
        const x = value('wheel', false, 0, t) / 0.728 / Math.cos((12 * Math.PI) / 180);
        const y = value('wheel', false, 1, t) / 0.728;
        expect(y - 0.115).toBeCloseTo(2.34 + 0.193 * x - 0.275 * (1 - (x / 2.005) ** 2), 3);
        const angle = (value('cabin', true, 2, t) * Math.PI) / 180;
        expect(Math.abs(x) + 1.351 * Math.abs(Math.sin(angle)) + 0.477).toBeLessThan(1.923);
      } else {
        const car = value('car', false, 1, t) / 0.811;
        const turn = (value('wheel', true, 2, t) * Math.PI) / 180;
        expect(0.176 * turn).toBeCloseTo(car - 0.471, 4);
        expect(value('weight', false, 1, t) / 0.811 + car).toBeCloseTo(2.282, 4);
      }
    }
  });
}
