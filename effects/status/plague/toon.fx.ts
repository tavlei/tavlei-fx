// status/plague, toon (poison; basic): a plague damage-over-time on a unit. Proc (the plague starts or spreads): a spore
// puff bursts at the chest: a lobed cloud in three bands (dark outline, muted green body, pale top) pops past full size,
// lobed puffs roll out in five directions as if to spread, and spores are flung off. Loop: green spores drift slowly up
// and round the body (a pale-green dot on a dark outline dot, popping in and shrinking out), a sparse ring of outlined
// miasma puffs hangs low round the waist, and a few olive flies buzz round the body on fast noise. Outro (the plague
// ends): a last spore puff, the miasma rides up and off and the flies scatter. The main shape is a held plague cloud of
// three outlined lobes at the chest (pale core = brightest value), full size from frame 1 and held through the outro, so
// the loop reads as one shape and f12 matches f1. Alpha-blended flat bands with dark outer
// bands, so it reads on light and dark backgrounds. Numbers are art, tuned by eye on the factory renders; none is a
// target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml poison ramp, dark to light; the outline lifted off near-black, the middle bands muted. */
const P = ['#2a4a10', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'].map((c, i) => (i > 0 && i < 4 ? mute(c, 0.35) : c)) as
  [string, string, string, string, string];
/** Miasma body: a mid green, a step under the cloud body. */
const GAS = mute('#5a9a22', 0.3);
/** Flies: a mid olive, dark enough for the light background, light enough for the dark one. */
const FLY = '#5a682a';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flatC = (color: string, a = 1): Gradient => bandsAt([[0, color, a]]);
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const LOOP = 2.0;
const END = LOOP + 0.7;
const SEED = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const bill = (texture: 'puff' | 'disc' | 'star', order: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order,
});
/** An unseen carrier that flies to `at` and fires `subs` there on death. */
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.01, velocity: carry(at, SEED), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bill('puff', 0), ...o,
});

// ---- Spores: an unseen seed anywhere round the body fires a dark outline dot and a pale dot over it at its birth point,
// with one fixed drift per seed set, so the two stay one spore. Four drift sets.
const SPORE_V: Vec3[] = [[0.18, 0.32, 0], [-0.2, 0.28, 0], [0.08, 0.4, 0.1], [-0.1, 0.22, 0.1]];
const SPORE_SIZE: Curve = [[0, 0], [0.1, 1.3], [0.2, 1], [0.75, 1], [0.88, 0.6], [1, 0]];
const spores = (phase: 'loop' | 'outro'): Emitter[] => SPORE_V.flatMap((v, k) => {
  const tag = phase === 'loop' ? `${k}` : `${k}_out`;
  const vel: Vec3 = phase === 'loop' ? v : [v[0] * 3, v[1] * 2.5, v[2]];
  const life = phase === 'loop' ? 1.6 : 0.6;
  const band = (part: string, size: number, g: Gradient, order: number): Emitter => em({
    id: `spore${tag}_${part}`, sub: true, lifetime: life, size, maxParticles: 8, bursts: [{ time: 0, count: 1 }],
    velocity: vel, colorOverLifetime: g, sizeOverLifetime: SPORE_SIZE, render: bill('disc', order),
  });
  return [
    em({
      id: `spore_seed${tag}`, phase, loop: phase === 'loop', lifetime: 0.1, size: 0.01, maxParticles: 4,
      rate: phase === 'loop' ? 1 : 0, bursts: [{ time: 0.12 * k, count: 1 }], shape: { type: 'sphere', radius: 0.6 },
      colorOverLifetime: hidden, subEmitters: [{ trigger: 'birth', emitter: `spore${tag}_ol` }, { trigger: 'birth', emitter: `spore${tag}` }],
      render: bill('puff', 0),
    }),
    band('ol', 0.17, flatC(P[0]), 3),
    em({ ...band('', 0.11, bandsAt([[0, P[3], 1], [0.3, P[2], 1]]), 4), id: `spore${tag}` }),
  ];
});

