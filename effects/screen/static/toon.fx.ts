// screen/static, toon (lightning, tech; basic): electric static flickering over the view, a cue for a jammed or
// shocked state. A muted frame of the element's hue sits round the edges, its inner edge a dark outline band, and it
// flickers in hard alpha steps. Scan bars snap in from the left and right edges (a dark outline band under a muted
// body under a thin light core line), pop wide and thin away over a few frames on fixed slots, so the view keeps
// crackling while the centre stays mostly clear; pixel specks of static (light and dark) blink all over. Lightning:
// short jagged arcs reach in from the edges with a crackle star at each tip. Tech: glitch blocks pop near the edges
// and jump sideways a step. Intro: a CRT switch-on (a dot pops, grows to a line in steps, the frame snaps in with a
// burst of bars); stop(): a CRT switch-off (the frame opens out, a line shrinks in steps to a dot that winks out).
// Basic tier: small, low saturation (the ramps are muted toward grey). In a game the same layers sit on a
// camera-facing plane. Seamless loop: every loop layer fires on fixed slots inside one period, the frame lives one
// period, the specks are a steady stream of very short lives. Placement rides unseen carriers (spec/src/bands.ts
// `carry`). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, PhaseName } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'lightning' | 'tech';
/** Basic tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml ramps, dark to light, muted for the basic tier. */
const RAMPS: Record<El, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'].map((c) => mute(c, 0.4)) as unknown as Palette,
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'].map((c) => mute(c, 0.4)) as unknown as Palette,
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#000000', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const INTRO = 0.2;
const P = 1.2;
const LOOP_END = INTRO + P;
const END = LOOP_END + 0.3;

