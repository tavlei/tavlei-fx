// zone/caltrops, toon (physical; defensive): a patch of caltrops scattered on the ground. Intro: eight caltrops are
// tossed out of the middle in low arcs, each lands with a squash and a puff of dust, the boundary ring snaps out past
// its radius and settles, and its rivets pop in one after another round the ring. Loop: the caltrops lie still, each a
// four-point steel star (dark outline, brown-grey body, a pale hub) with a spike standing up from it, on a faint dusty
// floor; one after another they glint (a cream four-point twinkle) and spit two or three metal sparks that hop and fall
// back; a light runs round the boundary ring from rivet to rivet, so the edge always reads and always moves. Outro: the
// spikes fold away, the caltrops sink one after another, the rivets shrink, the ring and floor fade out in steps and a little dust
// settles. Defensive tier: muted, medium size. Elevated rig view. Numbers are art, tuned by eye on the renders; none is
// a target.
//
// Every caltrop and rivet is placed by an invisible carrier that flies to its spot and fires the part's bands there on
// death (`carry`); each phase has its own carriers, and a hold part lives a step longer than the loop period, so the
// loop has no seam.
import { carry, reachSteps, STEP } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Defensive tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml ramp of physical, dark to light, muted for the defensive tier. */
const PHYS = (['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const).map((c) => mute(c, 0.3)) as unknown as Palette;
/** Dust: warm, light, low saturation (an outro layer). */
const DUST = ['#cbbba6', '#a8957f'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.6;
const P = 1.6;
const LOOP_END = INTRO + P;
const OUT = 0.5;
const END = LOOP_END + OUT;
/** Boundary radius (m). */
const R = 1.45;
const CL = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** Meshes are drawn flat: a full-alpha cell of `disc` held still (frame 5 of 4 x 4 lies inside the disc). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const still: Curve = [[0, 1], [1, 1]];

/** Caltrop spots on the ground [x, z] and the yaw of each star (degrees). */
const SPOTS: [number, number, number][] = [
  [-0.78, 0.38, 10], [-0.22, 0.8, 37], [0.5, 0.62, 64], [0.92, 0.02, 21],
  [0.28, -0.18, 52], [-0.42, -0.12, 3], [-0.86, -0.55, 41], [0.12, -0.82, 28],
];
/** Boundary rivets at 0.2 + i * 2pi/10 radians. Keep the unit directions independent of the radius. */
const RIVET_DIRECTIONS = [
  [0.9800665778412416, 0.19866933079506122],
  [0.6761156143683099, 0.7367955455941375],
  [0.11391146653120064, 0.9934909047357762],
  [-0.49180298981248144, 0.8707065057822322],
  [-0.9096654198166136, 0.4153418158455323],
  [-0.9800665778412416, -0.19866933079506127],
  [-0.6761156143683099, -0.7367955455941376],
  [-0.11391146653120054, -0.9934909047357762],
  [0.49180298981248133, -0.8707065057822322],
  [0.9096654198166136, -0.4153418158455324],
] as const;
const RIVETS = RIVET_DIRECTIONS.length;
const rivetAt = (i: number): [number, number] => {
  const [x, z] = RIVET_DIRECTIONS[i]!;
  return [x * R, z * R];
};

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const hstar = (order: number, texture: 'star' | 'disc' = 'star') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const mesh = (m: NonNullable<Emitter['render']['mesh']>, order = 0) => ({
  textureSheet: FLAT, render: { mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order },
});
const SPIKE = { procedural: 'cone' as const, radiusBottom: 0.055, radiusTop: 0, height: 0.2, segments: 10 };

/** Life of a part per phase, and its size curve. Intro parts land with a squash, hold parts stay still, outro parts sink
 * one after another (`k` = 0..1 down the spot list). */
type Ph = 'in' | 'hold' | 'out';
const life = (ph: Ph) => (ph === 'in' ? INTRO + 0.05 : ph === 'hold' ? P + 0.02 : OUT);
const curve = (ph: Ph, k: number): Curve => {
  if (ph === 'hold') return still;
  if (ph === 'in') return [[0, 1.4], [0.08, 0.82], [0.16, 1.08], [0.24, 1], [1, 1]];
  const s = 0.1 + 0.5 * k;
  return [[0, 1], [s, 1], [s + 0.1, 1.15], [s + 0.3, 0], [1, 0]];
};

/** The spikes of every caltrop in phase `ph` (one mesh layer per phase; in the outro they fold away first). */
const spike = (ph: Ph, p: Palette): Emitter => em({
  id: `spike_${ph}`, sub: true, maxParticles: 2 * SPOTS.length + 2, bursts: [{ time: 0, count: 1 }], lifetime: life(ph), size: 1,
  sizeOverLifetime: ph === 'out' ? [[0, 1], [0.08, 1.15], [0.3, 0], [1, 0]] : curve(ph, 0),
  colorOverLifetime: bandsAt([[0, p[2], 1]]), ...mesh(SPIKE, 2),
});
/** The sub emitters of caltrop `i` in phase `ph`: outline star, body star, hub. */
const caltrop = (i: number, ph: Ph, p: Palette): Emitter[] => {
  const [, , yaw] = SPOTS[i]!;
  const k = i / (SPOTS.length - 1);
  const base = { sub: true, maxParticles: 2, bursts: [{ time: 0, count: 1 }], lifetime: life(ph), sizeOverLifetime: curve(ph, k) };
  return [
    em({ ...base, id: `cal${i}_o_${ph}`, size: 0.46, rotation: yaw, colorOverLifetime: bandsAt([[0, p[0], 1]]), render: hstar(0) }),
    em({ ...base, id: `cal${i}_${ph}`, size: 0.34, rotation: yaw, colorOverLifetime: bandsAt([[0, p[1], 1]]), render: hstar(1) }),
    em({ ...base, id: `cal${i}_hub_${ph}`, size: 0.1, colorOverLifetime: bandsAt([[0, p[3], 1]]), render: hstar(2, 'disc') }),
  ];
};
const calSubs = (i: number, ph: Ph) => [...['o_', '', 'hub_'].map((s) => `cal${i}_${s}${ph}`), `spike_${ph}`];

/** Intro toss: a visible caltrop flies from the middle to its spot in a low arc under gravity and fires the landed parts
 * there (the arc's velocity solves the step-wise flight exactly, as `carried` does). */
const TOSS_LIFE = 0.3;
const TOSS_G = 24;
const tossVelocity = (x: number, z: number): [number, number, number] => {
  const n = reachSteps(TOSS_LIFE);
  const t = n * STEP;
  return [x / t, (TOSS_G * STEP * STEP * n * (n + 1)) / 2 / t, z / t];
};

const build = (p: Palette): Emitter[] => {
  const out: Emitter[] = [];
  // Floor: a faint dusty disc over the area, under everything (fades out in steps in the outro).
  out.push(em({
    id: 'floor', phase: 'loop', loop: true, space: 'local', size: 2 * R, lifetime: P + 0.02, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[1], 0.07]]), sizeOverLifetime: still, render: hstar(-1, 'disc'),
  }));
  out.push(em({
    id: 'floor_in', phase: 'intro', space: 'local', size: 2 * R, lifetime: INTRO + 0.03, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[1], 0.03], [0.3, p[1], 0.05], [0.6, p[1], 0.07]]),
    sizeOverLifetime: [[0, 0.2], [0.45, 1.06], [0.7, 1]], render: hstar(-1, 'disc'),
  }));
  out.push(em({
    id: 'floor_out', phase: 'outro', space: 'local', size: 2 * R, lifetime: OUT, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[1], 0.07], [0.4, p[1], 0.04], [0.7, p[1], 0.02]]), sizeOverLifetime: still,
    render: hstar(-1, 'disc'),
  }));
  // Boundary ring: a wide dark ink band under a thin muted-brass band. Intro: snaps out past its radius and settles;
  // outro: fades in alpha steps while it widens a touch.
  const ring = (id: string, phase: 'intro' | 'loop' | 'outro', inner: number, outer: number, c: Gradient, soc: Curve, lt: number) => em({
    id, phase, loop: phase === 'loop', space: 'local', size: 1, lifetime: lt, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: c, sizeOverLifetime: soc, ...mesh({ procedural: 'ring', inner, outer, segments: 72 }, -1),
  });
  const pop: Curve = [[0, 0.15], [0.35, 1.1], [0.55, 0.96], [0.7, 1], [1, 1]];
  const widen: Curve = [[0, 1], [1, 1.06]];
  out.push(
    ring('ring_ink_in', 'intro', R - 0.12, R + 0.04, bandsAt([[0, p[0], 1]]), pop, INTRO + 0.03),
    ring('ring_in', 'intro', R - 0.08, R, bandsAt([[0, p[3], 1], [0.55, p[2], 1]]), pop, INTRO + 0.03),
    ring('ring_ink', 'loop', R - 0.12, R + 0.04, bandsAt([[0, p[0], 1]]), still, P + 0.02),
    ring('ring', 'loop', R - 0.08, R, bandsAt([[0, p[2], 1]]), still, P + 0.02),
    ring('ring_ink_out', 'outro', R - 0.12, R + 0.04, bandsAt([[0, p[0], 1], [0.35, p[0], 0.6], [0.65, p[0], 0.25]]), widen, OUT),
    ring('ring_out', 'outro', R - 0.08, R, bandsAt([[0, p[2], 1], [0.35, p[2], 0.6], [0.65, p[2], 0.25]]), widen, OUT),
  );
  // Rivets on the ring (dark outline disc, brass disc). Intro: they pop in one after another round the ring.
  const rivetSubs = (ph: Ph): Emitter[] => {
    const lt = ph === 'in' ? INTRO + 0.05 : ph === 'hold' ? P + 0.02 : OUT;
    const soc: Curve = ph === 'hold' ? still : ph === 'in' ? [[0, 0], [0.1, 1.5], [0.2, 0.9], [0.28, 1], [1, 1]] : [[0, 1], [0.3, 1.2], [0.75, 0], [1, 0]];
    return [
      em({ id: `rivet_o_${ph}`, sub: true, maxParticles: 2 * RIVETS + 2, bursts: [{ time: 0, count: 1 }], lifetime: lt, size: 0.24,
        colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: soc, render: hstar(0, 'disc') }),
      em({ id: `rivet_${ph}`, sub: true, maxParticles: 2 * RIVETS + 2, bursts: [{ time: 0, count: 1 }], lifetime: lt, size: 0.15,
        colorOverLifetime: bandsAt([[0, p[3], 1]]), sizeOverLifetime: soc, render: hstar(1, 'disc') }),
    ];
  };
  for (let i = 0; i < RIVETS; i++) {
    const [x, z] = rivetAt(i);
    for (const [ph, phase, time] of [['in', 'intro', 0.18 + (0.3 * i) / RIVETS], ['hold', 'loop', 0], ['out', 'outro', 0]] as const)
      out.push(em({
        id: `rivet${i}_${ph}_seed`, phase, loop: phase === 'loop', lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }],
        velocity: carry([x, 0, z], CL), colorOverLifetime: HIDDEN,
        subEmitters: [{ trigger: 'death', emitter: `rivet_o_${ph}` }, { trigger: 'death', emitter: `rivet_${ph}` }],
        render: hstar(0, 'disc'),
      }));
  }
  out.push(...rivetSubs('in'), ...rivetSubs('hold'), ...rivetSubs('out'));
  // Chase light: a cream flash runs round the ring from rivet to rivet, once per loop.
  for (let i = 0; i < RIVETS; i++) {
    const [x, z] = rivetAt(i);
    out.push(em({
      id: `chase${i}_seed`, phase: 'loop', loop: true, lifetime: CL, size: 0.01, bursts: [{ time: (P * i) / RIVETS, count: 1 }],
      velocity: carry([x, 0.02, z], CL), colorOverLifetime: HIDDEN, subEmitters: [{ trigger: 'death', emitter: 'chase' }],
      render: hstar(0, 'disc'),
    }));
  }
  out.push(em({
    id: 'chase', sub: true, maxParticles: 4, bursts: [{ time: 0, count: 1 }], lifetime: 0.36, size: 0.27,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]), sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.5, 0.8], [1, 0]],
    render: hstar(3, 'disc'),
  }));
  // Caltrops. Intro: a tossed caltrop arcs out of the middle and lands; loop: held parts; outro: sink one by one.
  SPOTS.forEach(([x, z], i) => {
    const t0 = 0.02 + i * 0.022;
    out.push(em({
      id: `toss${i}`, phase: 'intro', lifetime: TOSS_LIFE, size: 0.36, rotation: [0, 360], bursts: [{ time: t0, count: 1 }],
      velocity: tossVelocity(x, z), gravity: TOSS_G, colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1]],
      subEmitters: [...calSubs(i, 'in'), 'land_dust'].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }));
    for (const [ph, phase] of [['hold', 'loop'], ['out', 'outro']] as const)
      out.push(em({
        id: `cal${i}_${ph}_seed`, phase, loop: phase === 'loop', lifetime: CL, size: 0.01, bursts: [{ time: 0, count: 1 }],
        velocity: carry([x, 0, z], CL), colorOverLifetime: HIDDEN,
        subEmitters: [...calSubs(i, ph), ...(ph === 'out' ? ['out_dust'] : [])].map((emitter) => ({ trigger: 'death' as const, emitter })),
        render: hstar(0, 'disc'),
      }));
    out.push(...caltrop(i, 'in', p), ...caltrop(i, 'hold', p), ...caltrop(i, 'out', p));
  });
  out.push(spike('in', p), spike('hold', p), spike('out', p));
  // Glints: once per loop each caltrop flashes a cream four-point twinkle over a muted-brass backing star at its spike
  // tip and spits a few metal sparks that hop and fall back.
  const ORDER = [0, 4, 2, 6, 1, 5, 3, 7];
  ORDER.forEach((i, n) => {
    const [x, z] = SPOTS[i]!;
    out.push(em({
      id: `glint${i}_seed`, phase: 'loop', loop: true, lifetime: CL, size: 0.01, bursts: [{ time: 0.05 + (P * n) / ORDER.length, count: 1 }],
      velocity: carry([x, 0.2, z], CL), colorOverLifetime: HIDDEN,
      subEmitters: ['glint_back', 'glint', 'sparks'].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: hstar(0, 'disc'),
    }));
  });
  const twinkle: Curve = [[0, 0], [0.2, 1.25], [0.4, 0.8], [0.6, 1], [1, 0]];
  out.push(
    em({ id: 'glint_back', sub: true, maxParticles: 3, bursts: [{ time: 0, count: 1 }], lifetime: 0.34, size: 0.46, rotation: 45,
      colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: twinkle,
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 } }),
    em({ id: 'glint', sub: true, maxParticles: 3, bursts: [{ time: 0, count: 1 }], lifetime: 0.34, size: 0.34, rotation: 45,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]), sizeOverLifetime: twinkle,
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 } }),
    em({ id: 'sparks', sub: true, maxParticles: 10, bursts: [{ time: 0, count: 3 }], lifetime: [0.35, 0.45], size: [0.07, 0.09],
      speed: [1.0, 1.5], shape: { type: 'cone', angle: 40, radius: 0.02 }, velocity: [0, 1.4, 0], gravity: 9, rotation: [0, 90],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]), sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.7, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 } }),
  );
  // Dust: a small warm puff where each tossed caltrop lands, and as each sinks away (outlives the rest).
  for (const [id, n, lt] of [['land_dust', 3, [0.35, 0.5]], ['out_dust', 2, [0.3, 0.4]]] as const)
    out.push(em({
      id, sub: true, maxParticles: 24, bursts: [{ time: 0, count: n }], lifetime: [lt[0], lt[1]], size: [0.18, 0.26],
      speed: [0.4, 0.7], shape: { type: 'sphere', radius: 0.05 }, velocity: [0, 0.35, 0], gravity: 0.6, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, DUST[0], 0.85], [0.45, DUST[1], 0.6]]), sizeOverLifetime: [[0, 0.3], [0.3, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 3 },
    }));
  return out;
};

const EMITTERS = build(PHYS);

export default defineEffect({
  id: 'zone/caltrops',
  style: 'toon',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: Object.fromEntries(EMITTERS.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters: EMITTERS,
  rigView: 'elevated',
});
