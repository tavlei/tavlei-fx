// Timed strokes and ballistic threads. All coordinates are in metres relative
// to a single source. Use aim for casts that point along a from-to direction.
import type { Emitter, Gradient, PhaseName, Vec3, TextureRef } from './fxir';
import { at, part, stable, stroke, glow, paint, gradient, sprite, sphere, drift } from './layers';
import { descent } from './skyfall';

type Tip = { time?: number; phase?: PhaseName; aim?: boolean; order?: number; intensity?: number };
export function nib(
  id: string,
  point: Vec3,
  scale: number,
  life: number,
  color: Gradient,
  opt: Tip & { texture?: TextureRef } = {},
): Emitter[] {
  return at(
    point,
    part({
      id,
      anchor: 'source',
      aim: opt.aim ?? false,
      phase: opt.phase ?? 'anticipation',
      size: scale,
      lifetime: life,
      color,
      render: glow(opt.intensity ?? 1.5, opt.order ?? 3, opt.texture ?? sprite('optic_lens')),
    }),
    opt.time,
  );
}

/** Draw from the first point to the last at a uniform speed. Cross a gap
 * by starting a new path. Repeated vertices indicate a degenerate stroke. */
export function inscription(
  id: string,
  points: Vec3[],
  width: number,
  draw: number,
  life: number,
  color: Gradient,
  opt: Tip & { texture?: TextureRef; taper?: number } = {},
): Emitter[] {
  if (points.length < 2 || draw < 0 || !Number.isFinite(draw)) throw Error('Invalid stroke: ' + id);
  const spans = points.slice(1).map(([x, y, z], k) => {
    const from = points[k]!;
    return Math.hypot(x - from[0], y - from[1], z - from[2]);
  });
  if (spans.some((x) => !Number.isFinite(x) || x < 0.0001)) throw Error('Invalid point in ' + id);
  const total = spans.reduce((n, x) => n + x, 0);
  let crossed = 0;
  return spans.flatMap((length, i) => {
    const u = crossed / total;
    crossed += length;
    return stroke(
      id + '_' + i,
      opt.phase ?? 'anticipation',
      points[i]!,
      points[i + 1]!,
      stable(width * (1 - u * (opt.taper ?? 0))),
      life,
      color,
      {
        time: stable((opt.time ?? 0) + draw * u),
        anchor: 'source',
        aim: opt.aim ?? false,
        texture: opt.texture ?? 'disc',
        order: opt.order ?? 2,
        intensity: opt.intensity ?? 1.26,
      },
    );
  });
}

/** The apex parameter is the rise above linear interpolation at midflight.
 * Match the impact to the final live step, even at fractional frame times. */
export function thread(
  id: string,
  from: Vec3,
  to: Vec3,
  width: number,
  life: number,
  color: Gradient,
  opt: Tip & {
    rise?: number;
    spread?: number;
    count?: number;
    wander?: number;
    stretch?: number;
    tail?: number;
  } = {},
): Emitter[] {
  const gravity = stable((8 * (opt.rise ?? 0)) / (life * life));
  return at(
    from,
    part({
      id,
      anchor: 'source',
      aim: opt.aim ?? false,
      phase: opt.phase ?? 'anticipation',
      lifetime: life,
      size: width,
      count: opt.count ?? 1,
      shape: sphere(opt.spread ?? 0.002),
      gravity,
      velocity: descent(from, to, life, gravity),
      color,
      ...(opt.wander ? { noise: drift(opt.wander) } : {}),
      ...(opt.tail
        ? {
            trail: {
              lifetime: opt.tail,
              width: [
                [0, width * 0.67],
                [0.6, width * 0.46],
                [1, 0],
              ],
              colorOverTrail: color,
              minVertexDistance: 0.014,
            },
          }
        : {}),
      render: { ...glow(opt.intensity ?? 1.44, opt.order ?? 2), mode: 'stretched', stretch: opt.stretch ?? 0.058 },
    }),
    opt.time,
  );
}

/** Fine dust behind the emissive layer gives the light a body against pale
 * surfaces. A slow extinction keeps the hot core visible as it cools. */
export function haze(
  id: string,
  point: Vec3,
  diameter: number,
  life: number,
  opt: Tip & { tint?: string; gain?: number; turn?: number } = {},
): Emitter[] {
  const pigment = opt.tint ?? '#453344',
    alpha = opt.gain ?? 0.68;
  return at(
    point,
    part({
      id,
      anchor: 'source',
      phase: opt.phase ?? 'anticipation',
      aim: opt.aim ?? false,
      lifetime: life,
      size: diameter,
      rotation: opt.turn ?? 0,
      sizeOverLifetime: [
        [0, 0.62],
        [0.23, 0.97],
        [0.72, 1],
        [1, 1.14],
      ],
      color: gradient([0, pigment, 0], [0.137, pigment, alpha], [0.732, pigment, alpha * 0.97], [1, pigment, 0]),
      render: paint(sprite('scribe_halo'), opt.order ?? -3, 1),
    }),
    opt.time,
  );
}

/** Map a named family of light layers to a second element. Keep invisible
 * carriers, photographic details and neutral material colours intact. */
export function inks(parts: Emitter[], groups: Record<string, Gradient>): Record<string, Gradient> {
  const mapped: Record<string, Gradient> = {};
  for (const [prefix, palette] of Object.entries(groups)) {
    const members = parts.filter(
      (e) => (e.id === prefix || e.id.startsWith(prefix + '_')) && !e.id.endsWith('_place'),
    );
    if (!members.length) throw Error('Missing light layer: ' + prefix);
    for (const e of members) {
      if (mapped[e.id]) throw Error('Ambiguous layer: ' + e.id);
      mapped[e.id] = palette;
    }
  }
  return mapped;
}

// A marker with a telegraph and an impact is still a single point. Assign
// its carriers and children to one origin so the rig and game agree.
export function bindPoint(origin: 'source' | 'target', emitters: Emitter[]): Emitter[] {
  if (emitters.some((e) => e.aim || e.anchor === 'projectile'))
    throw Error('Directional effects require both points');
  return emitters.map((e) => ({ ...e, anchor: origin }));
}
