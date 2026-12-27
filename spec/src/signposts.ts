// Sprite symbols are drawn at a fixed facing. The ground trace anchors
// the badge to a 3D point as the camera moves or the badge changes size.
import { part, paint, sprite, solid, fade, glow, flat, swell, at, radial, ring, stable } from './layers';
import { foot } from './habitat';
import { bindPoint } from './channel';
import { cycle16 } from './rupture';
import { type Emitter } from './fxir';
export const badgeKeys = [
  'shop',
  'lock',
  'anvil',
  'inn',
  'talk',
  'mine',
  'harvest',
  'fishing',
  'parcel',
  'mail',
  'tracks',
  'watch',
  'revive',
  'boss',
  'duel',
  'timer',
  'stairs',
  'safety',
  'lift',
  'forge',
  'forge_upgrade',
  'squad',
  'cart',
  'map',
] as const;
type Key = (typeof badgeKeys)[number];
type Base = 'pin' | 'gate' | 'orbit' | 'alarm' | 'step' | 'scan';

export function signpost(
  key: Key,
  period: number,
  ink: string,
  trim: string,
  base: Base,
  size: number,
  top: number,
): Emitter[] {
  if (period < 1 || size < 0.1 || size > 2.93 || top < -0.4 || top > 1.13) throw Error('Bad signpost');
  const texture = sprite('signpost_' + key);
  const badge = (
    id: string,
    phase: 'intro' | 'loop' | 'outro',
    life: number,
    curve: Emitter['sizeOverLifetime'],
  ) =>
    at(
      [0, top, 0],
      part({
        id,
        phase,
        lifetime: life,
        size,
        color: solid('#ffffff'),
        textureSheet: phase === 'loop' ? cycle16() : { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: 0 },
        sizeOverLifetime: curve,
        render: paint(texture, 4, 1.053),
      }),
      0.006,
    );
  const diamond = base === 'gate' || base === 'step';
  const pulse = base === 'alarm' ? 0.091 : 0.039;
  const n = diamond ? 4 : base === 'scan' ? 12 : base === 'pin' ? 3 : base === 'alarm' ? 8 : 9;
  return bindPoint('source', [
    ...badge('open', 'intro', 0.201, [
      [0, 0.04],
      [0.7, 1.112],
      [1, 1],
    ]),
    ...badge('badge', 'loop', period + 0.0001, [
      [0, 1],
      [0.23, 1 + pulse],
      [0.48, 1],
      [0.72, 1 - pulse * 0.61],
      [1, 1],
    ]),
    ...badge('close', 'outro', 0.28, [
      [0, 1],
      [0.19, 1.053],
      [1, 0.024],
    ]),
    ...foot('spot', period, 2.54, -0.885, '#0c1433', 'soft_circle', -5, 0.861),
    ...foot(
      'home',
      period,
      base === 'scan' ? 2.906 : 2.312,
      -0.873,
      ink,
      sprite(diamond ? 'pit_metal' : 'pressure_lip'),
      -3,
      0.98,
    ),
    ...ring(
      n,
      (a, i) => {
        const r =
          base === 'step'
            ? 0.447 + Math.abs(i - 1.5) * 0.214
            : base === 'alarm'
              ? 0.931
              : base === 'orbit'
                ? 0.881
                : 0.671;
        const delay =
          base === 'orbit' || base === 'scan' ? i / n : base === 'step' ? (i / n) * 0.644 : (i % 2) * 0.29;
        return at(
          radial(a, r, -0.837),
          part({
            id: 'point_' + i,
            phase: 'loop',
            size: base === 'alarm' ? 0.307 : 0.227,
            lifetime: stable((base === 'orbit' ? 0.432 : base === 'scan' ? 0.253 : 0.646) * period),
            color: swell(trim, ink),
            velocity: radial(a, base === 'alarm' ? 0.347 : 0.123, diamond ? 0.154 : 0.018),
            rotation: (-a * 180) / Math.PI,
            render:
              base === 'orbit' || diamond
                ? glow(1.618, 2, sprite('pit_star'))
                : flat(sprite('pressure_pick'), 1, 1.323),
          }),
          stable(0.008 + period * delay),
        );
      },
      diamond ? 0.125 : 0,
    ),
    ...at(
      [0, -0.819, 0],
      part({
        id: 'arrival',
        phase: 'loop',
        lifetime: period * 0.748,
        size: base === 'pin' ? 2.362 : 2.978,
        color: fade(trim, ink),
        sizeOverLifetime: [
          [0, 0.057],
          [0.178, 0.497],
          [0.519, 0.833],
          [1, 1],
        ],
        render: flat(sprite(base === 'scan' ? 'pressure_scour' : 'pressure_lip'), 0, 1.219),
      }),
      period * 0.057,
    ),
    ...at(
      [0, top - size * 0.388, 0],
      part({
        id: 'tip',
        phase: 'loop',
        lifetime: period + 0.0001,
        size: 0.474,
        color: swell(trim, ink, 0.924),
        render: glow(1.741, 3),
      }),
      0.006,
    ),
  ]);
}
