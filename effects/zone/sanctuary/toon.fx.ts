// zone/sanctuary, toon (nature, water; defensive): a healing circle on the ground with motes rising out of it. Intro: a
// pale flash star pops in the middle, the boundary ring snaps out past its radius and settles (ink band first, then the
// body and the bright inner band), the floor splats out and the first motes pop up. Loop: a fat boundary ring in three
// flat bands (dark ink, mid body, a pale inner band, the brightest thing on screen) over a faint lobed floor; a light
// runs round the ring from stud to stud, a heal pulse ring grows from the middle out and tucks under the boundary, and
// motes pop up at fixed spots one after another (an outlined disc with a squash pop) and rise, each ending in a small
// twinkle. Outro: the floor and pulse cut away, the ring bands shrink off one after another (bright band, body, ink),
// and the last motes rise out of an empty floor. Defensive tier: muted, medium size. Elevated rig view. Numbers are
// art, tuned by eye on the renders; none is a target.
//
// Every mote and stud is placed by an invisible carrier that flies to its spot and fires the part's bands there on death
// (`carry`), so the outline and body of a mote share one spot and one motion.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Defensive tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml ramps, dark to light, muted for the defensive tier. */
const RAMPS: Record<string, Palette> = Object.fromEntries(
  Object.entries({
    nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
    water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  }).map(([k, p]) => [k, p.map((c) => mute(c, 0.28)) as unknown as Palette]),
);

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.45;
const P = 2;
const LOOP_END = INTRO + P;
const OUT = 1.05;
const END = LOOP_END + OUT;
/** Boundary radius (m). */
const R = 1.4;
const CL = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** Meshes are drawn flat: a full-alpha cell of `disc` held still (frame 5 of 4 x 4 lies inside the disc). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const still: Curve = [[0, 1], [1, 1]];

/** Mote spots on the ground [x, z] (a sunflower spread inside the ring), and the loop time each fires. */
const MOTES = 14;
const spot = (i: number): [number, number] => {
  const r = 0.95 * Math.sqrt((i + 0.6) / MOTES);
  const a = i * 2.39996 + 0.4;
  return [Math.cos(a) * r, Math.sin(a) * r];
};
/** Firing order shuffled so neighbours do not fire in turn. */
const FIRE = [0, 7, 3, 10, 5, 12, 1, 8, 13, 4, 11, 2, 9, 6];
const MOTE_LIFE = 0.78;
const MOTE_RISE = 1.35;
/** The twinkle lives the mote's life unseen, then 0.2 s more as a star (`TW` = share of its life hidden). */
const TW_LIFE = MOTE_LIFE + 0.16;
const TW = (MOTE_LIFE - 0.02) / TW_LIFE;
/** Studs on the boundary ring. */
const STUDS = 12;
const studAt = (i: number): [number, number] => {
  const a = (2 * Math.PI * i) / STUDS + 0.13;
  return [Math.cos(a) * (R - 0.07), Math.sin(a) * (R - 0.07)];
};

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const flat = (order: number, texture: 'star' | 'disc' | 'puff' = 'disc') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const bill = (order: number, texture: 'star' | 'disc' = 'disc') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const ringMesh = (inner: number, outer: number, order: number) => ({
  textureSheet: FLAT, render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 96 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order },
});

/** Boundary bands [id, inner, outer, palette index]: wide ink, body, a pale inner band (the primary). */
const BANDS: [string, number, number, number][] = [
  ['ink', R - 0.18, R + 0.03, 0],
  ['body', R - 0.16, R, 2],
  ['core', R - 0.12, R - 0.04, 4],
];

/** The inner floor pad: halfway between the body and mid bands. */
const PAD = (p: Palette): string => {
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = c(p[1]);
  const b = c(p[2]);
  return '#' + a.map((v, i) => Math.round(v + (b[i]! - v) * 0.45).toString(16).padStart(2, '0')).join('');
};

