// summon/clone, toon (water, neutral; damage tier). Anticipation: a hard ground ring snaps open and charge rings pull in
// while a chunky caster silhouette (a body lobe and a head lobe, each in three flat bands: dark outline, mid body, a
// light crescent rim) pops up in the centre and brightens in hard steps, shimmer motes (water droplets, neutral stars)
// popping around it. Impact: the silhouette flashes white, a six-ray flash bursts and two copies dash out left and right
// as speed smears; each copy lands with a scale pop, a white outline flash (its outline band and a ring snapping out)
// and a ground ring (water adds foam puffs and droplets, neutral adds sparks). Residue: the original sinks one value
// band lower and exits first; the copies hold and shimmer. Exits: each figure steps a band down, its head sinks onto
// its body while both shrink in steps, and a small ring puffs out; left copy first, right one a beat later.
// Light-background read: alpha-blended flat bands with a dark element outline. Numbers are art, tuned by eye.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; ol: string; flavor: 'water' | 'neutral' };
/** taxonomy/element.yaml ramps, dark to light; `ol` is the outline band. */
const LOOKS: Record<string, Look> = {
  water: { p: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'], ol: '#08224a', flavor: 'water' },
  neutral: { p: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'], ol: '#26262b', flavor: 'neutral' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden = (c: string): Gradient => bandsAt([[0, c, 0]]);

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}
const sub = (o: Parameters<typeof em>[0]): Emitter => em({ sub: true, ...o });
const subs = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));

const SPLIT = 0.42; // the copies split off (impact start)
const SEED = 0.05; // hidden carrier that places the original's lobes
const DASH = 0.07; // the copies' dash
const X = 1.1; // copies land this far left and right
const BODY_Y = 0.55;
const HEAD_Y = 1.2;
const BODY = 0.82; // lobe sizes (m)
const HEAD = 0.52;
const OL = 0.18; // outline band width (added to the size)
/** Seconds after the seed dies at which the original splits. */
const SPLIT_AFTER = SPLIT - 0.04;

/** Smears leave the original this long after the split flash peaks. */
const BEAT = 0.04;
/** Exit: each figure's lobes are replaced by exit lobes that step one value band down, the head sinks onto the body
 * and both shrink in steps over EXIT seconds, then a small ring puffs out where they met. */
const EXIT = 0.34;
const EXIT_CURVE: Curve = [[0, 1], [0.1, 1.08], [0.35, 0.8], [0.65, 0.55], [1, 0.22]];
const POOF = 0.12;
/** A curve written in seconds `[s, v]`, re-timed to a life of `life` seconds (holds the last value to the end). */
const secs = (c: [number, number][], life: number): Curve => {
  const r = c.filter(([t]) => t < life).map(([t, v]): [number, number] => [t / life, v]);
  return [...r, [1, r[r.length - 1]![1]]];
};
/** Original (seconds after its seed fires): pops in, bumps at the split, holds, exits at ORIG_X. */
const ORIG_X = 0.75;
const ORIG_HOLD: [number, number][] = [[0, 0.45], [0.06, 1.2], [0.12, 0.94], [0.18, 1], [0.35, 1], [0.38, 1.12], [0.44, 0.96], [0.5, 1]];
/** Copies (seconds after landing): pop with overshoot, hold with a slow swell, exit at COPY_X. */
const COPY_X = 0.43;
const COPY_HOLD: [number, number][] = [[0, 0.35], [0.03, 1.25], [0.065, 0.9], [0.1, 1.03], [0.135, 1], [0.3, 1.04]];

type Part = 'body' | 'head';
const LOBE: Record<Part, { y: number; size: number }> = { body: { y: BODY_Y, size: BODY }, head: { y: HEAD_Y, size: HEAD } };

