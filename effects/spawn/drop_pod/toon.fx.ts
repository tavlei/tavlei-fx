// spawn/drop_pod, toon (fire, tech; basic): a thing arrives in a drop pod. Anticipation: a lock-on ring tightens on the
// ground while the pod streaks down from above (a squat banded oval pod at the head of a long tapered re-entry streak:
// flames for fire, plasma for tech). Impact: it slams in, a flat ground-hugging glint splits sideways for two frames,
// a ring of low lobed dust puffs is blasted out along the ground and a few hot bits kick up; the pod stands for a
// moment, squashed by the landing. Open: the pod splits into two shell halves that pop off to the sides and fall,
// while vented steam jets out of the seam sideways and up and blows away, so the spot is clear within half a second.
// Dissipation: dust and steam thin out in steps, a ground mark (scorch for fire, a hard cyan ring for tech) fades last.
// Basic tier: small, low saturation. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
} as const satisfies Record<string, Palette>;
type El = keyof typeof RAMPS;
/** Steam / dust per element: light top, mid body, dark outline (low saturation, cool slate for tech, warm for fire). */
const VAPOUR: Record<El, readonly [string, string, string]> = {
  fire: ['#ddd3cb', '#a89a90', '#5e534d'],
  tech: ['#d3dee6', '#93a3b0', '#4f5f6c'],
};
const DUST: Record<El, readonly [string, string, string]> = {
  fire: ['#b09a86', '#7d6a5c', '#4a3e36'],
  tech: ['#9aa3b2', '#6c7686', '#3a4250'],
};

function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: Palette, k: number): Palette => p.map((c) => mute(c, k)) as unknown as Palette;

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => em({ ...o, sub: true });

const H = 3.4; // drop height (m)
const LIFT = 0.05; // hidden carrier: lifts the pod spawn point to H
const FALL = 0.15; // pod flight time
const FALL_V = H / (Math.round(FALL * 60 - 1) / 60); // covers H in the steps it lives
const LAND = LIFT + FALL; // impact time
const HOLD = 0.18; // the landed pod stands this long, then opens
const POD_W = 0.5;
const POD_H = 0.95;
const SEAM_Y = 0.48;

/** Flat fan: `n` copies thrown along their own horizontal direction (shapes spread in the camera plane). */
const fan = (e: Emitter, n: number, v: number, turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
    return { ...e, id: `${e.id}_${i}`, velocity: [vx + Math.cos(a) * v, vy, vz + Math.sin(a) * v] as [number, number, number] };
  });

const DUST_N = 8;
const OPEN_SUBS = ['half_l', 'half_r', 'vent_l', 'vent_r', 'vent_up'].map((emitter) => ({ trigger: 'death' as const, emitter }));
const FALL_SUBS = ['streak_back', 'streak', 'pod_fall_back', 'pod_fall'].map((emitter) => ({ trigger: 'death' as const, emitter }));

