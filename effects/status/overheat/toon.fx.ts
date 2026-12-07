// status/overheat, toon (fire; basic): a unit running red-hot. Loop: a banded heat glow throbs on the body twice per
// loop (dark red shell, orange body, small amber core with a cream hot spot, the brightest value), each throb snapping
// past its size and settling while a thin heat ring ripples out; short heat strokes (dark red outline round an amber
// core) rise off the body, and the two shoulder vents take turns to hiss out a short run of lobed steam puffs (pale
// top lobe over a grey-blue body over a slate rim) that swell, drift up and outward and shrink away. A few small
// embers rise. Proc (overheat starts) and outro (it ends): a steam burst, a ring of nested puffs blown out round the
// body behind a quick ring and a one-frame cream flash; on the outro the glow shrinks away in steps.
// Basic tier: small, the fire ramp muted a little. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Fire ramp of taxonomy/element.yaml, dark to light, muted for the basic tier (the cream hot spot stays). */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'].map((c, i) => (i < 4 ? mute(c, 0.15) : c));
/** Steam: three cool bands (slate rim, grey-blue body, pale top lobe), so it reads on light ground too. */
const STEAM = { rim: '#5f7590', body: '#a9bdd0', top: '#f2f6fa' } as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

/** Loop period (s): two throbs. */
const LOOP_END = 1.6;
const BEAT = LOOP_END / 2;
const END = 2.2;
const SEED = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const bill = (texture: 'disc' | 'puff' | 'ring_hard' | 'star' | 'flash', order?: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}),
});
/** An unseen carrier that flies to `at` and fires `subs` there on death. */
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.01, velocity: carry(at, SEED), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bill('disc'), ...o,
});

// ---- Heat glow: one copy of each band per beat, living exactly one beat (seamless). The throb snaps past its size
// on the beat and settles; both ends are the same size.
const THROB: Curve = [[0, 1], [0.06, 1.16], [0.16, 0.95], [0.26, 1], [1, 1]];
const GLOW_AT: Vec3 = [0, 0.15, 0];
/** Bands: lobed puffs for the shell and body (a puffy heat blob, not a target), round discs for the core and hot spot. */
const GLOW: [id: string, size: number, color: string, a: number, tex: 'puff' | 'disc', rot: number][] = [
  ['glow_shell', 1.2, F[1]!, 1, 'puff', 10],
  ['glow_body', 0.92, F[2]!, 0.95, 'puff', 40],
  ['glow_core', 0.44, F[3]!, 0.95, 'disc', 0],
  ['glow_hot', 0.2, F[4]!, 1, 'disc', 0],
];
const glow: Emitter[] = GLOW.map(([id, size, color, a, tex, rot]) => em({
  id, sub: true, lifetime: BEAT, size, bursts: [{ time: 0, count: 1 }], colorOverLifetime: bandsAt([[0, color, a]]),
  rotation: rot, sizeOverLifetime: THROB, render: bill(tex, -1),
}));
/** Outro: the glow bands shrink away in steps, the core last. */
const glowOut: Emitter[] = GLOW.map(([id, size, color, a, tex, rot], i) => em({
  id: `${id}_out`, sub: true, lifetime: 0.45, size, bursts: [{ time: 0, count: 1 }], colorOverLifetime: bandsAt([[0, color, a]]),
  rotation: rot, sizeOverLifetime: [[0, 1], [0.2 + 0.1 * i, 1], [0.21 + 0.1 * i, 0.6], [0.5 + 0.1 * i, 0.6], [0.51 + 0.1 * i, 0], [1, 0]],
  render: bill(tex, -1),
}));
/** Heat ring: rippling out on each throb, stepping down in alpha. */
const ripple = em({
  id: 'ripple', sub: true, lifetime: 0.4, size: 1.45, bursts: [{ time: 0, count: 1 }],
  colorOverLifetime: bandsAt([[0, F[2]!, 1], [0.35, F[1]!, 0.85], [0.7, F[1]!, 0.5]]),
  sizeOverLifetime: [[0, 0.7], [0.3, 1.0], [1, 1.15]], render: bill('ring_hard', -1),
});

// ---- Heat strokes: an unseen seed fires two stretched bands at its birth point (outline under core, same head).
const STROKE_V = 2.0;
const STROKE_LEN = 0.34;
const strokeFor = (w: number) => (STROKE_LEN + 0.08 - w) / STROKE_V;
const strokes: Emitter[] = [
  em({
    id: 'stroke_seeds', phase: 'loop', loop: true, lifetime: 0.05, size: 0.01, maxParticles: 4, rate: 6,
    shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 0, 0], colorOverLifetime: hidden, render: bill('disc'),
    subEmitters: [{ trigger: 'birth', emitter: 'stroke_back' }, { trigger: 'birth', emitter: 'stroke' }],
  }),
  em({
    id: 'stroke_back', sub: true, lifetime: 0.38, size: 0.12, maxParticles: 8, velocity: [0, STROKE_V, 0], bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, F[1]!, 1], [0.6, F[1]!, 0.75], [0.82, F[0]!, 0.45]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: strokeFor(0.12), texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'stroke', sub: true, lifetime: 0.38, size: 0.065, maxParticles: 8, velocity: [0, STROKE_V, 0], bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.25, F[3]!, 1], [0.6, F[2]!, 0.8], [0.82, F[2]!, 0.45]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: strokeFor(0.065), texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
];

