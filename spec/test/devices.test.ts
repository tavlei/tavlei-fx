import { it, expect } from 'vitest';
import { devices } from '../src/devices';
import { FxirSchema } from '../src/fxir';
function read(keys: [number, number][], time: number) {
  let a = keys[0]!;
  for (const b of keys.slice(1)) {
    if (time <= b[0]) return a[1] + ((b[1] - a[1]) * (time - a[0])) / (b[0] - a[0]);
    a = b;
  }
  return a[1];
}

const cases = ['forge', 'iris', 'rams', 'owl'] as const;
for (const kind of cases) {
  const fx = FxirSchema.parse(devices(kind));
  const mesh = fx.emitters.filter((e) => e.render.mode === 'mesh');
  const find = (name: string) => fx.emitters.find((e) => e.id === name)!;
  const sample = (key: string, rotation: boolean, axis: 0 | 1 | 2, t: number) => {
    const e = find(key);
    const phase = fx.phases.find((p) => p.name === e.phase)!;
    return read(
      (rotation ? e.rotation3dOverPhase : e.offsetOverPhase)![axis],
      (t - phase.start) / (phase.end - phase.start),
    );
  };
  it(kind + ' opens a single gameplay damage window and returns to rest', () => {
    expect(fx.phases.map((p) => [p.name, p.start, p.end])).toEqual([
      ['anticipation', 0, 1.4],
      ['impact', 1.4, 3.7],
      ['dissipation', 3.7, 3.8],
    ]);
    expect(fx.emitters.every((e) => e.anchor === 'source' && e.space === 'local')).toBe(true);
    const ring = find('warning');
    expect(ring.phase).toBe('anticipation');
    expect(ring.bursts[0]!.time + Number(ring.lifetime)).toBeCloseTo(1.4, 6);
    for (const name of ['hit', 'shock']) {
      const e = find(name);
      expect(e.phase).toBe('impact');
      expect(e.bursts).toEqual([{ time: 0, count: 1 }]);
    }
    expect(mesh.filter((e) => e.id.startsWith('part_'))).toHaveLength(
      { forge: 3, iris: 8, rams: 3, owl: 4 }[kind],
    );
    for (const e of mesh.filter((e) => e.id.startsWith('part_'))) {
      const key = e.id.replace('part_', 'return_');
      if (e.id === 'part_base') {
        expect(e.lifetime).toBeGreaterThan(3.7);
        expect(find(key)).toBeUndefined();
        continue;
      }
      const back = find(key);
      expect(back.render).toEqual(e.render);
      expect(e.phase).toBe('anticipation');
      expect(back.phase).toBe('impact');
      expect(e.lifetime).toBeGreaterThan(1.4 + 1 / 30);
      expect(back.lifetime).toBeGreaterThan(2.3);
      for (const axis of [0, 1, 2] as const)
        for (const angles of [true, false]) {
          const start = sample(e.id, angles, axis, 0);
          const touch = sample(e.id, angles, axis, 1.4);
          expect(sample(e.id, angles, axis, 1.4 - 1 / 30)).toBeCloseTo(touch, 5);
          expect(sample(key, angles, axis, 1.4)).toBeCloseTo(touch, 5);
          expect(sample(key, angles, axis, 1.4 + 1 / 30)).toBeCloseTo(touch, 5);
          expect(sample(key, angles, axis, 3.7)).toBeCloseTo(start, 5);
        }
      const size = read(e.sizeOverLifetime!, 1.4 / Number(e.lifetime));
      expect(size).toBeCloseTo(read(back.sizeOverLifetime!, 0), 5);
      expect(read(e.sizeOverLifetime!, 0)).toBeCloseTo(read(back.sizeOverLifetime!, 1), 5);
    }
  });
  it(kind + ' clears the moving part before the reset', () => {
    if (kind === 'iris') {
      const e = find('part_spines'),
        back = find('return_spines');
      expect(read(e.sizeOverLifetime!, 0)).toBeLessThan(0.025);
      for (let k = 0; k < 6; k++) {
        expect(sample('part_leaf_' + k, true, 2, 0.932)).toBeGreaterThan(120);
        expect(sample('return_leaf_' + k, true, 2, 2.712)).toBeGreaterThan(120);
      }
      expect(read(back.sizeOverLifetime!, (2.712 - 1.4) / Number(back.lifetime))).toBeLessThan(0.025);
    } else {
      const key = kind === 'forge' ? 'press' : kind === 'owl' ? 'bird' : 'west';
      const distance = (id: string, t: number) =>
        Math.hypot(
          ...([0, 1, 2] as const).map(
            (axis) => sample(id + '_' + key, false, axis, t) - sample('part_' + key, false, axis, 1.4),
          ),
        );
      expect(distance('part', 1.061)).toBeGreaterThan(0.42);
      expect(distance('return', 1.645)).toBeGreaterThan(0.11);
    }
  });
}
