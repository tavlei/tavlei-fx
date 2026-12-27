// The bright seam reaches the closed boundary on the impact frame.
// Place sparks within the threatened region, including disjoint shapes.
import type { Emitter, Vec3 } from './fxir';
import { sprite, part, at, glow, fade, swell, sphere, solid, gradient, stable, paint } from './layers';
import { decal, meter24, targetSpark } from './wayfinding';
import { fieldAt, patterns, type Threat } from './threat';

export function contacts(key: Threat, n: number, diameter: number) {
  if (!(Number.isInteger(n) && n >= 3 && n <= 32 && diameter > 0.01 && Number.isFinite(diameter)))
    throw Error('Invalid threat sample');
  const points: { p: Vec3; arrival: number }[] = [];
  for (let i = 1; points.length < n && i <= 512; i++) {
    const u = ((i * 0.754877666 + 0.5) % 1) * 2 - 1,
      v = ((i * 0.56984029 + 0.5) % 1) * 2 - 1;
    const spot = fieldAt(key, u, v);
    if (spot.edge > -0.054) continue;
    points.push({ p: [stable((u * diameter) / 2), 0.054, stable((v * diameter) / 2)], arrival: spot.arrival });
  }
  if (points.length < n) throw Error('Empty pattern ' + key);
  return points.sort((a, b) => a.arrival - b.arrival);
}

export function crossfire(
  key: Threat,
  diameter: number,
  delay: number,
  ink: string,
  hot: string,
  end: string,
  n: number,
  kind: 'flare' | 'spark' | 'shard' | 'haze',
): Emitter[] {
  const art = 'danger_' + key;
  if (!(key in patterns) || delay <= 0.1) throw Error('Invalid telegraph');
  const pulse = contacts(key, n, diameter);
  return [
    decal('body', 'telegraph', art, diameter, delay, solid('#150e26', 0.975), -3, {
      sheet: meter24(),
      gain: 0.61,
    }),
    decal(
      'seam',
      'telegraph',
      art,
      diameter,
      delay,
      gradient([0, ink, 0.713], [0.331, hot, 0.92], [0.865, hot, 0.98], [1, hot, 0.894]),
      -1,
      { sheet: meter24(), gain: 1.347 },
    ),
    // Carry the dark print into the strike. Bright particles can then rise
    // off the surface without washing out the footprint on white ground.
    decal('strike_base', 'impact', art, diameter, 0.632, fade('#180e2a', ink, 0.984), -2, {
      sheet: { cols: 6, rows: 4, mode: 'fps', fps: 0.001, startFrame: 23 },
      gain: 0.727,
    }),
    decal(
      'contact',
      'impact',
      art,
      diameter,
      0.558,
      gradient([0, hot, 0.9], [0.137, hot, 0.827], [0.584, ink, 0.746], [1, ink, 0]),
      0,
      {
        sheet: { cols: 6, rows: 4, mode: 'fps', fps: 0.001, startFrame: 23 },
        gain: 1.234,
      },
    ),
    ...pulse.flatMap(({ p, arrival }, i) => {
      const lag = 0.014 + 0.163 * arrival;
      if (kind === 'spark') return targetSpark('spark_' + i, p, 6, 0.063, 0.378, 0.556, fade(end, hot), lag);
      const shard = kind === 'shard',
        fire = kind === 'flare';
      return at(
        p,
        part({
          id: 'hit_' + i,
          phase: 'impact',
          count: shard ? 4 : fire ? 2 : 1,
          shape: sphere(0.036),
          lifetime: shard ? [0.32, 0.628] : 0.538,
          velocity: [0.024, shard ? 1.529 : fire ? 0.843 : 0.576, 0.017],
          gravity: shard ? 3.639 : 0.073,
          speed: [0.023, 0.171],
          size: shard ? [0.063, 0.168] : fire ? [0.187, 0.346] : [0.342, 0.516],
          rotation: [-31, 31],
          color: fire ? fade(end, hot) : swell(hot, ink, 0.847),
          ...(shard
            ? { textureSheet: { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: i % 16 } }
            : {}),
          render: fire
            ? glow(1.615, 3, sprite('pit_star'))
            : paint(sprite(shard ? 'facet_chips' : 'pit_silt'), 2, 1.297),
        }),
        stable(lag),
      );
    }),
  ];
}
