// teleport/recall, toon (water, neutral; basic): channel rings rise up the body, then a flash and the unit is gone
// home; the arrive point plays the same shapes in reverse, so leave and arrive read as one move. Seen from above
// (rigView elevated) so the flat rings read as rings. Anticipation: a ground ring pops at the feet, three flat rings
// rise up the body one after another (each pops in with overshoot and snaps off at the top) and small streaks rise
// with them. Release (the leave): a tall pillar and a star pop over the body, the ground ring snaps out and sparks fly.
// Impact (the arrive): the same pillar and star at home, three rings drop down the body and the ground ring pops in.
// Dissipation: the home ring steps down in value and snaps away, a ripple rings out and sparks fall. Every bright band
// sits on a dark outline band, so it reads on a light background. Flavour: water adds foam puffs at the feet and
// falling droplets; neutral keeps only clean sparks and rings. Small and low saturation (basic tier). Numbers are art,
// tuned by eye on the factory renders; none is a target.
//
// Rings and pillars sit off the anchor (feet, head), so each is fired by an invisible carrier (`carry`).
import { capsule, carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'water' | 'neutral';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Basic tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

type Anchor = 'source' | 'target';
type Tex = 'disc' | 'ring_hard' | 'star' | 'puff' | 'streak';
const B = (texture: Tex, order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const H = (order: number) => ({ mode: 'horizontal' as const, texture: 'ring_hard' as const, blend: 'alpha' as const, intensity: 1, order });
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});

const FEET = -0.95; // the anchor is the body centre (y 1); the ground is 0.95 m below it
const TOP = 0.95;
const CL = 0.04; // carrier life (two steps)
const T_LEAVE = 0.6;
const T_ARRIVE = 0.72;
const DUR = 1.5;

/** Flat body ring: pop with overshoot, settle, taper as it travels, snap off. */
const RING_POP: [number, number][] = [[0, 0.3], [0.07, 1.28], [0.14, 0.93], [0.21, 1.03], [0.28, 1], [0.86, 0.74], [0.87, 0]];
const GR = 1.5; // ground ring size (outer radius 0.45 x size)
const BR = 1.1; // body ring size

