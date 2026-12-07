// status/stoneskin, toon (earth; basic): a stone-skin buff. Loop (from t = 0, no intro): six hex plates sit on the body
// in hard bands (dark brown outline, muted ochre face, pale top facet set toward the upper left, the brightest value); a
// pale glint sweeps down the plates plate by plate three times per loop, small outlined chips flick off and hop down,
// and grit dust trickles off the plate edges. Apply (proc at t = 0, over the full plates): a quick glint sweep down all
// plates. Outro (the skin breaks): the glint sweep carries on over the held plates, then the plates crumble away in
// steps at the very end under a rock-crack burst (a pale crack star, rock chunks and outlined dust puffs). Loop plates are held identical short copies, so the loop has no seam.
// Small and low saturation (basic tier). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** taxonomy/element.yaml earth ramp, dark to light; the middle bands muted for the basic tier. */
const E = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'].map((c, i) => (i > 0 && i < 4 ? mute(c, 0.35) : c));
/** Dust: a warm mid tan body over a dark brown outline (reads on dark and light backgrounds). */
const DUST = ['#4a3420', '#a08460'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

// Round 2: no intro phase. The plates are on the body from frame 1 (the apply flare is a proc one-shot on top of them),
// and the outro plates hold in place past the last sampled frame, then crumble, so f12 -> f1 has no seam.
const LOOP = 2.2;
const LOOP_END = LOOP;
const OUTRO = 0.6;
const END = LOOP_END + OUTRO;
const SEED = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
/** A held full-alpha cell of `disc`: a flat solid fill for the facet meshes. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const facet = (segments: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner: 0, outer: 0.5, segments }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
const bill = (texture: 'disc' | 'puff' | 'star', order: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order,
});
/** An unseen carrier that flies to `at` and fires `subs` there on death. */
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.01, velocity: carry(at, SEED), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bill('puff', 0), ...o,
});

/** Two plate kinds, one per side of the body; every plate of a kind shares its band emitters (one mesh batch per band:
 * on the web a mesh emitter is its own draw call), so the plates differ by kind, place and timing. */
type Kind = 'l' | 'r';
const KINDS: Record<Kind, { size: number; rot: [number, number, number]; fall: Vec3 }> = {
  l: { size: 0.46, rot: [80, 18, 10], fall: [-0.55, 0.5, 0.3] },
  r: { size: 0.42, rot: [98, -22, -16], fall: [0.55, 0.5, 0.3] },
};
type Plate = { kind: Kind; at: Vec3; delay: number };
/** Plates on the body (source is the waist; chest about +0.3, shoulders +0.55, knees -0.45). */
const PLATES: Plate[] = [
  { kind: 'l', at: [-0.2, 0.56, 0.06], delay: 0.0 },
  { kind: 'r', at: [0.22, 0.46, 0.06], delay: 0.06 },
  { kind: 'l', at: [-0.04, 0.12, 0.08], delay: 0.12 },
  { kind: 'r', at: [0.32, -0.06, 0.05], delay: 0.17 },
  { kind: 'l', at: [-0.3, -0.24, 0.05], delay: 0.21 },
  { kind: 'r', at: [0.06, -0.5, 0.04], delay: 0.25 },
];
/** Top facet offset toward the upper left of its plate (share of the plate size). */
const TOP_OFF: Vec3 = [-0.14, 0.14, 0.01];

type Mode = 'hold' | 'out';
const MODES: Mode[] = ['hold', 'out'];
/** Outro: the plates hold in place under the crack burst, then crumble away in steps over the last few frames. */
const DROP: Curve = [[0, 1], [0.9, 1], [0.94, 0.7], [0.97, 0.4], [1, 0]];
const LIFE: Record<Mode, number> = { hold: 0.1, out: OUTRO - SEED };

