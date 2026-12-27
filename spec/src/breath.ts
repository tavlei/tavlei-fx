// Sustained casts. Speed is derived from travel distance and lifetime.
// Each pair of tangent markers is scheduled inside one complete cycle.
import type { Emitter, Vec3 } from './fxir';
import {
  part,
  ring,
  sprite,
  sheet,
  glow,
  streak,
  paint,
  gradient,
  fade,
  swell,
  stable,
  bounce,
  tau,
} from './layers';
import { jet } from './currents';
import { figure, solidify, nozzles } from './summoning';
import { pulseTone } from './conditions';
import { cycle16 } from './rupture';
type Config = {
  shape: 'fan' | 'fall' | 'drill' | 'wave' | 'rise' | 'fork';
  core: 'smoke' | 'spray' | 'thread' | 'silk';
  detail: string;
  width: number;
  angle: number;
  lift: number;
  gravity: number;
  life: number;
  lanes: number;
  particle: number;
  payload?: Parameters<typeof figure>[0];
};
type Pipe = keyof typeof nozzles extends `pipe_${infer N}` ? N : never;
export function breath(
  name: Pipe,
  period: number,
  colors: readonly [string, string, string],
  q: Config,
): Emitter[] {
  if (!Number.isInteger(q.lanes) || q.lanes < 2 || q.lanes > 16 || period < 1.2 || q.width <= 0 || q.life < 0.45)
    throw Error('Unstable breath parameters');
  const [hot, ink, tint] = colors;
  const v = stable((1.684 - q.angle * 0.0086) / q.life),
    smoke = q.core === 'smoke',
    silk = q.core === 'silk',
    thread = q.core === 'thread';
  const high = (vy: number): Vec3 => [v, vy, 0];
  const base = { phase: 'loop', aim: true, anchor: 'source' } as const;
  const body = smoke ? 'smoke_wisp' : silk ? 'sky_silk' : thread ? 'sky_beam' : 'current_suds';
  const form = (u: number): Vec3 => {
    const k = u * 2 - 1;
    const c = Math.cos(tau * u),
      s = Math.sin(tau * u);
    const r = q.angle * 0.048;
    switch (q.shape) {
      case 'drill':
        return [v, q.lift + c * r, s * r];
      case 'wave':
        return [v, q.lift + Math.sin(tau * u * 2) * 0.461, c * 0.225];
      case 'fan':
        return [v, q.lift + k * r, c * r * 0.432];
      case 'rise':
        return [v * (0.86 + c * 0.094), q.lift + 0.193 * u, s * r * 0.6];
      case 'fall':
        return [v * (0.83 + u * 0.293), q.lift + 0.138 * s, k * r * 0.318];
      case 'fork':
        return [v, q.lift + 0.39 * ((Math.floor(q.lanes * u) % 3) - 1), s * r * 0.31];
    }
  };
  const fall = { gravity: q.gravity, fall: true };
  const turn = q.shape === 'drill' ? 2 : q.shape === 'wave' ? 1 : 0;
  return [
    part({
      ...base,
      id: 'focus',
      time: 1 / 120,
      space: 'local',
      size: 0.981,
      lifetime: period + 0.0001,
      color: gradient([0, '#ffffff', 1], [1, '#ffffff', 1]),
      render: figure(('pipe_' + name) as keyof typeof nozzles, 1, 1.179),
    }),
    part({
      ...base,
      id: 'nozzle',
      size: 0.583,
      lifetime: period,
      color: pulseTone(ink, hot, 0.538),
      render: glow(1.55, 4, sprite('optic_lens')),
    }),
    jet(
      'body',
      smoke ? 53 : 38,
      high(q.lift),
      q.life,
      [q.width * 0.406, q.width],
      q.angle * 0.683,
      swell(ink, tint, 0.819),
      thread ? streak(0.167, -2, 1.147) : paint(sprite(body), -2, 1.144),
      {
        ...fall,
        curl: smoke ? 0.146 : 0.059,
        ...(smoke ? { sheet } : q.core === 'spray' ? { sheet: cycle16() } : {}),
        turn: silk ? [-31, 14] : [-62, 62],
        scale: [
          [0, 0.127],
          [0.369, 0.639],
          [0.839, 1.074],
          [1, 1.103],
        ],
      },
    ),
    jet(
      'thread',
      54,
      high(q.lift * 0.954),
      q.life * 0.839,
      [0.046, 0.148],
      q.angle * 0.331,
      fade(hot, ink, 0.938),
      streak(0.121, 1, 1.626),
      { ...fall, aperture: 0.031 },
    ),
    jet(
      'fringe',
      q.detail === 'rock_grit' ? 61 : 24,
      high(q.lift),
      q.life,
      [q.particle * 0.558, q.particle],
      q.angle,
      gradient([0, hot, 0.881], [0.313, ink, 1], [0.746, hot, 0.854], [1, tint, 0]),
      paint(sprite(q.detail), 3, 1.276),
      {
        ...fall,
        aperture: 0.078,
        curl: 0.07,
        ...(q.detail.startsWith('season_') || ['sky_fuel', 'sky_petal', 'current_suds'].includes(q.detail)
          ? { sheet: cycle16() }
          : {}),
        turn: [-36, 56],
        scale: [
          [0, 0.09],
          [0.386, 0.961],
          [0.738, 1.116],
          [1, 0.163],
        ],
      },
    ),
    ...ring(q.lanes, (_, i) => {
      const u = i / q.lanes;
      const payload = q.payload;
      const velocity = form(u).map(stable) as Vec3;
      const timeline = stable(1 / 120 + period * u);
      const life = stable(q.life * (0.868 + 0.094 * Math.sin(i * 2.873)));
      return [
        part({
          ...base,
          id: 'pulse_' + i,
          time: timeline,
          lifetime: life,
          velocity,
          gravity: q.gravity,
          collision: bounce,
          size: thread ? 0.046 : 0.078,
          color: fade(hot, ink),
          trail: {
            lifetime: 0.411,
            width: [
              [0, 1.14],
              [0.46, 0.78],
              [1, 0.018],
            ],
            minVertexDistance: 0.006,
            colorOverTrail: fade(hot, ink),
          },
          render: glow(1.428, 2),
        }),
        ...(payload
          ? [
              part({
                ...base,
                id: 'cast_' + i,
                time: timeline,
                lifetime: life,
                velocity,
                gravity: q.gravity,
                collision: bounce,
                size: payload === 'sonic_hoop' ? 1.281 : 0.422 + q.particle * 0.254,
                rotation3d: [stable(i * 47), stable(8 + turn * u * 360), stable(i % 2 === 0 ? 11 : -11)],
                sizeOverLifetime: [
                  [0, 0.114],
                  [0.42, 0.795],
                  [0.692, 1],
                  [1, payload === 'sonic_hoop' ? 1.27 : 0.337],
                ],
                color: solidify('#ffffff', 0.091, 0.731),
                render: figure(payload, 2, 1.108),
              }),
            ]
          : []),
      ];
    }),
  ];
}
