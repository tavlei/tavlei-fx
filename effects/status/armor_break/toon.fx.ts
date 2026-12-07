// status/armor_break, toon (physical; basic): a unit whose armour is cracked. Loop: four flat armour plates hang on
// the body (hex and diamond facets in hard bands: dark brown outline, muted bronze face, pale top facet). Twice per
// loop a plate takes a crack: a pale star snaps open on it for a frame and turns into a dark crack splat, the plate
// jolts (squash, overshoot, settle) and a few chips break off it and tumble down with a little grit. Proc (armour
// break is applied): a shatter burst, a pale star flash and a quick bronze ring at the chest, shards flung out and
// falling, and low dust puffs. Basic tier: small, muted bronze over warm slate. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** taxonomy/element.yaml physical ramp, dark to light, muted for the basic tier (the pale flash stays). */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'].map((c, i) => (i > 0 && i < 4 ? mute(c, 0.3) : c));
/** Dust: warm grey, low saturation. */
const DUST = ['#b4a898', '#857a6e'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

/** Loop period (s). */
const LOOP = 1.6;
const SEED = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
/** A held full-alpha cell of `disc`: a flat solid fill for the facet meshes. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const facet = (segments: number, order?: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner: 0, outer: 0.5, segments }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, ...(order ? { order } : {}),
});
const bill = (texture: 'disc' | 'puff' | 'ring_hard' | 'star' | 'flash', order?: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order ? { order } : {}),
});
/** An unseen carrier that flies to `at` and fires `subs` there on death. */
const carrier = (id: string, at: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.01, velocity: carry(at, SEED), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: bill('disc'), ...o,
});

type Plate = { id: string; at: Vec3; size: number; seg: number; spin: number; crack?: number };
/** Plates on the body (source is the waist; chest about +0.25, shoulders +0.45); two of them crack once per loop. */
const PLATES: Plate[] = [
  { id: 'a', at: [-0.3, 0.5, 0.05], size: 0.55, seg: 6, spin: 8, crack: 0.25 },
  { id: 'b', at: [0.3, 0.2, 0.05], size: 0.6, seg: 6, spin: -12, crack: 1.05 },
  { id: 'c', at: [0.3, 0.74, 0.04], size: 0.4, seg: 6, spin: 22 },
  { id: 'd', at: [-0.26, -0.08, 0.04], size: 0.44, seg: 6, spin: -4 },
];
/** A plate jolt at life fraction `t`: squash, overshoot, settle; full size at both ends of the period (seamless). */
const jolt = (t: number): Curve => [[0, 1], [t, 1], [t + 0.03, 0.82], [t + 0.07, 1.12], [t + 0.12, 0.97], [t + 0.17, 1], [1, 1]];

const plateEmitters = (p: Plate): Emitter[] => {
  const t = p.crack !== undefined ? (p.crack - SEED) / LOOP : undefined;
  const curve: Curve = t !== undefined ? jolt(t) : [[0, 1], [1, 1]];
  const rot: [number, number, number] = [90, 0, p.spin];
  const band = (part: string, k: number, g: Gradient, order: number): Emitter => em({
    id: `plate_${p.id}_${part}`, sub: true, lifetime: LOOP, size: p.size * k, bursts: [{ time: 0, count: 1 }],
    rotation3d: rot, textureSheet: SOLID, sizeOverLifetime: curve, colorOverLifetime: g, render: facet(p.seg, order || undefined),
  });
  // The pale top facet is a round billboard (one batch for all plates; a mesh per plate costs a draw call each).
  const top = (g: Gradient): Emitter => em({
    id: `plate_${p.id}_top`, sub: true, lifetime: LOOP, size: p.size * 0.36, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: curve, colorOverLifetime: g, render: bill('disc', 1),
  });
  const flashAt = (base: string): Gradient =>
    t === undefined ? bandsAt([[0, base, 1]]) : bandsAt([[0, base, 1], [t + 0.02, P[3]!, 1], [t + 0.07, base, 1]]);
  const plates = [
    band('ol', 1, bandsAt([[0, P[0]!, 1]]), 0),
    band('face', 0.8, flashAt(P[2]!), 0),
    top(flashAt(P[3]!)),
  ];
  const subs = plates.map((e) => e.id);
  const out: Emitter[] = [carrier(`plate_${p.id}_seed`, p.at, subs, { phase: 'loop', loop: true, maxParticles: 2, bursts: [{ time: 0, count: 1 }] })];
  if (p.crack !== undefined) {
    const crack = em({
      id: `crack_${p.id}`, sub: true, lifetime: LOOP - p.crack - 0.1, size: p.size * 0.72, bursts: [{ time: 0, count: 1 }], rotation: p.spin * 3,
      colorOverLifetime: bandsAt([[0, P[4]!, 1], [0.06, P[0]!, 1]]),
      // Closes with a stepped scale-out (flat dark band throughout, no colour fade).
      sizeOverLifetime: [[0, 0.3], [0.04, 1.2], [0.1, 1], [0.72, 1], [0.725, 0.7], [0.84, 0.7], [0.845, 0.4], [0.94, 0.4], [0.945, 0], [1, 0]],
      render: bill('star', 2),
    });
    const chips = em({
      id: `chips_${p.id}`, sub: true, lifetime: [0.55, 0.7], size: [0.12, 0.17], maxParticles: 6, bursts: [{ time: 0, count: 4 }],
      speed: [0.6, 1.1], shape: { type: 'sphere', radius: 0.08 }, velocity: [p.at[0] * 2, 0.9, 0.4], gravity: 6,
      rotation3d: [[60, 120], [0, 360], [0, 360]], textureSheet: SOLID,
      colorOverLifetime: bandsAt([[0, P[3]!, 1], [0.15, P[2]!, 1]]),
      sizeOverLifetime: [[0, 0.5], [0.1, 1.2], [0.25, 1], [0.85, 0.65], [0.86, 0], [1, 0]], render: facet(3, 1),
    });
    const grit = em({
      id: `grit_${p.id}`, sub: true, lifetime: [0.45, 0.55], size: [0.12, 0.16], maxParticles: 4, bursts: [{ time: 0, count: 2 }],
      speed: [0.2, 0.4], shape: { type: 'sphere', radius: 0.06 }, velocity: [0, -0.4, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, DUST[0], 0.85], [0.45, DUST[1], 0.6], [0.75, DUST[1], 0.3]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.3]], render: bill('puff'),
    });
    out.push(carrier(`crack_${p.id}_seed`, p.at, [crack.id, chips.id, grit.id], {
      phase: 'loop', loop: true, maxParticles: 2, bursts: [{ time: p.crack - SEED, count: 1 }],
    }), crack, chips, grit);
  }
  out.push(...plates);
  return out;
};