// ---- Miasma: a sparse ring of lobed puffs low round the waist, each three nested bands on one fixed path.
const MIASMA_SIZE: Curve = [[0, 0], [0.15, 1.12], [0.28, 1], [0.75, 1.05], [0.88, 0.6], [1, 0]];
const miasma = (phase: 'loop' | 'outro'): Emitter[] => {
  const tag = phase === 'loop' ? '' : '_out';
  const v: Vec3 = phase === 'loop' ? [0, 0.12, 0] : [0, 0.7, 0];
  const life = phase === 'loop' ? 1.0 : 0.55;
  const band = (part: string, size: number, g: Gradient, order: number): Emitter => em({
    id: `miasma${tag}_${part}`, sub: true, lifetime: life, size, maxParticles: 10, bursts: [{ time: 0, count: 1 }],
    velocity: v, colorOverLifetime: g, sizeOverLifetime: MIASMA_SIZE, render: bill('puff', order),
  });
  return [
    em({
      id: `miasma_seed${tag}`, phase, loop: phase === 'loop', lifetime: 0.1, size: 0.01, maxParticles: 4,
      rate: phase === 'loop' ? 4 : 0, bursts: [{ time: 0, count: phase === 'loop' ? 3 : 4 }], shape: { type: 'circle', radius: 0.5 },
      colorOverLifetime: hidden,
      subEmitters: ['ol', 'body', 'hi'].map((p) => ({ trigger: 'birth' as const, emitter: `miasma${tag}_${p}` })), render: bill('puff', 0),
    }),
    band('ol', 0.3, flatC(P[0]), 0),
    band('body', 0.25, flatC(GAS), 1),
    band('hi', 0.12, flatC(P[2]), 2),
  ];
};

/** Flies: olive specks buzzing round the body on fast noise; they pop in and shrink away. */
const flies = (phase: 'loop' | 'outro'): Emitter => em({
  id: phase === 'loop' ? 'flies' : 'flies_out', phase, loop: phase === 'loop', lifetime: phase === 'loop' ? [0.9, 1.1] : [0.4, 0.5],
  size: [0.1, 0.115], maxParticles: 4, rate: phase === 'loop' ? 2 : 0, bursts: [{ time: 0, count: 2 }],
  speed: phase === 'loop' ? [0.3, 0.6] : [1.5, 2.2], shape: { type: 'sphere', radius: 0.6 },
  noise: { strength: 0.35, frequency: 5, scrollSpeed: 3, octaves: 1 },
  colorOverLifetime: flatC(FLY), sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.3, 1], [0.75, 1], [0.88, 0.6], [1, 0]], render: bill('disc', 5),
});

// ---- The spore puff (proc on start or spread; again in the outro on the end).
const CHEST: Vec3 = [0, 0.3, 0.15];
const PUFF_DIRS: Vec3[] = [[-1.1, 0.2, 0], [1.1, 0.25, 0], [-0.6, 0.9, 0.1], [0.65, 0.85, 0.1], [0, -0.6, 0.2]];
const PUFF_SIZE: Curve = [[0, 0.3], [0.12, 1.2], [0.25, 1], [0.6, 1.1], [0.75, 0.75], [0.88, 0.4], [1, 0]];
const burst = (tag: string): Emitter[] => {
  const parts: Emitter[] = [];
  // The central cloud: three nested bands, popping past full size, then shrinking away in steps.
  ([['ol', 0.95, flatC(P[0]), 1], ['body', 0.8, bandsAt([[0, P[3], 1], [0.15, P[1], 1]]), 2], ['hi', 0.42, bandsAt([[0, P[4], 1], [0.15, P[3], 1], [0.4, P[2], 1]]), 3]] as const)
    .forEach(([part, size, g, order]) => parts.push(em({
      id: `cloud${tag}_${part}`, sub: true, lifetime: 0.45, size, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation: 30,
      colorOverLifetime: g, sizeOverLifetime: [[0, 0.3], [0.2, 1.25], [0.35, 1], [0.6, 0.85], [0.8, 0.5], [1, 0]], render: bill('puff', order),
    })));
  // Puffs rolling out: each two nested bands on one fixed path.
  PUFF_DIRS.forEach((v, k) => ([['ol', 0.34, flatC(P[0]), 1], ['body', 0.28, bandsAt([[0, P[3], 1], [0.2, GAS, 1]]), 2]] as const)
    .forEach(([part, size, g, order]) => parts.push(em({
      id: `roll${tag}${k}_${part}`, sub: true, lifetime: 0.6, size, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
      velocity: [v[0] * 1.1, v[1] * 1.1, v[2]], rotation: 70 * k, colorOverLifetime: g, sizeOverLifetime: PUFF_SIZE, render: bill('puff', order),
    }))));
  parts.push(em({
    id: `fling${tag}`, sub: true, lifetime: [0.45, 0.6], size: [0.08, 0.1], maxParticles: 10, bursts: [{ time: 0, count: 5 }],
    speed: [1.4, 2.0], shape: { type: 'sphere', radius: 0.15 }, gravity: 1,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.4, P[2], 1]]), sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.3, 1], [0.8, 0.8], [1, 0]],
    render: bill('star', 6),
  }));
  return parts;
};
// ---- The held plague cloud: the main shape. Three lobed puffs at the chest, each three nested bands (dark outline,
// green body, pale core: the brightest value of the effect), born at t = 0 at full size and renewed under itself each
// loop cycle, each breathing slowly on its own beat. An outro copy holds it on after loop end and shrinks away only in
// its last ~13% of life, after the last sampled frame, so f12 still sits on the full cloud and matches f1.
/** Loop copies: one per loop cycle, a hair longer than the cycle so the next copy is under it before it goes (the
 * cloud never blinks at the seam, also when the loop repeats). Breath period LOOP / 2, so the swap lands in phase. */