const build = (p: Palette): Emitter[] => {
  const out: Emitter[] = [];
  // Floor in two flat bands under everything: a round dark pad that fills the ring, a lighter lobed pad on it.
  const floor = (id: string, phase: 'intro' | 'loop' | 'outro', lt: number, soc: Curve, inner: boolean) =>
    em({ id: inner ? `${id}_inner` : id, phase, loop: phase === 'loop', space: 'local', size: inner ? 2 * R - 0.45 : (R - 0.1) / 0.45,
      lifetime: lt, bursts: [{ time: 0, count: 1 }], colorOverLifetime: bandsAt([[0, inner ? PAD(p) : p[1], 1]]),
      sizeOverLifetime: soc, rotation: inner ? 40 : 15, render: flat(-2, inner ? 'puff' : 'disc') });
  for (const inner of [false, true])
    out.push(
      floor('floor_in', 'intro', INTRO + 0.03, [[0, 0.1], [0.4, 1.1], [0.65, 0.96], [0.85, 1], [1, 1]], inner),
      floor('floor', 'loop', P + 0.02, still, inner),
      floor('floor_out', 'outro', OUT, inner ? [[0, 1], [0.04, 0.6], [0.1, 0], [1, 0]] : [[0, 1], [0.12, 1], [0.16, 0.6], [0.24, 0], [1, 0]], inner),
    );
  // Heal pulse: once per loop a ring grows from the middle out to the boundary and tucks under it (drawn below the
  // boundary bands), stepping from pale to mid as it goes.
  out.push(em({
    id: 'pulse', phase: 'loop', loop: true, space: 'local', size: 1, lifetime: 1.1, bursts: [{ time: 0.15, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.45, p[2], 1]]),
    sizeOverLifetime: [[0, 0.08], [0.25, 0.5], [0.7, 0.88], [1, 0.98]], ...ringMesh(R - 0.14, R - 0.06, -1),
  }));
  // Boundary ring. Intro: each band snaps out past its radius and settles, ink first; outro: bands shrink off in turn.
  BANDS.forEach(([id, inner, outer, k], n) => {
    const d = 0.07 * n;
    const pop: Curve = [[0, 0], [d, 0.1], [d + 0.35, 1.12], [d + 0.5, 0.95], [d + 0.62, 1], [1, 1]];
    const s = 0.06 + 0.15 * (2 - n);
    const shrink: Curve = [[0, 1], [s, 1], [s + 0.05, 1.03], [s + 0.12, 0.7], [s + 0.13, 0.4], [s + 0.18, 0], [1, 0]];
    const c = bandsAt([[0, p[k], 1]]);
    out.push(
      em({ id: `${id}_in`, phase: 'intro', space: 'local', size: 1, lifetime: INTRO + 0.03, bursts: [{ time: 0, count: 1 }],
        colorOverLifetime: c, sizeOverLifetime: pop, ...ringMesh(inner, outer, 0) }),
      em({ id, phase: 'loop', loop: true, space: 'local', size: 1, lifetime: P + 0.02, bursts: [{ time: 0, count: 1 }],
        colorOverLifetime: c, sizeOverLifetime: still, ...ringMesh(inner, outer, 0) }),
      em({ id: `${id}_out`, phase: 'outro', space: 'local', size: 1, lifetime: OUT, bursts: [{ time: 0, count: 1 }],
        colorOverLifetime: c, sizeOverLifetime: shrink, ...ringMesh(inner, outer, 0) }),
    );
  });
  // Chase light: a pale flash runs round the ring from stud to stud, once per loop.
  for (let i = 0; i < STUDS; i++) {
    const [x, z] = studAt(i);
    out.push(em({
      id: `chase${i}_seed`, phase: 'loop', loop: true, lifetime: CL, size: 0.01, bursts: [{ time: (P * i) / STUDS, count: 1 }],
      velocity: carry([x, 0.02, z], CL), colorOverLifetime: HIDDEN,
      subEmitters: [{ trigger: 'death', emitter: 'chase_o' }, { trigger: 'death', emitter: 'chase' }], render: flat(0),
    }));
  }
  const chaseSize: Curve = [[0, 0.3], [0.18, 1.2], [0.4, 0.9], [0.75, 0.9], [0.8, 0.5], [1, 0]];
  out.push(
    em({ id: 'chase_o', sub: true, maxParticles: 6, bursts: [{ time: 0, count: 1 }], lifetime: 0.4, size: 0.34,
      colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: chaseSize, render: flat(1) }),
    em({ id: 'chase', sub: true, maxParticles: 6, bursts: [{ time: 0, count: 1 }], lifetime: 0.4, size: 0.24,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: chaseSize, render: flat(2) }),
  );
  // Intro flash: a pale star pops in the middle for a few frames.
  out.push(
    em({ id: 'flash_o', phase: 'intro', space: 'local', size: 1.05, lifetime: 0.22, bursts: [{ time: 0, count: 1 }], rotation: 45,
      colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: [[0, 0.2], [0.3, 1.2], [0.6, 0.7], [1, 0]], render: bill(2, 'star') }),
    em({ id: 'flash', phase: 'intro', space: 'local', size: 0.8, lifetime: 0.22, bursts: [{ time: 0, count: 1 }], rotation: 45,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]), sizeOverLifetime: [[0, 0.2], [0.3, 1.2], [0.6, 0.7], [1, 0]], render: bill(3, 'star') }),
  );
  // Motes: at each spot an outlined disc pops up with a squash, rises, shrinks off in steps and leaves a twinkle.
  const moteSeed = (id: string, phase: 'intro' | 'loop', i: number, time: number) => {
    const [x, z] = spot(i);
    return em({
      id, phase, loop: phase === 'loop', lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }],
      velocity: carry([x, 0.12, z], CL), colorOverLifetime: HIDDEN,
      subEmitters: ['mote_o', 'mote', 'twinkle'].map((emitter) => ({ trigger: 'death' as const, emitter })), render: flat(0),
    });
  };
  FIRE.forEach((i, n) => out.push(moteSeed(`mote${i}_seed`, 'loop', i, (P * n) / MOTES)));
  // Intro: the last few loop motes start early, so the loop opens already busy.
  [9, 2, 6].forEach((i, n) => out.push(moteSeed(`mote${i}_in`, 'intro', i, 0.1 + 0.11 * n)));
  const moteSize: Curve = [[0, 0], [0.08, 1.35], [0.16, 0.85], [0.24, 1], [0.78, 1], [0.8, 0.62], [0.92, 0.62], [0.94, 0.3], [1, 0.3]];
  const rise: Pick<Emitter, 'velocity' | 'lifetime' | 'bursts' | 'maxParticles' | 'sub' | 'sizeOverLifetime'> = {
    sub: true, maxParticles: 24, bursts: [{ time: 0, count: 1 }], lifetime: MOTE_LIFE, velocity: [0, MOTE_RISE, 0], sizeOverLifetime: moteSize,
  };
  out.push(
    em({ id: 'mote_o', ...rise, size: 0.25, colorOverLifetime: bandsAt([[0, p[1], 1]]),
      render: bill(2) }),
    em({ id: 'mote', ...rise, size: 0.17, colorOverLifetime: bandsAt([[0, p[3], 1]]), render: bill(3) }),
    // Twinkle: rides up with the mote unseen and pops as a small star where the mote ends.
    em({ id: 'twinkle', sub: true, maxParticles: 24, bursts: [{ time: 0, count: 1 }], lifetime: TW_LIFE, size: 0.3, rotation: 45,
      velocity: [0, MOTE_RISE, 0], colorOverLifetime: bandsAt([[0, p[3], 0], [TW, p[3], 1], [TW + 0.5 * (1 - TW), p[2], 1]]),
      sizeOverLifetime: [[0, 0], [TW - 0.01, 0], [TW, 0.4], [TW + 0.3 * (1 - TW), 1.15], [TW + 0.6 * (1 - TW), 0.7], [1, 0]], render: bill(3, 'star') }),
  );
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, build(p)]));
const EMITTERS = ELEMENTS.nature!;

export default defineEffect({
  id: 'zone/sanctuary',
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
  defaultElement: 'nature',
  elements: Object.fromEntries(
    Object.entries(ELEMENTS).map(([k, es]) => [k, { gradients: Object.fromEntries(es.map((e) => [e.id, e.colorOverLifetime])) }]),
  ),
  emitters: EMITTERS,
  rigView: 'elevated',
});