// ---- Proc: the shatter at the chest.
/** Dust off the break: three big lobed puffs rolling out low, each two nested bands (dark warm outline under a pale
 * body) sharing one fixed velocity and rotation so they stay nested; they swell, then shrink away in steps. */
const DUST_DIRS: Vec3[] = [[-1.0, -0.35, 0], [1.05, -0.25, 0], [0.1, -0.7, 0]];
const DUST_SIZE: Curve = [[0, 0.3], [0.12, 1.15], [0.25, 1], [0.6, 1.2], [0.62, 0.8], [0.8, 0.8], [0.82, 0.45], [0.95, 0.45], [0.96, 0], [1, 0]];
const DUST_PUFFS: Emitter[] = DUST_DIRS.flatMap((v, k) => ([['ol', 1.18, '#5e5248', 1], ['body', 1, DUST[0], 1]] as const).map(([part, scale, color, a]) => em({
  id: `dust_${k}_${part}`, sub: true, lifetime: 0.62, size: 0.48 * scale, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
  velocity: v, rotation: 70 * k, colorOverLifetime: bandsAt([[0, color, a]]), sizeOverLifetime: DUST_SIZE, render: bill('puff', part === 'body' ? 1 : undefined),
})));
const CHEST: Vec3 = [0, 0.25, 0.08];
const shatter: Emitter[] = [
  carrier('shatter_seed', CHEST, [...DUST_PUFFS.map((e) => e.id), 'shatter_ring', 'shards_ol', 'shards', 'shatter_flash'], {
    phase: 'proc', bursts: [{ time: 0, count: 1 }], maxParticles: 1,
  }),
  em({
    id: 'shatter_ring', sub: true, lifetime: 0.28, size: 2.0, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, P[3]!, 1], [0.3, P[2]!, 0.85], [0.65, P[1]!, 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.35, 1.05], [1, 1.15]], render: bill('ring_hard', 1),
  }),
];
/** Shards: the same random stream drawn twice (outline under face) would not stay nested, so the outline is its own
 * set of darker shards flung with them; both are triangle facets that fall and tumble out. */
const shard = (id: string, size: [number, number], g: Gradient, order: number): Emitter => em({
  id, sub: true, lifetime: [0.42, 0.5], size, maxParticles: 12, bursts: [{ time: 0, count: order === 1 ? 6 : 5 }],
  speed: [1.4, 1.8], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 1.0, 0], gravity: 5,
  rotation3d: [[50, 130], [0, 360], [0, 360]], textureSheet: SOLID,
  sizeOverLifetime: [[0, 0.4], [0.08, 1.25], [0.2, 1], [0.88, 0.6], [0.89, 0], [1, 0]], colorOverLifetime: g, render: facet(3, order),
});
shatter.push(
  shard('shards_ol', [0.2, 0.26], bandsAt([[0, P[2]!, 1], [0.4, P[1]!, 1]]), 1),
  shard('shards', [0.15, 0.2], bandsAt([[0, P[4]!, 1], [0.12, P[3]!, 1], [0.45, P[2]!, 1]]), 1),
  em({
    id: 'shatter_flash', sub: true, lifetime: 0.14, size: 1.1, bursts: [{ time: 0, count: 1 }], rotation: 12,
    colorOverLifetime: bandsAt([[0, P[4]!, 1], [0.5, P[3]!, 1]]),
    sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 0.7]], render: bill('star', 3),
  }),
);

/** Loop: a slow trickle of small chips falling off the plates between the cracks. */
const trickle = em({
  id: 'trickle', phase: 'loop', loop: true, lifetime: [0.45, 0.55], size: [0.1, 0.12], maxParticles: 4, rate: 2.5,
  speed: [0.1, 0.3], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 0.2, 0], gravity: 5,
  rotation3d: [[60, 120], [0, 360], [0, 360]], textureSheet: SOLID,
  colorOverLifetime: bandsAt([[0, P[3]!, 1], [0.3, P[2]!, 1]]),
  sizeOverLifetime: [[0, 0], [0.12, 1.1], [0.25, 1], [0.85, 0.65], [0.86, 0], [1, 0]], render: facet(3, 1),
});

// Order 0: dust, then plate outlines and faces; 1: plate top facets, chips, shards, ring; 2: cracks; 3: the flash on top.
const emitters: Emitter[] = [
  ...shatter.slice(0, 1),
  ...DUST_PUFFS,
  ...shatter.slice(1, 2),
  ...PLATES.flatMap(plateEmitters),
  trickle,
  ...shatter.slice(2),
];

export default defineEffect({
  id: 'status/armor_break',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: LOOP,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP },
    { name: 'proc', start: 0, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: {} } },
  emitters,
});
