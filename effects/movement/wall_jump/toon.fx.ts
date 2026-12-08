// movement/wall_jump, toon (earth, neutral; basic): the foot kicks off a wall. The wall is a vertical plane through the
// anchor, facing the character (+x) and turned a little toward the camera, so marks on it read as upright ovals.
// Impact: a cream oval kick mark pops on the wall with overshoot (the brightest value of the effect), with a dark
// outline band. Release: a thin oval shock ring spreads over the wall, a flat crescent of air shoots off the wall the
// way the body goes (up and out), and six lobed dust puffs (dark band under a mid band) spray out of the mark and slow
// down. Flavour: earth cracks the mark (a dark star crack) and throws three rock chips that fall; neutral rings the mark
// (a dark inner ring) and throws four small sparks. Dissipation: the mark steps down band by band and shrinks to a dot,
// the puffs shrink away last, staggered. Basic tier: small, low saturation, gone in ~0.55 s. Numbers are art, tuned by
// eye on the factory renders; none is a target.
//
// The puffs and chips fly on fixed spokes, so each one's bands share one velocity and stay concentric; a puff is fired
// by an invisible carrier (`carry`) a little off the mark, so it bursts out fast and then drifts slowly.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'earth' | 'neutral';
type V3 = [number, number, number];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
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

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'local', colorOverLifetime: HIDDEN, ...o,
});
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
type M =
  | { procedural: 'crescent'; radius: number; width: number; arc: number; segments: number }
  | { procedural: 'ring'; inner: number; outer: number; segments: number }
  | { procedural: 'quad' };
const mesh = (m: M, order: number, texture: 'disc' | 'star' = 'disc') => ({
  mode: 'mesh' as const, mesh: m, texture, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
const sprite = (texture: 'disc' | 'puff' | 'star', order?: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }),
});

/** The wall plane: a ring (XZ) stood up on its edge and turned so its face shows 0.6 wide; a quad (XY) turned to match. */
const WALL_RING: [number, number, number] = [0, -37, 90];
const WALL_QUAD: [number, number, number] = [0, 53, 0];
const DUR = 0.6;
const CL = 0.04; // carrier life (two steps)