/** The band emitters of one plate kind in one mode: outline, face, and the pale top facet (fired by its own carrier). */
const bandIds = (k: Kind, m: Mode) => ({ body: [`plate_${k}_ol_${m}`, `plate_${k}_face_${m}`], top: `plate_${k}_top_${m}` });
const kindBands = (k: Kind, m: Mode): Emitter[] => {
  const K = KINDS[k];
  const curve: Curve | undefined = m === 'out' ? DROP : undefined;
  // The outro copies sag a hair, then crumble; all bands of a plate share the path.
  const fall = m === 'out' ? { gravity: 0.3 } : {};
  const band = (part: string, s: number, g: Gradient, order: number): Emitter => em({
    id: `plate_${k}_${part}_${m}`, sub: true, lifetime: LIFE[m], size: K.size * s, maxParticles: m === 'hold' ? 9 : 3,
    bursts: [{ time: 0, count: 1 }], rotation3d: K.rot, textureSheet: SOLID, sizeOverLifetime: curve, colorOverLifetime: g,
    render: facet(6, order), ...fall,
  });
  return [
    band('ol', 1, bandsAt([[0, E[0]!, 1]]), 0),
    band('face', 0.8, bandsAt([[0, E[2]!, 1]]), 1),
    band('top', 0.4, bandsAt([[0, E[3]!, 1]]), 2),
  ];
};
const plateSeeds = (p: Plate, i: number): Emitter[] => MODES.flatMap((m) => {
  const timing: Partial<Emitter> = m === 'hold'
    ? { phase: 'loop', loop: true, rate: 20, bursts: [{ time: 0, count: 1 }], maxParticles: 3 }
    : { phase: 'outro', bursts: [{ time: 0, count: 1 }], maxParticles: 1 };
  const s = KINDS[p.kind].size;
  const topAt: Vec3 = [p.at[0] + TOP_OFF[0] * s, p.at[1] + TOP_OFF[1] * s, p.at[2] + TOP_OFF[2]];
  const ids = bandIds(p.kind, m);
  return [
    carrier(`plate${i}_seed_${m}`, p.at, ids.body, timing),
    carrier(`plate${i}_tseed_${m}`, topAt, [ids.top], timing),
  ];
});
const plateEmitters = (): Emitter[] => [
  ...PLATES.flatMap(plateSeeds),
  ...MODES.flatMap((m) => (['l', 'r'] as Kind[]).flatMap((k) => kindBands(k, m))),
];