const CLOUD_LIFE = LOOP + 0.06;
const BREATH = LOOP / 2;
const LOBES: { at: Vec3; size: number; beat: number }[] = [
  { at: [-0.2, 0.22, 0.12], size: 0.5, beat: 0 },
  { at: [0.21, 0.27, 0.12], size: 0.46, beat: 2.1 },
  { at: [0, 0.48, 0.14], size: 0.42, beat: 4.2 },
];
const breathe = (beat: number, life: number, shrink: boolean): Curve => {
  const c: Curve = [];
  const last = shrink ? 0.87 : 1;
  for (let f = 0; f <= last + 1e-9; f += 0.03) c.push([f, 1 + 0.05 * Math.sin((2 * Math.PI * f * life) / BREATH + beat)]);
  if (shrink) c.push([0.94, 0.55], [1, 0]);
  else if (c[c.length - 1]![0] < 1) c.push([1, 1 + 0.05 * Math.sin((2 * Math.PI * life) / BREATH + beat)]);
  return c;
};
/** The lobes for one phase; the outro set takes over at loop end (same look, same place) so the cloud holds on. */
const cloudSet = (tag: string, life: number, shrink: boolean): Emitter[] => LOBES.flatMap(({ size, beat }, k) =>
  ([['ol', 1.2, flatC(P[0]), 1], ['body', 1, flatC(P[2]), 2], ['hi', 0.5, flatC(P[3]), 3]] as const).map(([part, m, g, order]) => em({
    id: `lobe${tag}${k}_${part}`, sub: true, lifetime: life, size: size * m, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
    rotation: 40 * k, colorOverLifetime: g, sizeOverLifetime: breathe(beat, life, shrink), render: bill('puff', order),
  })));
const cloud = cloudSet('', CLOUD_LIFE, false);
const cloudOut = cloudSet('_out', END - LOOP + 0.3, true);
const procBurst = burst('');
const endBurst = burst('_end');

const emitters: Emitter[] = [
  ...LOBES.map(({ at }, k) => carrier(`lobe_seed${k}`, at, cloud.filter((e) => e.id.startsWith(`lobe${k}_`)).map((e) => e.id),
    { phase: 'loop', loop: true, bursts: [{ time: 0, count: 1 }], maxParticles: 2 })),
  ...LOBES.map(({ at }, k) => carrier(`lobe_seed_out${k}`, at, cloudOut.filter((e) => e.id.startsWith(`lobe_out${k}_`)).map((e) => e.id),
    { phase: 'outro', bursts: [{ time: 0, count: 1 }], maxParticles: 1 })),
  ...cloud,
  ...cloudOut,
  carrier('puff_seed', CHEST, procBurst.map((e) => e.id), { phase: 'proc', bursts: [{ time: 0, count: 1 }], maxParticles: 1 }),
  carrier('end_seed', CHEST, endBurst.map((e) => e.id), { phase: 'outro', bursts: [{ time: 0, count: 1 }], maxParticles: 1 }),
  ...miasma('loop'),
  ...miasma('outro'),
  ...procBurst,
  ...endBurst,
  ...spores('loop'),
  ...spores('outro'),
  flies('loop'),
  flies('outro'),
];

export default defineEffect({
  id: 'status/plague',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP },
    { name: 'outro', start: LOOP, end: END },
    { name: 'proc', start: 0, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: {} } },
  emitters,
});
