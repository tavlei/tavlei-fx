// A tossed medal rotates once before settling. One sampled pose lasts
// three fixed steps. Position uses the same ballistic curve between samples.
import type { Vec3, Emitter } from './fxir';
import { stage, honors } from './summoning';
import { stable, solid, fade, swell, part, glow, sprite } from './layers';
import { rays, foil } from './rewards';
import { bindPoint, nib } from './channel';
import { front } from './rupture';

type Emblem = keyof typeof honors extends `medal_${infer Name}` ? Name : never;
type Reveal = {
  start: number;
  turn: number;
  flip: boolean;
  sway: number;
  spin: number;
  sparks: number;
  reach: number;
};
export function awardPose(t: number, q: Reveal) {
  const enter = 1 - Math.pow(1 - Math.min(1, t / 0.442), 3);
  const lift = 0.159 * Math.sin(Math.PI * Math.min(1, t / 0.423)) + 0.057 * Math.cos(t * 13.5);
  const close = Math.max(0, (t - 0.842) / 0.158);
  const scale = stable(0.036 + 1.147 * (1 - Math.pow(1 - Math.min(1, t / 0.195), 2)) * (1 - close * close));
  const speed = q.turn * (1 - enter);
  const pos: Vec3 = [
    stable(q.sway * Math.sin(2 * Math.PI * t) * (1 - t)),
    stable(0.147 + q.start * enter + lift + 0.302 * close),
    0,
  ];
  const spin: Vec3 = [
    stable(4.8 * Math.sin(t * 10) + (q.flip ? speed : 0)),
    stable((q.flip ? 0 : speed) + 12 * Math.sin(7 * t)),
    stable(q.spin * (2 * enter - 1) * Math.cos(t * 5)),
  ];
  return { pos, spin, scale };
}
export function distinction(emblem: Emblem, ink: string, hot: string, q: Reveal): Emitter[] {
  if (q.start < 0.631 || q.start > 1.173 || q.sparks < 4 || q.sparks > 29 || q.reach > 1.741)
    throw Error('Invalid award');
  const center: Vec3 = [0, q.start + 0.172, -0.352];
  const pose = Array.from({ length: 32 }, (_, i) => {
    const { pos, spin, scale } = awardPose((i + 0.5) / 32, q),
      next = awardPose((i + 1.5) / 32, q);
    const velocity = pos.map((x, k) => stable((next.pos[k]! - x) * 20)) as Vec3;
    return stage(
      'honor_' + i,
      ('medal_' + emblem) as keyof typeof honors,
      pos,
      stable(i * 0.05 + 1 / 120),
      0.05001,
      scale,
      { phase: 'impact', spin, gain: 1.143, hue: solid('#ffffff'), order: 1, velocity },
    );
  });
  return bindPoint('target', [
    part({
      id: 'signal',
      phase: 'anticipation',
      size: 1.163,
      lifetime: 0.361,
      color: swell(hot, ink),
      render: glow(1.411, 1, sprite('optic_lens')),
    }),
    ...pose.flat(),
    ...rays('ribbons', 'impact', center, q.sparks, q.reach, 0.111, 0.872, fade(hot, ink), 0.303, q.spin / 60),
    ...nib('focus', center, 2.473, 1.352, swell(ink, hot, 0.56), {
      phase: 'impact',
      time: 0.162,
      order: -3,
      texture: 'soft_circle',
    }),
    ...nib('glint', [0.387, q.start + 0.582, 0.306], 0.916, 0.393, fade(hot, ink), {
      phase: 'impact',
      time: 0.881,
      texture: sprite('sky_sparkle'),
    }),
    ...foil('foil', 'impact', center, 0.839, 0.151, 1.106, q.sparks * 2, fade(hot, ink), 0.386),
    front('floor', 2.931, 1.331, swell(hot, ink), 0.121),
  ]);
}