// ---- The rock-crack burst (apply in the intro, break in the outro): one set of sub emitters, two carriers.
const CHEST: Vec3 = [0, 0.3, 0.12];
/** Dust puffs rolling out low: each two nested bands (dark outline under a tan body) on one fixed path. */
const DUST_DIRS: Vec3[] = [[-1.0, -0.3, 0], [1.0, -0.2, 0], [-0.3, -0.75, 0.2], [0.45, -0.7, 0.2]];
const DUST_SIZE: Curve = [[0, 0.3], [0.12, 1.15], [0.25, 1], [0.6, 1.15], [0.75, 0.8], [0.9, 0.45], [1, 0]];
const burstDust: Emitter[] = DUST_DIRS.flatMap((v, k) => ([['ol', 1.2, DUST[0]], ['body', 1, DUST[1]]] as const).map(([part, scale, color]) => em({
  id: `burst_dust_${k}_${part}`, sub: true, lifetime: 0.6, size: 0.36 * scale, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
  velocity: v, rotation: 70 * k, colorOverLifetime: bandsAt([[0, color, 1]]), sizeOverLifetime: DUST_SIZE,
  render: bill('puff', part === 'body' ? 1 : 0),
})));
/** Rock chunks: triangle facets flung out, falling; a darker larger set under a lighter one. */
const chunk = (id: string, size: [number, number], g: Gradient, order: number, count: number): Emitter => em({
  id, sub: true, lifetime: [0.45, 0.55], size, maxParticles: 16, bursts: [{ time: 0, count }],
  speed: [1.3, 1.8], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 1.1, 0], gravity: 6,
  rotation3d: [[50, 130], [0, 360], [0, 360]], textureSheet: SOLID,
  sizeOverLifetime: [[0, 0.4], [0.08, 1.25], [0.2, 1], [0.7, 0.8], [0.85, 0.45], [1, 0]], colorOverLifetime: g, render: facet(3, order),
});
const burstParts: Emitter[] = [
  chunk('burst_chunks_ol', [0.2, 0.26], bandsAt([[0, E[0]!, 1]]), 2, 6),
  chunk('burst_chunks', [0.14, 0.18], bandsAt([[0, E[4]!, 1], [0.12, E[3]!, 1], [0.45, E[2]!, 1]]), 2, 6),
  // The crack star: a dark star a size up under a pale one; pops, then shrinks away over several frames.
  em({
    id: 'burst_crack_back', sub: true, lifetime: 0.24, size: 0.95, maxParticles: 2, bursts: [{ time: 0, count: 1 }], rotation: 12,
    colorOverLifetime: bandsAt([[0, E[0]!, 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [0.6, 0.8], [1, 0]], render: bill('star', 3),
  }),
  em({
    id: 'burst_crack', sub: true, lifetime: 0.24, size: 0.72, maxParticles: 2, bursts: [{ time: 0, count: 1 }], rotation: 12,
    colorOverLifetime: bandsAt([[0, E[4]!, 1], [0.5, E[3]!, 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [0.6, 0.8], [1, 0]], render: bill('star', 4),
  }),
];
/** The break (outro): crack star, chunks and dust as the plates crumble (no ring). */
const BREAK_SUBS = [...burstDust, ...burstParts].map((e) => e.id);

// ---- Loop: grit dust trickling off the plate edges (outline puff born under each body puff, same path).
const grit: Emitter[] = [
  em({
    id: 'grit_ol', sub: true, lifetime: 0.7, size: 0.15, maxParticles: 10, bursts: [{ time: 0, count: 1 }],
    velocity: [0, -0.55, 0], gravity: 0.6, colorOverLifetime: bandsAt([[0, DUST[0], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.35, 1], [0.7, 0.75], [1, 0]], render: bill('puff', 0),
  }),
  em({
    id: 'grit', phase: 'loop', loop: true, lifetime: 0.7, size: 0.11, maxParticles: 10, rate: 7.5, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.42 }, velocity: [0, -0.55, 0], gravity: 0.6, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, DUST[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.35, 1], [0.7, 0.75], [1, 0]],
    subEmitters: [{ trigger: 'birth', emitter: 'grit_ol' }], render: bill('puff', 1),
  }),
];

/** Glints: a pale star flicks on a plate top twice per loop period, popping and shrinking over several frames. */
const glint = em({
  id: 'glint', sub: true, lifetime: 0.3, size: 0.32, maxParticles: 12, bursts: [{ time: 0, count: 1 }], rotation: 20,
  colorOverLifetime: bandsAt([[0, E[4]!, 1]]), sizeOverLifetime: [[0, 0.2], [0.25, 1.2], [0.5, 0.8], [1, 0]], render: bill('star', 4),
});
/** Sheen sweep: a glint runs down the plates top to bottom, plate after plate, three sweeps per loop (round 2: the
 * mid-loop frames were frozen). Step and start times are art, tuned by eye. */
const SWEEP_STEP = 0.11;
const SWEEPS = [0.3, 1.0, 1.7];
const glintSeeds: Emitter[] = PLATES.flatMap((p, i) => {
  const s = KINDS[p.kind].size;
  const bursts = SWEEPS.map((t) => ({ time: t + i * SWEEP_STEP, count: 1 }));
  return [
    carrier(`glint_seed_${i}`, [p.at[0] + TOP_OFF[0] * s, p.at[1] + TOP_OFF[1] * s, 0.14], ['glint'], { phase: 'loop', loop: true, maxParticles: 3, bursts }),
    carrier(`bump_seed_${i}`, p.at, [`bump_${p.kind}_ol`, `bump_${p.kind}_face`], { phase: 'loop', loop: true, maxParticles: 3, bursts }),
  ];
});
/** Bump (round 3: the hold had no weight): as the glint passes, the plate swells a step and settles back over a few
 * frames, so the sweep reads as a ripple of stone. A copy of the plate's outline and face that pops over the held one. */
const BUMP: Curve = [[0, 1], [0.25, 1.14], [0.5, 1.04], [0.75, 0.98], [1, 0.95]];
const bumps: Emitter[] = (['l', 'r'] as Kind[]).flatMap((k) => ([['ol', 1, E[0]!, 0], ['face', 0.8, E[2]!, 1]] as const).map(([part, sc, color, order]) => em({
  id: `bump_${k}_${part}`, sub: true, lifetime: 0.3, size: KINDS[k].size * sc, maxParticles: 9, bursts: [{ time: 0, count: 1 }],
  rotation3d: KINDS[k].rot, textureSheet: SOLID, sizeOverLifetime: BUMP, colorOverLifetime: bandsAt([[0, color, 1]]), render: facet(6, order),
})));

/** Chips: small outlined hex chips flick off the plate edges, hop and fall; outline chip born under each face chip. */
const CHIP_SIZE: Curve = [[0, 0.3], [0.15, 1.15], [0.3, 1], [0.8, 1], [0.9, 0.5], [1, 0]];
const chipPath = { velocity: [0, 1.1, 0.3] as Vec3, gravity: 5, rotation3d: KINDS.l.rot, textureSheet: SOLID, sizeOverLifetime: CHIP_SIZE };
const chips: Emitter[] = [
  em({
    id: 'chip_ol', sub: true, lifetime: 0.5, size: 0.17, maxParticles: 8, bursts: [{ time: 0, count: 1 }], ...chipPath,
    colorOverLifetime: bandsAt([[0, E[0]!, 1]]), render: facet(6, 2),
  }),
  em({
    id: 'chip', phase: 'loop', loop: true, lifetime: 0.5, size: 0.12, maxParticles: 8, rate: 4, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.55 }, ...chipPath, colorOverLifetime: bandsAt([[0, E[3]!, 1], [0.5, E[2]!, 1]]),
    subEmitters: [{ trigger: 'birth', emitter: 'chip_ol' }], render: facet(6, 2),
  }),
];

// Round 3: the apply burst (star in ring, chunks, dust) popped full size on f1 at the seam. Apply is now a quick glint
// sweep down all plates at once (the loop's own motion, faster), and the outro carries the sweep on to the end.
const applyGlints: Emitter[] = PLATES.map((p, i) => {
  const s = KINDS[p.kind].size;
  return carrier(`glint_aseed_${i}`, [p.at[0] + TOP_OFF[0] * s, p.at[1] + TOP_OFF[1] * s, 0.14], ['glint'], {
    phase: 'proc', maxParticles: 1, bursts: [{ time: i * 0.04, count: 1 }],
  });
});
const outroGlints: Emitter[] = PLATES.map((p, i) => {
  const s = KINDS[p.kind].size;
  return carrier(`glint_oseed_${i}`, [p.at[0] + TOP_OFF[0] * s, p.at[1] + TOP_OFF[1] * s, 0.14], ['glint'], {
    phase: 'outro', maxParticles: 1, bursts: [{ time: 0.05 + i * SWEEP_STEP * 0.6, count: 1 }],
  });
});
/** Outro time of the break: past the last sampled frame (END * 23 / 24), as the plates crumble. */
const BREAK_AT = OUTRO - 0.1;

const emitters: Emitter[] = [
  ...applyGlints,
  ...outroGlints,
  // The break fires as the plates crumble, after the last sampled frame, so it never lands on the f12 -> f1 seam.
  carrier('break_seed', CHEST, BREAK_SUBS, { phase: 'outro', bursts: [{ time: BREAK_AT, count: 1 }], maxParticles: 1 }),
  ...grit,
  ...burstDust,
  ...plateEmitters(),
  ...burstParts,
  ...glintSeeds,
  ...bumps,
  glint,
  ...chips,
];

export default defineEffect({
  id: 'status/stoneskin',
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
  defaultElement: 'earth',
  elements: { earth: { gradients: {} } },
  emitters,
});