// ---- Steam puffs: nested bands spawned at one point with one velocity and rotation, so they stay nested.
const PUFF: Curve = [[0, 0.3], [0.1, 1.15], [0.22, 1], [0.7, 1.9], [0.85, 1.8], [1, 0.3]];
const BANDS: [part: string, k: number, rise: number, g: Gradient][] = [
  ['rim', 1.18, 0, bandsAt([[0, STEAM.rim, 0.85], [0.65, STEAM.rim, 0.6]])],
  ['body', 1, 0, bandsAt([[0, STEAM.body, 0.9], [0.65, STEAM.body, 0.7]])],
  ['top', 0.5, 0.14, bandsAt([[0, STEAM.top, 0.95], [0.65, STEAM.top, 0.75]])],
];
const puffBands = (id: string, dir: Vec3, o: { life: number; size: number; curve: Curve; rot: number; max: number }): Emitter[] =>
  BANDS.map(([part, k, up, g], n) => em({
    id: `${id}_${part}`, sub: true, lifetime: o.life, size: o.size * k, maxParticles: o.max, bursts: [{ time: 0, count: 1 }],
    velocity: [dir[0], dir[1] * (1 + up) + up * 0.3, dir[2]], rotation: o.rot + 12 * n, colorOverLifetime: g,
    sizeOverLifetime: o.curve, render: bill('puff', n),
  }));

/** Vents: shoulder mouths and when each hisses (three puffs 0.09 s apart); the two take turns. */
const VENTS: { id: string; at: Vec3; dir: Vec3; hiss: number }[] = [
  { id: 'r', at: [0.24, 0.42, 0], dir: [0.42, 0.85, 0], hiss: 0.1 },
  { id: 'l', at: [-0.24, 0.42, 0], dir: [-0.42, 0.85, 0], hiss: 0.9 },
];
const vents: Emitter[] = VENTS.flatMap((v, i) => {
  const puffs = puffBands(`vent_${v.id}`, v.dir, { life: 0.66, size: 0.2, curve: PUFF, rot: 30 + 50 * i, max: 6 });
  const jet = em({
    id: `jet_${v.id}`, sub: true, lifetime: 0.14, size: 0.09, maxParticles: 4, bursts: [{ time: 0, count: 1 }],
    velocity: [v.dir[0] * 3, v.dir[1] * 3, 0], colorOverLifetime: bandsAt([[0, STEAM.top, 1], [0.5, STEAM.body, 0.9]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 3 },
  });
  return [
    carrier(`vent_${v.id}_seed`, v.at, [...puffs.map((e) => e.id), jet.id], {
      phase: 'loop', loop: true, maxParticles: 3, bursts: [0, 0.09, 0.18].map((t) => ({ time: v.hiss + t, count: 1 })),
    }),
    ...puffs,
    jet,
  ];
});

// ---- Steam burst (proc and outro): eight nested puffs blown out round the body, a quick ring, a one-frame flash.
const BURST_DIRS = 8;
const burstPuffs = (phase: 'proc' | 'outro'): Emitter[] => Array.from({ length: BURST_DIRS }, (_, k) => {
  const a = (k / BURST_DIRS) * 2 * Math.PI + 0.2;
  const s = phase === 'proc' ? 1.7 : 1.4;
  return puffBands(`${phase}_p${k}`, [Math.cos(a) * s, Math.sin(a) * s * 0.8 + 0.45, 0], {
    life: phase === 'proc' ? 0.55 : 0.6, size: 0.24, rot: 37 * k, max: 1,
    curve: [[0, 0.3], [0.1, 1.25], [0.25, 1], [0.6, 1.5], [0.8, 1.4], [1, 0.2]],
  });
}).flat();
const burst = (phase: 'proc' | 'outro'): Emitter[] => {
  const puffs = burstPuffs(phase);
  const ring = em({
    id: `${phase}_ring`, sub: true, lifetime: 0.26, size: 1.7, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, STEAM.top, 0.9], [0.35, STEAM.body, 0.6], [0.7, STEAM.rim, 0.3]]),
    sizeOverLifetime: [[0, 0.35], [0.35, 1.05], [1, 1.15]], render: bill('ring_hard', 3),
  });
  const flash = em({
    id: `${phase}_flash`, sub: true, lifetime: 0.12, size: 0.7, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.5, F[3]!, 0.9]]),
    sizeOverLifetime: [[0, 0.6], [0.4, 1.15], [1, 0.8]], render: bill('flash', 3),
  });
  const subs = [ring.id, flash.id, ...puffs.map((e) => e.id), ...(phase === 'outro' ? glowOut.map((e) => e.id) : [])];
  return [carrier(`${phase}_seed`, GLOW_AT, subs, { phase, bursts: [{ time: 0, count: 1 }], maxParticles: 1 }), ring, flash, ...puffs];
};

const embers = em({
  id: 'embers', phase: 'loop', loop: true, lifetime: [0.6, 0.8], size: [0.06, 0.08], maxParticles: 6, rate: 4,
  bursts: [{ time: 0, count: 1 }], speed: [0.1, 0.3], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.0, 0], rotation: [0, 45],
  colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.35, F[3]!, 1], [0.7, F[2]!, 0.85]]),
  sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.35, 1], [1, 0]], render: bill('star', 3),
});

// Order -1: the heat glow and ripple under everything; 0..2: steam bands back to front; 3: jets, flashes, embers on top.
const emitters: Emitter[] = [
  carrier('glow_seed', GLOW_AT, [...glow.map((e) => e.id), 'ripple'], {
    phase: 'loop', loop: true, maxParticles: 2, bursts: [{ time: 0, count: 1 }, { time: BEAT, count: 1 }],
  }),
  ripple,
  ...glow,
  ...glowOut,
  ...strokes,
  ...vents,
  ...burst('proc'),
  ...burst('outro'),
  embers,
];

export default defineEffect({
  id: 'status/overheat',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  emitters,
});
