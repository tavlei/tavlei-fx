// Keep the root and both optional wings on the same three-tick samples.
// Local wing attachment points use the appearance scale of the body.
import { companion, calling, shore, pawprint, plumeFan } from './bestiary';
import { type Emitter, type Vec3 } from './fxir';
import { part, at, sphere, sprite, swell, fade, glow, paint, drift } from './layers';
import { type guardians } from './summoning';
import { cycle16 } from './rupture';
type Form = keyof typeof guardians;
type Suffix = Form extends `ward_${infer Stem}` ? Stem : never;
export type Body = Exclude<Suffix, `${string}_left` | `${string}_right`>;
export type Approach = 'glide' | 'swoop' | 'bound' | 'crawl' | 'hover' | 'swim' | 'stamp' | 'rear';
type Flight = { wing: 'drake' | 'plover' | 'pixie'; hinge: Vec3; beats: number; span: number };
const flyers: Partial<Record<Body, Flight>> = {
  drake: { wing: 'drake', hinge: [0.291, 0.619, -0.09], beats: 3, span: 31 },
  gryphon: { wing: 'plover', hinge: [0.216, 0.673, 0.071], beats: 3, span: 24 },
  silk_moth: { wing: 'pixie', hinge: [0.172, 0.651, -0.139], beats: 5, span: 34 },
  wyrmling: { wing: 'drake', hinge: [0.232, 0.561, 0.082], beats: 4, span: 37 },
  firebird: { wing: 'plover', hinge: [0.193, 0.616, 0], beats: 4, span: 32 },
  orchid_fae: { wing: 'pixie', hinge: [0.166, 0.639, -0.069], beats: 3, span: 24 },
};
export function visitor(key: Body, move: Approach, size: number, yaw: number, lift: number): Emitter[] {
  if (!(size > 0.2 && size <= 1.66 && lift >= 0 && lift < 1.33)) throw Error('Invalid guardian pose');
  const { sin, cos, PI } = Math;
  const travel = (u: number, a: number): Vec3 => {
    const b = sin(PI * u);
    switch (move) {
      case 'glide':
        return [0.312 * sin(a), 0.058 + lift * b, -0.371 + 0.612 * u];
      case 'swoop':
        return [0.546 * sin(a - 0.721), 0.119 + lift * (0.576 + 0.389 * cos(a + 0.619)), -0.382 + 0.916 * u];
      case 'bound':
        return [0.229 * sin(a), 0.016 + lift * Math.abs(sin(PI * 2 * u)), -0.427 + 0.997 * u];
      case 'crawl':
        return [-0.246 + 0.521 * u, 0.047 + 0.039 * cos(3 * a), 0.173 * sin(a)];
      case 'hover':
        return [0.119 * cos(a), 0.174 + lift * (0.736 + 0.256 * cos(2 * a)), 0.076 * sin(a)];
      case 'swim':
        return [0.449 * sin(a), 0.256 + lift * (0.557 + 0.44 * sin(1.5 * a)), 0.163 * cos(a)];
      case 'stamp':
        return [0, 0.024 + lift * Math.max(0, sin(PI * 2 * u)), -0.217 + 0.386 * u];
      case 'rear':
        return [0.074 * sin(a), 0.082 + lift * Math.max(0, sin(PI * 1.44 * u)), 0.043 * cos(a)];
    }
  };
  const wing = flyers[key];
  const body = companion(
    'animal',
    ('ward_' + key) as Form,
    (u, a) => ({
      p: travel(u, a),
      size,
      rot: wing
        ? [0, 0, 0]
        : [
            move === 'swim' ? 14 * cos(1.5 * a) : move === 'rear' ? -9 * sin(PI * u) : 3 * sin(a),
            yaw + (move === 'swim' ? 24 : 17) * sin(a - 0.683),
            move === 'bound' ? 9 * sin(a) : 4 * cos(a),
          ],
    }),
    { gain: 1.149 },
  );
  if (!wing) return body;
  return [
    ...body,
    ...([-1, 1] as const).flatMap((s) => {
      const which = s > 0 ? 'right' : 'left';
      return companion(
        which,
        ('ward_' + wing.wing + '_' + which) as Form,
        (u, a) => {
          const [x, y, z] = travel(u, a),
            [px, py, pz] = wing.hinge;
          const k = size * Math.min(1, 0.119 + 7.76 * u);
          return {
            p: [x + s * px * k, y + py * k, z + pz * k],
            rot: [0, 0, s * (wing.span * sin(a * wing.beats) - 4)],
            size,
          };
        },
        { gain: 1.248, order: 1 },
      );
    }),
  ];
}
export function escort(
  key: Body,
  move: Approach,
  size: number,
  yaw: number,
  lift: number,
  wait: number,
  ink: string,
  hot: string,
  trail: 'leaf' | 'ember' | 'spray' | 'shard' | 'mote',
): Emitter[] {
  const seal = trail === 'ember' ? 'gate_current' : trail === 'shard' ? 'gate_silver' : 'scribe_circle';
  const light = fade(hot, ink);
  const clip = {
    leaf: 'season_maple',
    ember: 'season_ash',
    shard: 'season_crystal',
    spray: 'season_pearl',
    mote: 'season_star',
  }[trail];
  const middle: Vec3 = [0, 0.099, 0];
  const flare =
    trail === 'spray'
      ? [...shore('first', middle, light, 0.063), ...shore('foam', [0.297, 0.041, 0.163], light, 0.911)]
      : move === 'stamp' || move === 'bound'
        ? [
            ...pawprint('heel', [-0.196, 0.026, 0], 0.823, ink),
            ...pawprint('sole', [0.163, 0.053, 0.169], 1.466, ink),
          ]
        : plumeFan(7, light, wait);
  return [
    ...calling(ink, hot, seal, 2.874, wait),
    ...visitor(key, move, size, yaw, lift),
    ...flare,
    ...[0.067, 0.738, 1.144].flatMap((t, i) =>
      at(
        [0, 0.327 + i * 0.273, -0.116],
        part({
          id: 'dust_' + i,
          phase: 'release',
          shape: sphere(0.443),
          speed: [0.241, 0.631],
          count: 13,
          lifetime: [0.447, 0.956],
          size: [0.062, 0.241],
          color: swell(hot, ink),
          noise: drift(0.187),
          rotation: [-87, 71],
          textureSheet: cycle16(),
          velocity: [0.027, 0.684, 0.036],
          render:
            trail === 'mote' || trail === 'ember' ? glow(1.433, 3, sprite(clip)) : paint(sprite(clip), 3, 1.273),
        }),
        t,
      ),
    ),
  ];
}