const build = (el: El): Emitter[] => {
  const p = muted(RAMPS[el], 0.3);
  const v = VAPOUR[el];
  const d = DUST[el];
  return [
    // Ground mark under everything: scorch (fire) / hard ring (tech); fades last.
    em({
      id: 'mark', phase: 'impact', lifetime: 0.95, size: 1.25,
      colorOverLifetime: el === 'fire'
        ? bandsAt([[0, p[1], 0.85], [0.15, p[0], 0.7], [0.55, p[0], 0.4], [0.8, p[0], 0.15]])
        : bandsAt([[0, p[3], 0.9], [0.15, p[2], 0.75], [0.55, p[1], 0.45], [0.8, p[1], 0.15]]),
      sizeOverLifetime: [[0, 0.5], [0.12, 1.05], [0.25, 1], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // Anticipation: a lock-on ring tightens where the pod will land (outline + light band).
    em({
      id: 'lock_back', phase: 'anticipation', lifetime: LAND - 0.02, size: 1.0,
      colorOverLifetime: bandsAt([[0, p[0], 0.5], [0.5, p[0], 0.75]]),
      sizeOverLifetime: [[0, 1.5], [0.5, 1.05], [1, 0.75]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'lock', phase: 'anticipation', lifetime: LAND - 0.02, size: 0.92,
      colorOverLifetime: bandsAt([[0, p[2], 0.6], [0.5, p[3], 0.9]]),
      sizeOverLifetime: [[0, 1.5], [0.5, 1.05], [1, 0.75]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // Hidden carrier: lifts the pod's spawn point above the frame top.
    em({
      id: 'lift', phase: 'anticipation', lifetime: LIFT, size: 0.01, velocity: carry([0, H, 0], LIFT),
      subEmitters: FALL_SUBS, colorOverLifetime: hidden,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // The falling pod: a long tapered re-entry streak (outline, element band) with the pod oval at its head.
    sub({
      id: 'streak_back', lifetime: FALL, size: 0.5, velocity: [0, -FALL_V, 0],
      colorOverLifetime: bandsAt([[0, p[0], 0.9]]),
      render: { mode: 'stretched', stretch: 1.9 / FALL_V, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'streak', lifetime: FALL, size: 0.38, velocity: [0, -FALL_V, 0],
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
      render: { mode: 'stretched', stretch: 1.75 / FALL_V, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'pod_fall_back', lifetime: FALL, size: POD_W, velocity: [0, -FALL_V, 0],
      colorOverLifetime: bandsAt([[0, p[0], 1]]),
      render: { mode: 'stretched', stretch: (POD_H * 1.05 - POD_W) / FALL_V, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'pod_fall', lifetime: FALL, size: POD_W * 0.85, velocity: [0, -FALL_V, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1]]),
      render: { mode: 'stretched', stretch: (POD_H - POD_W) / FALL_V, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Impact: the landed pod (outline + body + hot top band) stands, squashed by the landing, then is gone.
    em({
      id: 'pod_back', phase: 'impact', lifetime: HOLD, size: POD_W * 1.2, velocity: [0, -0.01, 0],
      colorOverLifetime: bandsAt([[0, p[0], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 0.92], [0.45, 1.02], [1, 1]],
      render: { mode: 'stretched', stretch: (POD_H * 1.08 - POD_W * 1.2) / 0.01, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    em({
      id: 'pod', phase: 'impact', lifetime: HOLD, size: POD_W, velocity: [0, -0.01, 0],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.6, p[1], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 0.92], [0.45, 1.02], [1, 1]],
      render: { mode: 'stretched', stretch: (POD_H - POD_W) / 0.01, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Hot base where the nose struck: a small light oval at the bottom of the pod, cooling.
    em({
      id: 'pod_hot', phase: 'impact', lifetime: HOLD, size: POD_W * 0.62, velocity: [0, -0.01, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 0.92], [0.45, 1.02], [1, 0.9]],
      render: { mode: 'stretched', stretch: (POD_H * 0.42 - POD_W * 0.62) / 0.01, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Flat ground glint: two tapered halves split sideways from the landing point.
    ...([1, -1] as const).flatMap((s) => [
      em({
        id: `glint_back_${s > 0 ? 'r' : 'l'}`, phase: 'impact', lifetime: 0.12, size: 0.26, velocity: [0.1 * s, 0.001, 0],
        colorOverLifetime: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.5]]),
        sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0.5]],
        render: { mode: 'stretched', stretch: 11, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
      }),
      em({
        id: `glint_${s > 0 ? 'r' : 'l'}`, phase: 'impact', lifetime: 0.12, size: 0.17, velocity: [0.1 * s, 0.001, 0],
        colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 1]]),
        sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0.5]],
        render: { mode: 'stretched', stretch: 10, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
      }),
    ]),
    // Dust blast: a flat ring of low lobed puffs thrown out along the ground; it slows visually by growing and thinning.
    ...fan(em({
      id: 'dust', phase: 'impact', lifetime: [0.5, 0.65], size: [0.32, 0.42], speed: [0, 0.1], rotation: [0, 360], maxParticles: 2,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.25, 0],
      colorOverLifetime: bandsAt([[0, d[0], 0.9], [0.3, d[1], 0.75], [0.65, d[1], 0.4]]),
      sizeOverLifetime: [[0, 0.25], [0.25, 1], [1, 1.25]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }), DUST_N, 2.4, 0.5),
    // Hot bits kicked up by the landing (embers / plasma bits).
    em({
      id: 'bits', phase: 'impact', lifetime: [0.3, 0.45], size: [0.06, 0.09], speed: [1.2, 2.2], maxParticles: 12,
      bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 1.6, 0], gravity: 7,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 1], [0.61, 0.6], [1, 0.6]],
      render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    // Open: a hidden carrier rises to the seam and fires the halves and the vents there when the pod is gone.
    em({
      id: 'seam', phase: 'impact', lifetime: HOLD, size: 0.01, velocity: carry([0, SEAM_Y, 0], HOLD),
      subEmitters: OPEN_SUBS, colorOverLifetime: hidden,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'half_l', lifetime: 0.36, size: POD_H * 0.55, rotation: 118, velocity: [-2.9, 1.4, 0], gravity: 10,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.3, p[1], 1], [0.6, p[0], 1], [0.8, p[0], 0.5]]),
      sizeOverLifetime: [[0, 1.05], [0.15, 1], [0.6, 0.85], [0.61, 0.55], [1, 0.4]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'half_r', lifetime: 0.36, size: POD_H * 0.55, rotation: -62, velocity: [2.9, 1.4, 0], gravity: 10,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.3, p[1], 1], [0.6, p[0], 1], [0.8, p[0], 0.5]]),
      sizeOverLifetime: [[0, 1.05], [0.15, 1], [0.6, 0.85], [0.61, 0.55], [1, 0.4]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
    // Vented steam: puffy jets out of the seam, sideways and up; they blow away from the spot and thin out in steps.
    ...([['vent_l', -1], ['vent_r', 1]] as const).map(([id, s]) => sub({
      id, lifetime: [0.45, 0.6], size: [0.26, 0.36], speed: [0.1, 0.3], rotation: [0, 360], maxParticles: 6,
      bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [2.1 * s, 0.7, 0],
      colorOverLifetime: bandsAt([[0, v[0], 0.95], [0.35, v[1], 0.7], [0.7, v[1], 0.3]]),
      sizeOverLifetime: [[0, 0.35], [0.2, 1], [1, 1.35]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    })),
    sub({
      id: 'vent_up', lifetime: [0.5, 0.65], size: [0.3, 0.4], speed: [0.1, 0.3], rotation: [0, 360], maxParticles: 4,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 2.2, 0],
      colorOverLifetime: bandsAt([[0, v[0], 0.85], [0.35, v[1], 0.6], [0.7, v[1], 0.25]]),
      sizeOverLifetime: [[0, 0.35], [0.2, 1], [1, 1.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'spawn/drop_pod',
  style: 'toon',
  taxonomy: { role: 'spawn', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LAND },
    { name: 'impact', start: LAND, end: LAND + HOLD },
    { name: 'dissipation', start: LAND + HOLD, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads('fire') }, tech: { gradients: grads('tech') } },
  emitters: build('fire'),
  rigView: 'elevated',
});