/** The view at the effect plane is about 2.19 m from the centre to an edge and 3.1 m to a corner. */
const EDGE = 2.19;
const OUT = 2.7;
const CARRY = 0.05;
const CREEP = 0.001;
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const STAND: [[number, number], [number, number], [number, number]] = [[90, 90], [0, 0], [0, 0]];
const ring = (inner: number, outer: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 96 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
const boltTex = (shape: 'a' | 'b', layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_${shape}_${layer}.png` });

type Burst = { time: number; count: number };
const at = (times: number[]): Burst[] => times.map((time) => ({ time: +time.toFixed(4), count: 1 }));

const base = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
const sub = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter =>
  base({ sub: true, maxParticles: 4, ...o });
const carrier = (id: string, phase: PhaseName, times: number[], to: [number, number], subs: string[]): Emitter => base({
  id, phase, loop: phase === 'loop', lifetime: CARRY, size: 0.01, maxParticles: 4, bursts: at(times),
  velocity: carry([to[0], to[1], 0], CARRY), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/**
 * One flat horizontal band from its head (x, y) reaching `len` back along -dir (dir = +1: tail to the left), fired by a
 * carrier at the head. Returns [carrier, band].
 */
const hband = (
  id: string, phase: PhaseName, times: number[], head: [number, number], dir: 1 | -1, len: number, w: number,
  color: Gradient, order: number, life: number, curve: Curve,
): Emitter[] => [
  carrier(`${id}_c`, phase, times, head, [id]),
  sub({
    id, lifetime: life, size: w, velocity: [dir * CREEP, 0, 0], colorOverLifetime: color, sizeOverLifetime: curve,
    render: { mode: 'stretched', stretch: Math.max(len - w, 0.01) / CREEP, texture: SOLID, blend: 'alpha', intensity: 1, order },
  }),
];

/** Scan bar: snaps in wide and bright, settles, thins away over a few frames. */
const BAR_POP: Curve = [[0, 0.5], [0.12, 1.6], [0.3, 1], [0.7, 0.9], [1, 0.25]];
const BAR_LIFE = 0.18;
/** Bar slots: y, side the bar reaches in from (-1 left, +1 right), reach past the edge, time in the period. */
const BARS: [y: number, side: 1 | -1, reach: number, t: number, w: number][] = [
  [1.55, 1, 1.4, 0.0, 0.1], [-0.9, -1, 1.1, 0.075, 0.08], [0.62, -1, 1.6, 0.15, 0.12], [-1.62, 1, 1.2, 0.225, 0.09],
  [1.1, 1, 0.9, 0.3, 0.07], [-0.32, 1, 1.45, 0.375, 0.1], [1.86, -1, 1.0, 0.45, 0.08], [0.16, -1, 1.3, 0.525, 0.11],
  [-1.25, -1, 1.5, 0.04, 0.09], [0.95, 1, 1.2, 0.11, 0.1], [-0.6, 1, 1.0, 0.19, 0.07], [1.3, -1, 1.35, 0.26, 0.11],
  [-1.9, -1, 1.1, 0.34, 0.08], [0.35, 1, 1.25, 0.41, 0.09], [-0.05, -1, 0.95, 0.49, 0.07], [1.68, 1, 1.5, 0.56, 0.1],
];
/** A bar as three bands; the outline leads the body at the inner end, the core line starts further out. */
const bar = (L: Palette, id: string, phase: PhaseName, times: number[], y: number, side: 1 | -1, reach: number, w: number): Emitter[] => {
  const inner = side * (EDGE - reach); // inner end x
  const dir = (-side) as 1 | -1; // velocity points inward: the tail reaches out past the edge
  const len = (lead: number) => OUT - (EDGE - reach) + lead;
  const fade = (c: string, k = 1): Gradient => bandsAt([[0, c, k], [0.7, c, 0.7 * k], [0.85, c, 0.4 * k]]);
  return [
    ...hband(`${id}_ol`, phase, times, [inner - side * 0.04, y], dir, len(0.04), w + 0.06, fade(L[0]), 1, BAR_LIFE, BAR_POP),
    ...hband(`${id}_body`, phase, times, [inner, y], dir, len(0), w, bandsAt([[0, L[3], 1], [0.2, L[2], 1], [0.7, L[2], 0.7], [0.85, L[2], 0.4]]), 2, BAR_LIFE, BAR_POP),
    ...hband(`${id}_core`, phase, times, [inner + side * 0.18, y], dir, len(-0.18), Math.max(0.025, w * 0.3), fade(L[4]), 3, BAR_LIFE, BAR_POP),
  ];
};

/** Lightning arcs: angle (deg) of the edge they reach in from, tip distance from the centre, bolt shape, time. */
const ARCS: [deg: number, tip: number, shape: 'a' | 'b', t: number][] = [
  [28, 1.6, 'a', 0.04], [158, 1.55, 'b', 0.19], [248, 1.65, 'a', 0.34], [112, 1.6, 'b', 0.49],
  [332, 1.55, 'b', 0.64], [202, 1.7, 'a', 0.79], [72, 1.6, 'a', 0.94], [292, 1.6, 'b', 1.06],
];
const ARC_LIFE = 0.16;
const ARC_W = 1.0;
const DRIFT = 0.05;

/** Tech glitch blocks: centre x, y, length, height, time; each jumps sideways a step halfway through. */
const BLOCKS: [x: number, y: number, len: number, h: number, t: number][] = [
  [-1.65, 1.3, 0.8, 0.22, 0.1], [1.5, -1.2, 0.7, 0.18, 0.3], [1.55, 1.62, 0.9, 0.16, 0.55],
  [-1.5, -1.5, 0.6, 0.24, 0.75], [-1.8, -0.2, 0.5, 0.2, 0.95], [1.8, 0.42, 0.6, 0.18, 1.1],
];
const BLOCK_LIFE = 0.09;
const JUMP = 0.07;

/** Inner radius of the frame: past the edges at mid-side, so only the corners darken (basic tier: clear view). */
const FR_IN = 2.5;
const FRAME_FLICKER = (c: string, k: number): Gradient =>
  bandsAt([[0, c, 0.6 * k], [0.18, c, k], [0.5, c, 0.55 * k], [0.64, c, k]]);
/** The frame flickers twice a period: two lives of half a period each. */
const HALF = P / 2;

const build = (el: El): Emitter[] => {
  const L = RAMPS[el];
  const loopT = (t: number) => [t, t + P / 2];
  return [
    // ---- The frame round the edges: muted body, a dark outline band on its inner edge.
    base({
      id: 'frame', phase: 'loop', loop: true, anchor: 'source', space: 'local', lifetime: HALF + 0.01, size: 1, rotation3d: STAND,
      maxParticles: 3, bursts: at([0, HALF]),
      textureSheet: FLAT, colorOverLifetime: FRAME_FLICKER(L[1], 0.7), render: ring(FR_IN, 3.6, -1),
    }),
    base({
      id: 'frame_ol', phase: 'loop', loop: true, anchor: 'source', space: 'local', lifetime: HALF + 0.01, size: 1, rotation3d: STAND,
      maxParticles: 3, bursts: at([0, HALF]),
      textureSheet: FLAT, colorOverLifetime: bandsAt([[0, L[0], 1]]), render: ring(FR_IN - 0.08, FR_IN, -1),
    }),
    // Intro: the frame snaps in from past the edges with an overshoot.
    ...([['frame_in', FR_IN, 3.6, L[1], 0.7], ['frame_in_ol', FR_IN - 0.08, FR_IN, L[0], 1]] as const).map(([id, a, b, c, k]) => base({
      id, phase: 'intro', anchor: 'source', space: 'local', lifetime: INTRO, size: 1, rotation3d: STAND, textureSheet: FLAT,
      bursts: [{ time: 0, count: 1 }], colorOverLifetime: bandsAt([[0, c, 0.3 * k], [0.34, c, 0.65 * k], [0.67, c, k]]),
      sizeOverLifetime: [[0, 1.3], [0.5, 0.94], [1, 1]], render: ring(a, b, -1),
    })),
    // Outro: the frame opens out past the edges and thins in steps.
    ...([['frame_out', FR_IN, 3.6, L[1], 0.7], ['frame_out_ol', FR_IN - 0.08, FR_IN, L[0], 1]] as const).map(([id, a, b, c, k]) => base({
      id, phase: 'outro', anchor: 'source', space: 'local', lifetime: 0.3, size: 1, rotation3d: STAND, textureSheet: FLAT,
      colorOverLifetime: bandsAt([[0, c, k], [0.3, c, 0.65 * k], [0.55, c, 0.35 * k], [0.8, c, 0.12 * k]]),
      sizeOverLifetime: [[0, 1], [1, 1.45]], render: ring(a, b, -1),
    })),
    // ---- Static specks: tiny flat squares, light and dark, blinking all over the view (3-5 steps each).
    ...([['specks', L[3], 190], ['specks_dark', L[0], 130]] as const).map(([id, c, rate]) => base({
      id, phase: 'loop', loop: true, lifetime: [0.05, 0.09], size: [0.05, 0.11], rate, maxParticles: 40,
      bursts: [{ time: 0, count: 10 }], shape: { type: 'circle', radius: 2.6 }, textureSheet: FLAT,
      colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    })),
    // ---- Scan bars on fixed slots, twice a period.
    ...BARS.flatMap(([y, side, reach, t, w], k) => bar(L, `bar${k}`, 'loop', loopT(t), y, side, reach, w)),
    // Intro burst: five bars at once right after the switch-on.
    ...BARS.slice(0, 5).flatMap(([y, side, reach, , w], k) => bar(L, `burst${k}`, 'intro', [0.1 + (k % 2) * 0.02], y, side, reach + 0.2, w)),
    // ---- Lightning: jagged arcs reach in from the edges (head at the tip, tail out past the edge), crackle star at the tip.
    ...ARCS.flatMap(([deg, tip, shape, t], k) => {
      const r = (deg * Math.PI) / 180;
      const d: [number, number] = [Math.cos(r), Math.sin(r)];
      const ids = ['out', 'body', 'core'].map((b) => `arc${k}_${b}`);
      return [
        carrier(`arc${k}_c`, 'loop', [t], [d[0] * tip, d[1] * tip], [...ids, `arc${k}_under`, `arc${k}_star`]),
        ...(['out', 'body', 'core'] as const).map((layer, i) => sub({
          id: ids[i]!, lifetime: ARC_LIFE, size: ARC_W, velocity: [-d[0] * DRIFT, -d[1] * DRIFT, 0],
          colorOverLifetime: only(el, 'lightning', bandsAt(layer === 'out' ? [[0, '#0c0a1e', 1], [0.75, '#0c0a1e', 0.8]]
            : layer === 'body' ? [[0, L[2], 1], [0.4, L[1], 1], [0.65, L[1], 0.5]] : [[0, L[4], 1], [0.4, L[3], 1], [0.65, L[3], 0.5]])),
          sizeOverLifetime: [[0, 0.7], [0.2, 1.15], [0.5, 1], [1, 0.8]],
          render: { mode: 'stretched', stretch: (OUT + 0.6 - tip - ARC_W) / DRIFT, texture: boltTex(shape, layer), blend: 'alpha', intensity: 1, order: 4 },
        })),
        sub({
          id: `arc${k}_under`, lifetime: ARC_LIFE, size: ARC_W * 1.14, velocity: [-d[0] * DRIFT, -d[1] * DRIFT, 0],
          colorOverLifetime: only(el, 'lightning', bandsAt([[0, '#0c0a1e', 1], [0.75, '#0c0a1e', 0.8]])),
          sizeOverLifetime: [[0, 0.7], [0.2, 1.15], [0.5, 1], [1, 0.8]],
          render: { mode: 'stretched', stretch: (OUT + 0.6 - tip - ARC_W) / DRIFT, texture: boltTex(shape, 'out'), blend: 'alpha', intensity: 1, order: 3 },
        }),
        sub({
          id: `arc${k}_star`, lifetime: 0.1, size: 0.26, rotation: 15 * k,
          colorOverLifetime: only(el, 'lightning', bandsAt([[0, L[4], 1], [0.5, L[3], 1]])),
          sizeOverLifetime: [[0, 0.3], [0.3, 1.2], [0.6, 1], [1, 0.2]],
          render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
        }),
      ];
    }),
    // ---- Tech: glitch blocks near the edges, each jumps sideways one step halfway through.
    ...BLOCKS.flatMap(([x, y, len, h, t], k) => [0, 1].flatMap((j) => {
      const cx = x + (j ? (x < 0 ? 0.16 : -0.16) : 0);
      const times = [t + j * BLOCK_LIFE];
      const curve: Curve = j ? [[0, 1], [0.6, 1], [1, 0.3]] : [[0, 0.4], [0.3, 1.25], [0.6, 1], [1, 1]];
      const g = (c: string) => only(el, 'tech', j ? bandsAt([[0, c, 1], [0.55, c, 0.6], [0.8, c, 0.3]]) : bandsAt([[0, c, 1]]));
      return [
        ...hband(`blk${k}_${j}_ol`, 'loop', times, [cx + len / 2 + 0.03, y], 1, len + 0.06, h + 0.06, g(L[0]), 1, BLOCK_LIFE + 0.01, curve),
        ...hband(`blk${k}_${j}`, 'loop', times, [cx + len / 2, y], 1, len, h, g(L[2]), 2, BLOCK_LIFE + 0.01, curve),
        ...hband(`blk${k}_${j}_ln`, 'loop', times, [cx + len / 2 - 0.08, y + h * 0.15], 1, len - 0.16, h * 0.25, g(L[4]), 3, BLOCK_LIFE + 0.01, curve),
      ];
    })),
    // ---- CRT switch-on (intro) and switch-off (outro): a centre line in steps, a dot.
    ...crt(L),
  ];
};

/** Centre line steps: half length, time. Intro grows dot -> line; outro shrinks line -> dot. */
const ON: [number, number][] = [[0.9, 0.0], [2.0, 0.05]];
const OFF: [number, number][] = [[2.4, 0.0], [1.4, 0.05], [0.6, 0.1]];
const STEP_LIFE = 0.055;
const crt = (L: Palette): Emitter[] => {
  const line = (tag: string, phase: PhaseName, steps: [number, number][], last: number) => steps.flatMap(([half, t], i) => {
    const life = i === steps.length - 1 ? last : STEP_LIFE;
    const curve: Curve = i === steps.length - 1 ? [[0, 1], [0.4, 1], [1, 0.2]] : [[0, 1], [1, 1]];
    const fade = (c: string): Gradient => (i === steps.length - 1 ? bandsAt([[0, c, 1], [0.5, c, 0.7], [0.75, c, 0.35]]) : bandsAt([[0, c, 1]]));
    return [
      ...hband(`${tag}${i}_ol`, phase, [t], [half + 0.04, 0], 1, 2 * half + 0.08, 0.13, fade(L[0]), 5, life, curve),
      ...hband(`${tag}${i}`, phase, [t], [half, 0], 1, 2 * half, 0.08, fade(L[3]), 6, life, curve),
      ...hband(`${tag}${i}_core`, phase, [t], [half - 0.1, 0], 1, Math.max(2 * half - 0.2, 0.04), 0.03, fade(L[4]), 7, life, curve),
    ];
  });
  const dot = (id: string, phase: PhaseName, t: number, life: number, curve: Curve): Emitter[] =>
    ([['_ol', L[0], 0.3], ['', L[3], 0.22], ['_core', L[4], 0.12]] as const).map(([s, c, size], i) => base({
      id: `${id}${s}`, phase, anchor: 'source', space: 'local', lifetime: life, size, bursts: [{ time: t, count: 1 }],
      colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: curve,
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 5 + i },
    }));
  return [
    ...dot('on_dot', 'intro', 0, 0.04, [[0, 0.3], [0.5, 1.3], [1, 1]]),
    ...line('on', 'intro', ON, 0.09),
    ...line('off', 'outro', OFF, STEP_LIFE),
    ...dot('off_dot', 'outro', 0.15, 0.14, [[0, 1.3], [0.25, 1], [0.6, 0.6], [1, 0]]),
  ];
};

const ELS: El[] = ['lightning', 'tech'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'screen/static',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('lightning'),
});
