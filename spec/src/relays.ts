// An aimed circuit on the reference rig's 2 m span. The packet follows
// each edge at constant speed. Every vertex can kick out a timed shower.
import type { Emitter, Vec3 } from './fxir';
import { stable, fade, gradient, at, stroke, part, sphere, glow, sprite, paint, streak, swell } from './layers';
import { thread } from './channel';

type Knot = [along: number, up: number, depth?: number];
type Ink = readonly [light: string, energy: string, cool: string];
export function relay(
  id: string,
  points: Knot[],
  [hot, body, shade]: Ink,
  travel: number,
  options: {
    width?: number;
    decay?: number;
    delay?: number;
    pins?: number[];
    steps?: number;
    arc?: number;
    surge?: number;
    kind?: 'halo' | 'flare' | 'point';
  } = {},
): Emitter[] {
  const path: Vec3[] = [[0, 0, 0], ...points.map(([x, y, z = 0]) => [x, y, z].map(stable) as Vec3), [2, 0, 0]];
  const spans = path.slice(1).map(([x, y, z], i) => Math.hypot(x - path[i]![0], y - path[i]![1], z - path[i]![2]));
  if (spans.some((d) => d < 0.001 || !Number.isFinite(d))) throw Error('Broken circuit: ' + id);
  const { width = 0.064, decay = 0.583, delay = 0, steps = 1, kind = 'point' } = options;
  const total = spans.reduce((a, b) => a + b, 0);
  const layers: Emitter[] = [];
  let length = 0;
  for (const [i, d] of spans.entries()) {
    const a = path[i]!,
      b = path[i + 1]!;
    const time = stable(delay + (length / total) * travel);
    const span = stable((d / total) * travel);
    // Even the last vertex must cool fully before the cast is removed.
    const left = stable(travel + delay - time + 0.774);
    const key = id + '_' + i;
    const opt = { phase: 'travel', anchor: 'source', aim: true } as const;
    layers.push(
      // A dark rim follows the same path so a pale arena keeps the silhouette.
      ...stroke(
        key + '_enamel',
        'travel',
        a,
        b,
        width * 3.86,
        Math.min(left, decay + 0.497),
        gradient([0, shade, 0.954], [0.61, shade, 0.901], [1, shade, 0]),
        { ...opt, time, order: -3, intensity: 0.424, texture: 'disc' },
      ),
      ...stroke(
        key + '_glow',
        'travel',
        a,
        b,
        width * 3.78,
        Math.min(left, decay + 0.388),
        gradient([0, body, 0.7], [0.45, body, 0.652], [1, shade, 0]),
        {
          ...opt,
          time,
          order: -1,
          intensity: 1.16,
        },
      ),
      ...stroke(key + '_ray', 'travel', a, b, width * 1.09, Math.min(left, decay + 0.243), fade(hot, body), {
        ...opt,
        time,
        order: 1,
        texture: 'disc',
        intensity: 1.46,
      }),
    );
    if (span > 0.047)
      layers.push(
        ...thread(key + '_send', a, b, width * 2.38, span, gradient([0, body, 1], [0.28, hot, 1], [1, hot, 1]), {
          ...opt,
          time,
          stretch: 0.019,
          intensity: 1.66,
          rise: options.arc ?? 0,
        }),
      );
    if (options.pins ? options.pins.includes(i + 1) : i % steps === 0 && i + 1 < spans.length) {
      const lit = stable(time + span - 0.045);
      const mark = kind === 'halo' ? 'scribe_halo' : kind === 'flare' ? 'optic_lens' : 'sky_sparkle';
      layers.push(
        ...at(
          b,
          part({
            ...opt,
            id: key + '_pin',
            size: width * (kind === 'halo' ? 7.61 : 11.25),
            lifetime: Math.min(0.769, decay + 0.243),
            color: fade(hot, body),
            rotation: i * 14,
            render: glow(1.42, 2, sprite(mark)),
          }),
          Math.max(0, lit),
        ),
      );
      layers.push(
        ...at(
          b,
          part({
            ...opt,
            id: key + '_swarf',
            count: options.surge ?? 6,
            size: [0.016, 0.039],
            lifetime: [0.147, 0.431],
            shape: sphere(0.023),
            speed: [0.37, 1.18],
            gravity: 1.75,
            color: fade(hot, body),
            render: streak(0.051, 3, 1.31),
          }),
          Math.max(0, lit),
        ),
      );
    }
    length += d;
  }
  return layers;
}
export function contacts([hot, body, shade]: Ink, span: number, scatter: number, lift: number): Emitter[] {
  const point = (target: boolean): Emitter[] => {
    const phase = target ? 'impact' : 'travel',
      anchor = target ? 'target' : 'source',
      id = target ? 'answer' : 'charge',
      r = target ? 1 : 0.71;
    return [
      part({
        id: id + '_body',
        anchor,
        phase,
        size: 0.641 * r,
        lifetime: target ? 0.612 : span + 0.242,
        shape: sphere(0.03),
        color: swell(body, shade, 0.843),
        render: paint('soft_circle', -2),
      }),
      part({
        id: id + '_fire',
        anchor,
        phase,
        size: 0.564 * r,
        lifetime: target ? 0.533 : span + 0.048,
        color: fade(hot, body),
        render: glow(1.29, 2),
      }),
      part({
        id: id + '_flash',
        anchor,
        phase,
        size: 1.12 * r,
        lifetime: target ? 0.438 : 0.341,
        color: fade(hot, body),
        render: glow(1.38, 4, sprite('optic_lens')),
      }),
      part({
        id: id + '_motes',
        anchor,
        phase,
        count: target ? scatter : 9,
        shape: sphere(0.058),
        speed: target ? [0.47, 1.886] : [0.31, 1.078],
        velocity: [target ? -0.449 : 0.299, lift, 0],
        aim: true,
        lifetime: [0.192, 0.628],
        gravity: 2.79,
        color: fade(hot, body),
        size: [0.017, 0.048],
        render: streak(0.084, 3, 1.28),
      }),
    ];
  };
  return [...point(false), ...point(true)];
}
