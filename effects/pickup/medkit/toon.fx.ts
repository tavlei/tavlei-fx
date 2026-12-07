// pickup/medkit, toon (neutral; idle): a medkit pickup. Loop (idle): a white box with a grey outline band carries a
// green cross (dark green outline band under a green fill), and the whole kit bobs up in two slow hops per loop. A slow
// green pulse breathes behind it (a flat green disc that swells and steps down in value) and a green ring with a dark
// edge breathes out on the ground under it; a small white twinkle pops on the box corner now and then. Proc (picked
// up): a white pop over a green backing puff, a big green cross rises out of it with a scale pop and shrinks away
// as it climbs, small green and white stars spray up and fall, and a flat green ring snaps out on the ground. Green is
// the medkit's own accent (outside the neutral ramp, like the ammo box's olive); the ramp gives the box and the
// sparks. Idle tier: small and calm. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Each square part (box, cross cells) is an outline and a fill fired at an invisible carrier's death on the part's
// centre (`carry`); the fills hop with one velocity and gravity, so the kit moves as one piece.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of neutral, dark to light. */
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];
/** The medkit's green accent, dark to light. */
const GREEN = ['#155c2c', '#2fae52', '#7fe39a', '#d4fadc'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 2.4;
const PROC_END = 1.1;
/** One solid square: a fixed cell of the `disc` sheet. */
const SQUARE = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const CL = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'local', ...o,
});
const R = (texture: 'disc' | 'star' | 'puff' | 'ring_hard', order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

/** Idle bob: every part leaves together and lands one hop later (vy = g T / 2), so a part dies where the next one is
 * born and the loop has no seam. */
const HOP_N = 2;
const HOP_T = LOOP_END / HOP_N;
const HOP_H = 0.14;
const HOP_G = (8 * HOP_H) / (HOP_T * HOP_T);
const HOP_V = (HOP_G * HOP_T) / 2;
const hop = (t: number) => HOP_V * t - (HOP_G * t * t) / 2;

const CY = 0.5; // box centre height
const BOX = 0.62;
const BOX_OL = 0.07;
const CELL = 0.15; // cross cell
const CELL_OL = 0.07;
/** The cross: five cells round the box centre. */
const CROSS: [number, number][] = [[0, 0], [-CELL, 0], [CELL, 0], [0, -CELL], [0, CELL]];

type Part = 'box' | 'cell';
const PART: Record<Part, { size: number; outline: number; order: number; count: number }> = {
  box: { size: BOX, outline: BOX_OL, order: 0, count: 1 },
  cell: { size: CELL, outline: CELL_OL, order: 2, count: 5 },
};
const PARTS: [Part, number, number][] = [['box', 0, CY], ...CROSS.map(([x, y]) => ['cell', x, CY + y] as [Part, number, number])];

const build = (p: Palette): Emitter[] => {
  const colors: Record<string, Gradient> = {
    box_o: bandsAt([[0, p[1], 1]]),
    box: bandsAt([[0, p[4], 1]]),
    cell_o: bandsAt([[0, GREEN[0], 1]]),
    cell: bandsAt([[0, GREEN[1], 1]]),
  };
  /** Hopping bands of one part kind: outline behind, fill in front. */
  const partSubs = (kind: Part): Emitter[] => {
    const k = PART[kind];
    return ([[`${kind}_o`, k.size + k.outline, k.order], [kind, k.size, k.order + 1]] as const).map(([id, size, order]) => em({
      id, sub: true, space: 'world', maxParticles: k.count + 2, bursts: [{ time: 0, count: 1 }], lifetime: HOP_T,
      size, velocity: [0, HOP_V, 0], gravity: HOP_G, colorOverLifetime: colors[id]!, textureSheet: SQUARE, render: R('disc', order),
    }));
  };
  /** A loop carrier per part: flies to the part's centre and fires its bands there, once a hop. */
  const carrier = ([kind, x, y]: [Part, number, number], i: number): Emitter => em({
    id: `part${i}_seed`, phase: 'loop', loop: true, space: 'world', maxParticles: 2, lifetime: CL, size: 0.01,
    bursts: Array.from({ length: HOP_N }, (_, j) => ({ time: j * HOP_T, count: 1 })), velocity: carry([x, y, 0], CL),
    subEmitters: [`${kind}_o`, kind].map((emitter) => ({ trigger: 'death' as const, emitter })),
    colorOverLifetime: HIDDEN, render: R('disc', 0),
  });
  /** Proc: the rising cross; each cell carrier fires its outline and fill, which climb together. */
  const RISE_S = 1.7; // cross scale against the kit's cross
  const riseCarrier = ([x, y]: [number, number], i: number): Emitter => em({
    id: `rise${i}_seed`, phase: 'proc', space: 'world', maxParticles: 2, lifetime: CL, size: 0.01,
    bursts: [{ time: 0.03, count: 1 }], velocity: carry([x * RISE_S, CY + 0.3 + y * RISE_S, 0], CL),
    subEmitters: ['rise_o', 'rise'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    colorOverLifetime: HIDDEN, render: R('disc', 0),
  });
  const RISE_POP: [number, number][] = [[0, 0.2], [0.1, 1.25], [0.2, 0.92], [0.3, 1.02], [0.38, 1], [0.7, 0.9], [1, 0]];
  return [
    // Slow green pulse behind the kit, twice a loop.
    em({
      id: 'pulse_seed', phase: 'loop', loop: true, space: 'world', lifetime: CL, size: 0.01,
      bursts: [{ time: 0, count: 1 }, { time: HOP_T, count: 1 }], velocity: carry([0, CY + HOP_H * 0.6, 0], CL),
      subEmitters: [{ trigger: 'death', emitter: 'pulse' }], colorOverLifetime: HIDDEN, render: R('disc', 0),
    }),
    em({
      id: 'pulse', sub: true, space: 'world', maxParticles: 3, lifetime: HOP_T, size: 1.25, bursts: [{ time: 0, count: 1 }],
      colorOverLifetime: bandsAt([[0, GREEN[2], 0.35], [0.4, GREEN[1], 0.25], [0.75, GREEN[1], 0.12]]),
      sizeOverLifetime: [[0, 0.6], [0.35, 1], [0.8, 1.05], [1, 0.6]], render: R('disc', -1),
    }),
    // Ground ring: a dark edge band under a green band, breathing out under the kit.
    ...([['ring_o', 0.82, 1, bandsAt([[0, GREEN[0], 1], [0.7, GREEN[0], 0.6]]), -3], ['ring', 0.87, 0.95, bandsAt([[0, GREEN[2], 1], [0.4, GREEN[1], 1], [0.7, GREEN[1], 0.6]]), -2]] as const)
      .map(([id, inner, outer, c, order]) => em({
        id, phase: 'loop', loop: true, maxParticles: 3, lifetime: HOP_T, size: 1.4, bursts: [{ time: 0.3, count: 1 }, { time: 0.3 + HOP_T, count: 1 }],
        colorOverLifetime: c, sizeOverLifetime: [[0, 0.4], [0.5, 0.85], [0.85, 1], [1, 0.5]],
        textureSheet: SQUARE, rotation3d: [14, 0, 0],
        render: { mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 48 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
      })),
    ...PARTS.map(carrier),
    ...partSubs('box'),
    ...partSubs('cell'),
    // Twinkle on the box corner, once a loop: grey backing star under a white face.
    em({
      id: 'tw_seed', phase: 'loop', loop: true, space: 'world', lifetime: CL, size: 0.01, bursts: [{ time: 0.7, count: 1 }],
      velocity: carry([0.24, CY + 0.24 + hop((0.7 + CL) % HOP_T), 0], CL), colorOverLifetime: HIDDEN,
      subEmitters: [{ trigger: 'death', emitter: 'tw_back' }, { trigger: 'death', emitter: 'tw' }], render: R('disc', 0),
    }),
    ...([['tw_back', 0.36, p[2]], ['tw', 0.26, p[4]]] as const).map(([id, size, c]) => em({
      id, sub: true, space: 'world', lifetime: 0.36, size, rotation: 45, bursts: [{ time: 0, count: 1 }],
      colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: [[0, 0], [0.25, 1.15], [0.45, 0.8], [1, 0]], render: R('star', 4),
    })),
    // Proc: a white pop over a green backing puff.
    em({
      id: 'pop_seed', phase: 'proc', space: 'world', lifetime: CL, size: 0.01, bursts: [{ time: 0, count: 1 }],
      velocity: carry([0, CY, 0], CL), colorOverLifetime: HIDDEN,
      subEmitters: [{ trigger: 'death', emitter: 'pop_back' }, { trigger: 'death', emitter: 'pop' }], render: R('disc', 0),
    }),
    ...([['pop_back', 1.3, bandsAt([[0, GREEN[1], 1], [0.5, GREEN[0], 0.9]])], ['pop', 1.0, bandsAt([[0, '#ffffff', 1], [0.4, GREEN[3], 1]])]] as const).map(
      ([id, size, c]) => em({
        id, sub: true, space: 'world', lifetime: 0.18, size, bursts: [{ time: 0, count: 1 }], colorOverLifetime: c, rotation: 20,
        sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [0.7, 0.8], [1, 0.1]], render: R('puff', 5),
      })),
    // Proc: the big green cross rises and shrinks away as it climbs.
    ...CROSS.map(riseCarrier),
    ...([['rise_o', (CELL + CELL_OL * 0.8) * RISE_S, bandsAt([[0, GREEN[0], 1]]), 6], ['rise', CELL * RISE_S, bandsAt([[0, GREEN[3], 1], [0.12, GREEN[2], 1], [0.35, GREEN[1], 1]]), 7]] as const).map(
      ([id, size, c, order]) => em({
        id, sub: true, space: 'world', maxParticles: 6, lifetime: 0.8, size, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.75, 0],
        colorOverLifetime: c, sizeOverLifetime: RISE_POP, textureSheet: SQUARE, render: R('disc', order),
      })),
    // Proc: green and white stars spray up and fall.
    em({
      id: 'sparks', phase: 'proc', maxParticles: 12, lifetime: [0.45, 0.6], size: [0.12, 0.16], speed: [1.8, 2.6],
      bursts: [{ time: 0.02, count: 10 }], shape: { type: 'cone', angle: 55, radius: 0.1 }, velocity: [0, 1.8, 0], gravity: 5, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, GREEN[2], 1], [0.65, GREEN[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.7, 0.85], [1, 0]], render: R('star', 8),
    }),
    // Proc: a flat green ring snaps out on the ground.
    em({
      id: 'snap', phase: 'proc', lifetime: 0.4, size: 2.0, bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: bandsAt([[0, GREEN[3], 1], [0.3, GREEN[2], 1], [0.6, GREEN[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.35, 0.9], [0.8, 1.05], [1, 0.4]], textureSheet: SQUARE, rotation3d: [14, 0, 0],
      render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0.84, outer: 1, segments: 48 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order: -2 },
    }),
  ];
};
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'pickup/medkit',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: PROC_END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(NEUTRAL),
});