/** One end: ground ring, travelling rings, pillar, star, sparks, flavour. `dir` +1 = rings rise (leave), -1 = drop. */
function end(el: El, pre: string, anchor: Anchor, dir: 1 | -1): Emitter[] {
  const p = RAMPS[el];
  const m2 = mute(p[2], 0.25);
  const m3 = mute(p[3], 0.15);
  const ol = p[0];
  const leave = dir === 1;
  const flashPhase = leave ? 'release' : 'impact';

  // Ground ring at the feet: leave = pops on the channel start, holds, snaps out on the flash; arrive = pops after the
  // flash, steps down and snaps away.
  const grLife = leave ? T_LEAVE + 0.12 : 0.66;
  const grCurve: [number, number][] = leave
    ? [[0, 0.2], [0.05, 1.2], [0.1, 0.94], [0.15, 1], [0.82, 1], [0.87, 1.3], [0.95, 1.45], [0.96, 0]]
    : [[0, 0.2], [0.07, 1.25], [0.14, 0.94], [0.21, 1.02], [0.28, 1], [0.8, 0.92], [0.81, 0]];
  const grCol = leave
    ? bandsAt([[0, p[4], 1], [0.06, m2, 1], [0.82, p[4], 1], [0.9, m3, 0.8]])
    : bandsAt([[0, p[4], 1], [0.1, m3, 1], [0.4, m2, 1], [0.62, p[1], 0.85]]);
  const grOl = leave ? bandsAt([[0, ol, 1], [0.9, ol, 0.8]]) : bandsAt([[0, ol, 1], [0.62, ol, 0.85]]);
  const ground = [
    em({ id: `${pre}_gr_seed`, anchor, phase: leave ? 'anticipation' : 'impact', lifetime: CL, size: 0.01,
      bursts: [{ time: leave ? 0 : 0.08, count: 1 }], velocity: carry([0, FEET + 0.03, 0], CL),
      subEmitters: [`${pre}_gr_olo`, `${pre}_gr_oli`, `${pre}_gr`].map((emitter) => ({ trigger: 'death' as const, emitter })), render: B('disc', 3) }),
    em({ id: `${pre}_gr_olo`, sub: true, anchor, lifetime: grLife, size: GR * 1.13, colorOverLifetime: grOl, sizeOverLifetime: grCurve, render: H(1) }),
    em({ id: `${pre}_gr_oli`, sub: true, anchor, lifetime: grLife, size: GR * 0.86, colorOverLifetime: grOl, sizeOverLifetime: grCurve, render: H(1) }),
    em({ id: `${pre}_gr`, sub: true, anchor, lifetime: grLife, size: GR, colorOverLifetime: grCol, sizeOverLifetime: grCurve, render: H(2) }),
  ];

  // Travelling rings: three flat rings up (leave, a slow channel) or down (arrive, a fast drop) the body.
  const rLife = leave ? 0.48 : 0.34;
  const rSpeed = ((TOP - FEET) / (rLife * 0.87)) * dir;
  const rTimes = leave ? [0.06, 0.2, 0.34] : [0.02, 0.09, 0.16];
  const rCol = bandsAt([[0, p[4], 1], [0.12, m3, 1], [0.55, m2, 1]]);
  const rOl = bandsAt([[0, ol, 1]]);
  const ringsSub = [`${pre}_ring_olo`, `${pre}_ring_oli`, `${pre}_ring`];
  const rings = [
    em({ id: `${pre}_ring_seed`, anchor, phase: leave ? 'anticipation' : 'impact', lifetime: CL, size: 0.01, maxParticles: 3,
      bursts: rTimes.map((time) => ({ time, count: 1 })), velocity: carry([0, leave ? FEET + 0.05 : TOP, 0], CL),
      subEmitters: ringsSub.map((emitter) => ({ trigger: 'death' as const, emitter })), render: B('disc', 3) }),
    em({ id: ringsSub[0]!, sub: true, anchor, maxParticles: 3, lifetime: rLife, size: BR * 1.14, velocity: [0, rSpeed, 0],
      colorOverLifetime: rOl, sizeOverLifetime: RING_POP, render: H(1) }),
    em({ id: ringsSub[1]!, sub: true, anchor, maxParticles: 3, lifetime: rLife, size: BR * 0.85, velocity: [0, rSpeed, 0],
      colorOverLifetime: rOl, sizeOverLifetime: RING_POP, render: H(1) }),
    em({ id: ringsSub[2]!, sub: true, anchor, maxParticles: 3, lifetime: rLife, size: BR, velocity: [0, rSpeed, 0],
      colorOverLifetime: rCol, sizeOverLifetime: RING_POP, render: H(2) }),
  ];

  // Pillar over the body: a dark outline band under a light band, same stroke (capsule), pops wide and thins away.
  const a: [number, number, number] = [0, FEET, 0];
  const b: [number, number, number] = [0, TOP + 0.35, 0];
  const pillarCurve: [number, number][] = [[0, 0.35], [0.18, 1.3], [0.4, 1], [0.7, 0.55], [0.71, 0]];
  const pillar = (id: string, width: number, order: number, col: Gradient): Emitter[] => {
    const c = capsule(a, b, width, { reach: width * 0.3 });
    return [
      em({ id: `${id}_seed`, anchor, phase: flashPhase, lifetime: CL, size: 0.01, velocity: carry(c.head, CL),
        subEmitters: [{ trigger: 'death', emitter: id }], render: B('disc', 3) }),
      em({ id, sub: true, anchor, lifetime: 0.2, size: width, velocity: c.velocity, colorOverLifetime: col, sizeOverLifetime: pillarCurve,
        render: { mode: 'stretched', stretch: c.stretch, texture: 'streak', blend: 'alpha', intensity: 1, order } }),
    ];
  };

  const starCurve: [number, number][] = [[0, 0.4], [0.25, 1.3], [0.5, 1], [0.8, 0.6], [0.81, 0]];
  return [
    ...ground,
    ...rings,
    ...pillar(`${pre}_pillar_ol`, 1.15, 1, bandsAt([[0, ol, 1]])),
    ...pillar(`${pre}_pillar`, 0.9, 2, bandsAt([[0, p[4], 1], [0.45, m3, 1]])),
    // Channel streaks rise with the rings (leave) or fall with them (arrive).
    em({
      id: `${pre}_streaks`, anchor, phase: leave ? 'anticipation' : 'impact', lifetime: [0.24, 0.3], size: [0.1, 0.14], maxParticles: 14,
      bursts: leave ? [{ time: 0, count: 5 }, { time: 0.14, count: 3 }, { time: 0.28, count: 3 }, { time: 0.42, count: 3 }] : [{ time: 0.04, count: 4 }, { time: 0.12, count: 3 }],
      shape: { type: 'sphere', radius: 0.42 }, velocity: [0, 3.6 * dir, 0],
      colorOverLifetime: bandsAt([[0, m2, 1], [0.55, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.6, 1], [0.61, 0.6], [1, 0.4]],
      render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
    }),
    em({ id: `${pre}_star_back`, anchor, phase: flashPhase, lifetime: 0.18, size: 1.2, rotation: 15,
      colorOverLifetime: bandsAt([[0, ol, 1]]), sizeOverLifetime: starCurve, render: B('star', 3) }),
    em({ id: `${pre}_star`, anchor, phase: flashPhase, lifetime: 0.18, size: 0.95, rotation: 15,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, m3, 1]]), sizeOverLifetime: starCurve, render: B('star', 4) }),
    em({
      id: `${pre}_sparks`, anchor, phase: flashPhase, lifetime: [0.32, 0.45], size: [0.07, 0.1], maxParticles: 8,
      bursts: [{ time: 0.02, count: 7 }], shape: { type: 'sphere', radius: 0.25 }, speed: [1.8, 2.6], velocity: [0, 0.8, 0], gravity: 3,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, m2, 1], [0.6, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.7, 0.8], [0.71, 0.5], [1, 0.4]],
      render: B('disc', 4),
    }),
    ...foam(el, pre, anchor, flashPhase, p, m2, m3),
  ];
}