/** Kick mark pop: overshoot, settle, hold, then shrink to a dot. */
/** Shock ring: pops out past the mark, then keeps spreading and thins. */
const RING_POP: [number, number][] = [[0, 0.55], [0.2, 1.1], [0.35, 1.2], [1, 1.55]];
const MARK_POP: [number, number][] = [[0, 0.5], [0.12, 1.3], [0.25, 0.92], [0.38, 1.02], [0.7, 0.85], [1, 0.15]];

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const m2 = mute(p[2], 0.3);
  const m3 = mute(p[3], 0.2);
  // Six puffs: direction in the picture (x out of the wall, y up), speed scale, life, size.
  const SPOKES: [number, number, number, number, number][] = [
    [0.5, 0.9, 1, 0.37, 0.3],
    [1, 0.4, 1.1, 0.36, 0.28],
    [1, -0.2, 0.9, 0.38, 0.32],
    [0.6, -0.8, 1, 0.38, 0.28],
    [0.1, -1, 0.85, 0.32, 0.24],
    [0.05, 1, 0.95, 0.34, 0.24],
  ];
  const puffs = SPOKES.flatMap(([dx, dy, k, life, s], i) => {
    const n = Math.hypot(dx, dy);
    const d: V3 = [dx / n, dy / n, 0.35];
    const start: V3 = [d[0] * 0.34, d[1] * 0.34, 0.1];
    const v: V3 = [d[0] * 0.9 * k, d[1] * 0.9 * k - 0.2, d[2] * 0.4];
    const subs = [`puff${i}_back`, `puff${i}`];
    const pop: [number, number][] = [[0, 0.4], [0.15, 1.2], [0.3, 1], [0.6, 0.85], [0.8, 0.55], [1, 0]];
    return [
      em({
        id: `puff${i}_seed`, phase: 'release', lifetime: CL, size: 0.01, bursts: [{ time: (i % 3) * 0.01, count: 1 }],
        velocity: carry(start, CL), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
      }),
      em({
        id: subs[0]!, sub: true, lifetime: life, size: s + 0.08, rotation: i * 50, velocity: v,
        colorOverLifetime: bandsAt([[0, p[1], 1]]),
        sizeOverLifetime: pop, render: sprite('puff', 3),
      }),
      em({
        id: subs[1]!, sub: true, lifetime: life, size: s, rotation: i * 50, velocity: v,
        colorOverLifetime: bandsAt([[0, m3, 1], [0.2, m2, 1]]),
        sizeOverLifetime: pop, render: sprite('puff', 4),
      }),
    ];
  });
  // Earth: three rock chips thrown out of the mark, falling (dark band under a mid band).
  const CHIPS: [V3, number, number][] = [
    [[1.8, 2.2, 0.4], 0.09, 0.46],
    [[2.4, 0.9, 0.5], 0.08, 0.42],
    [[1.5, 0.1, 0.6], 0.07, 0.38],
  ];
  const chips = CHIPS.flatMap(([v, s, life], i) => [
    em({
      id: `chip${i}_back`, phase: 'impact', lifetime: life, size: s + 0.045, velocity: v, gravity: 7, rotation: i * 40,
      bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: only(el, 'earth', bandsAt([[0, p[0], 1]])),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.3, 1], [0.75, 0.9], [1, 0.3]], render: sprite('disc', 7),
    }),
    em({
      id: `chip${i}`, phase: 'impact', lifetime: life, size: s, velocity: v, gravity: 7, rotation: i * 40,
      bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: only(el, 'earth', bandsAt([[0, m3, 1], [0.3, m2, 1]])),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.3, 1], [0.75, 0.9], [1, 0.3]], render: sprite('disc', 8),
    }),
  ]);
  return [
    // The shock ring: a thin oval spreading over the wall, dark band under a mid band.
    em({
      id: 'ring_back', phase: 'impact', lifetime: 0.28, size: 1, textureSheet: FLAT, rotation3d: WALL_RING,
      bursts: [{ time: 0.02, count: 1 }], colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: RING_POP, render: mesh({ procedural: 'ring', inner: 0.37, outer: 0.48, segments: 48 }, 1),
    }),
    em({
      id: 'ring', phase: 'impact', lifetime: 0.28, size: 1, textureSheet: FLAT, rotation3d: WALL_RING,
      bursts: [{ time: 0.02, count: 1 }], colorOverLifetime: bandsAt([[0, m3, 1], [0.35, m2, 1]]),
      sizeOverLifetime: RING_POP, render: mesh({ procedural: 'ring', inner: 0.395, outer: 0.455, segments: 48 }, 2),
    }),
    // The push: a flat crescent of air shoots off the wall, up and out, the way the body goes.
    em({
      id: 'crescent_back', phase: 'release', lifetime: 0.26, size: 1, textureSheet: FLAT, rotation3d: [90, 30, 0],
      velocity: [1.5, 0.9, 0], colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.45, 1], [0.8, 0.95], [1, 0.6]],
      render: mesh({ procedural: 'crescent', radius: 0.52, width: 0.18, arc: 120, segments: 32 }, 1),
    }),
    em({
      id: 'crescent', phase: 'release', lifetime: 0.26, size: 1, textureSheet: FLAT, rotation3d: [90, 30, 0],
      velocity: [1.5, 0.9, 0], colorOverLifetime: bandsAt([[0, m3, 1], [0.35, m2, 1]]),
      sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [0.45, 1], [0.8, 0.95], [1, 0.6]],
      render: mesh({ procedural: 'crescent', radius: 0.5, width: 0.12, arc: 108, segments: 32 }, 2),
    }),
    ...puffs,
    // The kick mark on the wall: dark outline band, then the cream fill (the brightest beat), stepping down.
    em({
      id: 'mark_back', phase: 'impact', lifetime: 0.36, size: 1, textureSheet: FLAT, rotation3d: WALL_RING,
      colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: MARK_POP,
      render: mesh({ procedural: 'ring', inner: 0, outer: 0.36, segments: 40 }, 5),
    }),
    em({
      id: 'mark', phase: 'impact', lifetime: 0.36, size: 1, textureSheet: FLAT, rotation3d: WALL_RING,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.08, p[4], 1], [0.5, m3, 1], [0.75, m2, 1]]), sizeOverLifetime: MARK_POP,
      render: mesh({ procedural: 'ring', inner: 0, outer: 0.29, segments: 40 }, 6),
    }),
    // Earth: the mark cracks (a dark star on the fill).
    em({
      id: 'crack', phase: 'impact', lifetime: 0.28, size: 0.36, rotation3d: WALL_QUAD, bursts: [{ time: 0.045, count: 1 }],
      colorOverLifetime: only(el, 'earth', bandsAt([[0, p[1], 1], [0.5, p[0], 1]])),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [0.7, 0.9], [1, 0.2]],
      render: mesh({ procedural: 'quad' }, 7, 'star'),
    }),
    // Neutral: the mark rings (a dark inner ring on the fill).
    em({
      id: 'inner', phase: 'impact', lifetime: 0.3, size: 1, textureSheet: FLAT, rotation3d: WALL_RING, bursts: [{ time: 0.045, count: 1 }],
      colorOverLifetime: only(el, 'neutral', bandsAt([[0, p[1], 1], [0.5, p[0], 1]])),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [0.7, 0.9], [1, 0.2]],
      render: mesh({ procedural: 'ring', inner: 0.12, outer: 0.17, segments: 40 }, 7),
    }),
    ...chips,
    // Neutral: four small sparks flicked out of the mark.
    em({
      id: 'sparks', phase: 'impact', lifetime: [0.3, 0.36], size: [0.24, 0.28], maxParticles: 5,
      bursts: [{ time: 0.02, count: 4 }], shape: { type: 'cone', angle: 60, radius: 0.05 },
      speed: [1.6, 2.2], velocity: [2.2, 0.4, 0.3], gravity: 3, rotation: [0, 90],
      colorOverLifetime: only(el, 'neutral', bandsAt([[0, m3, 1], [0.3, p[2], 1], [0.65, p[1], 1]])),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.4, 1], [1, 0.2]], render: sprite('star', 8),
    }),
  ];
};

const ELS: El[] = ['earth', 'neutral'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'movement/wall_jump',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 6,
  phases: [
    { name: 'impact', start: 0, end: 0.06 },
    { name: 'release', start: 0.06, end: 0.18 },
    { name: 'dissipation', start: 0.18, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('earth'),
});