const build = ({ p, ol, flavor }: Look): Emitter[] => {
  const water = flavor === 'water';
  const only = (f: Look['flavor'], g: Gradient) => (flavor === f ? g : hidden(p[3]));

  /** Three bands of one lobe: outline disc (order 0), body disc (order 1), crescent rim light (order 2). */
  type G = { ol: Gradient; body: Gradient; rim: Gradient };
  const lobe = (id: string, part: Part, life: number, curve: Curve, g: G, burst = 0, velocity: Vec3 = [0, 0, 0]): Emitter[] => {
    const s = LOBE[part].size;
    const base = { lifetime: life, sizeOverLifetime: curve, bursts: [{ time: burst, count: 1 }], velocity };
    return [
      sub({ id: `${id}_ol`, size: s + OL, ...base, colorOverLifetime: g.ol, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } }),
      sub({ id: `${id}_fill`, size: s, ...base, colorOverLifetime: g.body, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } }),
      sub({ id: `${id}_rim`, size: s * 0.8, ...base, rotation: -28, colorOverLifetime: g.rim, render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 2 } }),
    ];
  };

  /** Hold lobes until `x`, then exit lobes (head sinks onto the body) and a puff ring at the body. */
  const figure = (id: string, part: Part, x: number, hold: [number, number][], g: G, gx: G, start = 0): Emitter[] => [
    ...lobe(id, part, x + 0.02 - start, secs(hold, x + 0.02 - start), g, start),
    ...lobe(`${id}_x`, part, EXIT, EXIT_CURVE, gx, x, [0, (BODY_Y - LOBE[part].y) / EXIT, 0]),
  ];
  const poof = (id: string, at: number): Emitter[] => [
    sub({
      id: `${id}_ol`, lifetime: POOF, size: 1.02, bursts: [{ time: at, count: 1 }], velocity: [0, 0, 0],
      colorOverLifetime: bandsAt([[0, ol, 1]]), sizeOverLifetime: [[0, 0.35], [0.4, 0.85], [1, 1]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
    }),
    sub({
      id, lifetime: POOF, size: 0.94, bursts: [{ time: at, count: 1 }], velocity: [0, 0, 0],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), sizeOverLifetime: [[0, 0.35], [0.4, 0.85], [1, 1]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
    }),
  ];
  // Original: brightens in steps, white at the split, then one band lower than the copies.
  const fs = SPLIT_AFTER / (ORIG_X + 0.02); // life fraction of the split
  const orig = {
    ol: bandsAt([[0, ol, 1]]),
    body: bandsAt([[0, p[1], 1], [0.16, p[2], 1], [fs - 0.03, p[4], 1], [fs + 0.07, p[1], 1]]),
    rim: bandsAt([[0, p[2], 1], [0.16, p[3], 1], [fs - 0.03, p[4], 1], [fs + 0.07, p[2], 1]]),
  };
  const origX = { ol: bandsAt([[0, ol, 1]]), body: bandsAt([[0, p[1], 1]]), rim: bandsAt([[0, p[2], 1], [0.35, p[1], 1]]) };
  // Copies: white outline flash and a white body for a few frames, then mid body with a light rim (brightest parts).
  const copy = {
    ol: bandsAt([[0, ol, 1]]),
    body: bandsAt([[0, p[4], 1], [0.04, p[3], 1], [0.08, p[2], 1]]),
    rim: bandsAt([[0, p[4], 1], [0.1, p[3], 1]]),
  };
  const copyX = { ol: bandsAt([[0, ol, 1]]), body: bandsAt([[0, p[2], 1], [0.35, p[1], 1]]), rim: bandsAt([[0, p[3], 1], [0.35, p[2], 1]]) };

  const sides: [string, number, number][] = [['l', -1, 0], ['r', 1, 0.05]]; // side, direction, exit delay

  const out: Emitter[] = [
    // ---- Anticipation: ground ring snaps open, charge rings pull in.
    em({
      id: 'circle_back', phase: 'anticipation', lifetime: SPLIT + 0.02, size: 2.15, space: 'local',
      colorOverLifetime: bandsAt([[0, ol, 1]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.15], [0.2, 1], [0.9, 0.95], [1, 1.2]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'circle', phase: 'anticipation', lifetime: SPLIT + 0.02, size: 2, space: 'local',
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.15], [0.2, 1], [0.9, 0.95], [1, 1.2]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'pulse', phase: 'anticipation', lifetime: 0.17, size: 2.4, space: 'local',
      bursts: [{ time: 0.06, count: 1 }, { time: 0.22, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
      sizeOverLifetime: [[0, 1], [1, 0.25]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // The original's seeds: one per lobe; they also time the flash and the dash.
    ...(['body', 'head'] as Part[]).map((part) =>
      em({
        id: `seed_${part}`, phase: 'anticipation', lifetime: SEED, size: 0.01, velocity: carry([0, LOBE[part].y, 0], SEED),
        colorOverLifetime: hidden(p[2]),
        subEmitters: subs(
          `orig_${part}_ol`, `orig_${part}_fill`, `orig_${part}_rim`, `orig_${part}_x_ol`, `orig_${part}_x_fill`, `orig_${part}_x_rim`,
          `dash_l_${part}`, `dash_r_${part}`,
          ...(part === 'body' ? ['flash', 'flash_back', 'shimmer_drop', 'shimmer_star', 'orig_poof_ol', 'orig_poof'] : []),
        ),
        render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
      }),
    ),
    ...figure('orig_body', 'body', ORIG_X, ORIG_HOLD, orig, origX),
    ...figure('orig_head', 'head', ORIG_X, ORIG_HOLD, orig, origX, 0.02),
    ...poof('orig_poof', ORIG_X + EXIT - 0.02),
    // Shimmer around the original while it charges (water droplets / neutral stars), popping in steps.
    sub({
      id: 'shimmer_drop', lifetime: [0.22, 0.28], size: [0.13, 0.17], maxParticles: 12, speed: [0.2, 0.4],
      bursts: [{ time: 0.02, count: 4 }, { time: 0.13, count: 4 }, { time: 0.24, count: 3 }],
      shape: { type: 'sphere', radius: 0.75 }, velocity: [0, 1.3, 0],
      colorOverLifetime: only('water', bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.4, 1], [0.8, 0.9], [1, 0]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
    }),
    sub({
      id: 'shimmer_star', lifetime: [0.22, 0.28], size: [0.22, 0.28], maxParticles: 12, speed: [0.1, 0.3],
      bursts: [{ time: 0.02, count: 4 }, { time: 0.13, count: 4 }, { time: 0.24, count: 3 }],
      shape: { type: 'sphere', radius: 0.75 }, velocity: [0, 0.9, 0], rotation: [-20, 20],
      colorOverLifetime: only('neutral', bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.4, 1], [0.8, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    }),
    // ---- Impact: the split flash on the original.
    sub({
      id: 'flash_back', lifetime: 0.11, size: 1.75, rotation: 12, bursts: [{ time: SPLIT_AFTER - 0.02, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'flash', lifetime: 0.1, size: 1.35, rotation: 12, bursts: [{ time: SPLIT_AFTER - 0.02, count: 1 }],
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'burst_ring_ol', phase: 'impact', lifetime: 0.26, size: 2.95, space: 'local',
      colorOverLifetime: bandsAt([[0, ol, 1]]),
      sizeOverLifetime: [[0, 0.55], [0.3, 0.88], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'burst_ring', phase: 'impact', lifetime: 0.25, size: 2.8, space: 'local',
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
      sizeOverLifetime: [[0, 0.55], [0.3, 0.88], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
  ];

  for (const [side, dir, delay] of sides) {
    // Dash: a visible speed smear per lobe leaves the original; a hidden carrier per lobe lands the copy's bands.
    for (const part of ['body', 'head'] as Part[]) {
      const at = SPLIT_AFTER + BEAT + (part === 'head' ? 0.02 : 0);
      out.push(
        sub({
          id: `dash_${side}_${part}`, lifetime: DASH, size: LOBE[part].size * 0.8, bursts: [{ time: at, count: 1 }],
          velocity: carry([dir * X, 0, 0], DASH),
          colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
          render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
        }),
        em({
          id: `land_${side}_${part}`, phase: 'impact', lifetime: DASH, size: 0.01, bursts: [{ time: at - SPLIT_AFTER, count: 1 }],
          velocity: carry([dir * X, LOBE[part].y, 0], DASH),
          colorOverLifetime: hidden(p[2]),
          subEmitters: subs(`copy_${side}_${part}_ol`, `copy_${side}_${part}_fill`, `copy_${side}_${part}_rim`,
            `copy_${side}_${part}_x_ol`, `copy_${side}_${part}_x_fill`, `copy_${side}_${part}_x_rim`,
            ...(part === 'body' ? [`pop_${side}_ol`, `pop_${side}`, `glint_${side}_drop`, `glint_${side}_star`, `poof_${side}_ol`, `poof_${side}`] : [])),
          render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
        }),
        // The head lands 0.02 s after the body: it exits at the same moment.
        ...figure(`copy_${side}_${part}`, part, COPY_X + delay - (part === 'head' ? 0.02 : 0), COPY_HOLD, copy, copyX),
      );
    }
    out.push(...poof(`poof_${side}`, COPY_X + delay + EXIT - 0.02));
    // Outline flash: a ring snaps out of the landed copy.
    out.push(
      sub({
        id: `pop_${side}_ol`, lifetime: 0.15, size: 1.62, velocity: [0, 0, 0],
        colorOverLifetime: bandsAt([[0, ol, 1]]),
        sizeOverLifetime: [[0, 0.6], [0.35, 1.05], [1, 1.15]],
        render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
      }),
      sub({
        id: `pop_${side}`, lifetime: 0.14, size: 1.5, velocity: [0, 0, 0],
        colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.45, p[2], 1]]),
        sizeOverLifetime: [[0, 0.6], [0.35, 1.05], [1, 1.15]],
        render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
      }),
      // Hold shimmer: one beat of glints on the copy (water droplets / neutral stars).
      sub({
        id: `glint_${side}_drop`, lifetime: [0.24, 0.3], size: [0.12, 0.16], maxParticles: 16, speed: [0.2, 0.4],
        bursts: [{ time: 0.3, count: 4 }, { time: 0.4 + delay, count: 3 }],
        shape: { type: 'sphere', radius: 0.55 }, velocity: [0, 1.1, 0],
        colorOverLifetime: only('water', bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
        sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.4, 1], [0.8, 0.9], [1, 0]],
        render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
      }),
      sub({
        id: `glint_${side}_star`, lifetime: [0.24, 0.3], size: [0.2, 0.26], maxParticles: 16, speed: [0.1, 0.3],
        bursts: [{ time: 0.3, count: 4 }, { time: 0.4 + delay, count: 3 }],
        shape: { type: 'sphere', radius: 0.55 }, velocity: [0, 0.8, 0], rotation: [-20, 20],
        colorOverLifetime: only('neutral', bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
        sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.4, 1], [0.8, 0.9], [1, 0]],
        render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
      }),
      // Ground: a hidden carrier runs along the floor under the dash and lands the ground ring and splash.
      em({
        id: `ground_${side}`, phase: 'impact', lifetime: DASH, size: 0.01, velocity: carry([dir * X, 0, 0], DASH),
        bursts: [{ time: BEAT, count: 1 }],
        colorOverLifetime: hidden(p[2]),
        subEmitters: subs(`ring_${side}_ol`, `ring_${side}`, `foam_${side}`, `drops_${side}`, `sparks_${side}`),
        render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
      }),
      sub({
        id: `ring_${side}_ol`, lifetime: 0.28, size: 1.95, velocity: [0, 0, 0],
        colorOverLifetime: bandsAt([[0, ol, 1]]),
        sizeOverLifetime: [[0, 0.35], [0.3, 0.9], [1, 1]],
        render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
      }),
      sub({
        id: `ring_${side}`, lifetime: 0.28, size: 1.85, velocity: [0, 0, 0],
        colorOverLifetime: bandsAt([[0, p[3], 1], [0.25, p[2], 1]]),
        sizeOverLifetime: [[0, 0.35], [0.3, 0.9], [1, 1]],
        render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
      }),
      sub({
        id: `foam_${side}`, lifetime: [0.3, 0.38], size: [0.36, 0.46], maxParticles: 8, speed: [0.6, 0.9],
        rotation: [0, 360], bursts: [{ time: 0, count: 5 }], shape: { type: 'circle', radius: 0.35 }, velocity: [0, 0.4, 0],
        colorOverLifetime: only('water', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]])),
        sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]],
        render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
      }),
      sub({
        id: `drops_${side}`, lifetime: [0.3, 0.38], size: [0.12, 0.16], maxParticles: 8, speed: [0.8, 1.4],
        bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [dir * 0.6, 3.6, 0], gravity: 10,
        colorOverLifetime: only('water', bandsAt([[0, p[4], 1], [0.35, p[3], 1]])),
        sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0]],
        render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
      }),
      sub({
        id: `sparks_${side}`, lifetime: [0.24, 0.32], size: [0.22, 0.28], maxParticles: 8, speed: [2.6, 3.6],
        bursts: [{ time: 0, count: 6 }], shape: { type: 'cone', angle: 55, radius: 0.15 }, velocity: [dir * 0.6, 1.2, 0],
        colorOverLifetime: only('neutral', bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
        sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0]],
        render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
      }),
    );
  }
  return out;
};

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'summon/clone',
  style: 'toon',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: SPLIT },
    { name: 'impact', start: SPLIT, end: SPLIT + 0.2 },
    { name: 'dissipation', start: SPLIT + 0.2, end: 1.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: grads(l) }])),
  emitters: build(LOOKS.water!),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 20, seconds: 0.2 }], hitstop: { seconds: 0.04 } },
});