/** Foam lobes round the feet: x, z offset, size, rotation, delay. */
const FOAM: [x: number, z: number, s: number, rot: number, delay: number][] = [
  [-0.36, 0.12, 0.36, 20, 0],
  [0.34, 0.16, 0.32, 140, 0.01],
  [-0.12, 0.3, 0.3, 260, 0.02],
  [0.16, -0.2, 0.28, 80, 0.015],
];
/** Water only: foam lobes pop round the feet (dark outline puff under a light puff, one carrier each) and sink.
 * Droplets (water) or sparks (neutral) fall. */
function foam(el: El, pre: string, anchor: Anchor, phase: 'release' | 'impact', p: Palette, m2: string, m3: string): Emitter[] {
  const curve: [number, number][] = [[0, 0.3], [0.1, 1.25], [0.2, 0.94], [0.3, 1], [0.65, 0.85], [0.66, 0.55], [0.85, 0.5], [0.86, 0]];
  const lobes = FOAM.flatMap(([x, z, sz, rot, delay], i) => {
    const ids = [`${pre}_foam${i}_ol`, `${pre}_foam${i}`];
    return [
      em({ id: `${pre}_foam${i}_seed`, anchor, phase, lifetime: CL, size: 0.01, bursts: [{ time: 0.02 + delay, count: 1 }],
        velocity: carry([x, FEET + 0.12, z], CL), subEmitters: ids.map((emitter) => ({ trigger: 'death' as const, emitter })), render: B('disc', 3) }),
      em({ id: ids[0]!, sub: true, anchor, lifetime: 0.6, size: sz + 0.1, rotation: rot, velocity: [0, 0.15, 0],
        colorOverLifetime: only(el, 'water', bandsAt([[0, p[0], 1], [0.66, p[0], 0.8]])), sizeOverLifetime: curve, render: B('puff', 1) }),
      em({ id: ids[1]!, sub: true, anchor, lifetime: 0.6, size: sz, rotation: rot, velocity: [0, 0.15, 0],
        colorOverLifetime: only(el, 'water', bandsAt([[0, p[4], 1], [0.15, m3, 1], [0.4, m2, 1], [0.66, p[1], 0.85]])), sizeOverLifetime: curve, render: B('puff', 2) }),
    ];
  });
  return [
    ...lobes,
    em({
      id: `${pre}_drops`, anchor, phase, lifetime: [0.45, 0.6], size: [0.08, 0.11], maxParticles: 8,
      bursts: [{ time: 0.05, count: 6 }], shape: { type: 'sphere', radius: 0.3 }, speed: [1.0, 1.6], velocity: [0, 2.4, 0], gravity: 7,
      colorOverLifetime: bandsAt([[0, m3, 1], [0.35, m2, 1], [0.7, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.75, 1], [0.76, 0.5], [1, 0.4]],
      render: B('disc', 4),
    }),
  ];
}

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const m2 = mute(p[2], 0.25);
  return [
    ...end(el, 'out', 'source', 1),
    ...end(el, 'in', 'target', -1),
    // Home ripple: a flat ring, no outline (an outro, lower value), rings out from the feet after the arrive, steps down and snaps off.
    em({ id: 'in_ripple_seed', anchor: 'target', phase: 'dissipation', lifetime: CL, size: 0.01, maxParticles: 2,
      bursts: [{ time: 0.02, count: 1 }, { time: 0.18, count: 1 }], velocity: carry([0, FEET + 0.02, 0], CL),
      subEmitters: [{ trigger: 'death', emitter: 'in_ripple' }], render: B('disc', 3) }),
    em({ id: 'in_ripple', sub: true, anchor: 'target', maxParticles: 2, lifetime: 0.4, size: 1.7,
      colorOverLifetime: bandsAt([[0, m2, 1], [0.4, p[1], 1]]), sizeOverLifetime: [[0, 1.1], [0.75, 1.45], [0.76, 0]], render: H(2) }),
  ];
};

const ELS: El[] = ['water', 'neutral'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'teleport/recall',
  style: 'toon',
  taxonomy: { role: 'teleport', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 1,
  rigView: 'elevated',
  phases: [
    { name: 'anticipation', start: 0, end: T_LEAVE },
    { name: 'release', start: T_LEAVE, end: T_ARRIVE },
    { name: 'impact', start: T_ARRIVE, end: T_ARRIVE + 0.24 },
    { name: 'dissipation', start: T_ARRIVE + 0.24, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('water'),
});
