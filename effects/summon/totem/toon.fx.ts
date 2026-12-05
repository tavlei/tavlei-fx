// summon/totem, toon (arcane, dark, holy, nature; damage tier). Anticipation: a base ring snaps open on the ground with a
// glyph, and speed lines rush up. Impact: the totem builds in four stacking pops, bottom to top; each segment (a fat
// banded capsule with an outline, narrower the higher it sits) pops in white with overshoot and throws a thin halo ring
// at its height. At the top the crown flares: a near-white star flash (brightest frame), a spiky crown and a halo ring.
// Hold: the totem stands while element motes (arcane stars, dark tendrils, holy rays, nature leaves) leave the crown.
// Dissipation: the crown goes first, then the segments shrink away top to bottom. Every part above the ground is born
// where an invisible carrier, thrown up from the ground, dies at its apex (sub emitters), so each sits at its own height.
// Light-background read: alpha-blended flat bands with an element outline colour (dark uses its purple, never the
// near-black stop). Numbers are art, tuned by eye on renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry } from '../../../spec/src/bands';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; ol: string; mid: string; flavor: 'star' | 'wisp' | 'ray' | 'leaf' };
/** taxonomy/element.yaml ramps, dark to light; `ol` is the outline band, `mid` the low band of outros. */
const LOOKS: Record<string, Look> = {
  arcane: { p: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'], ol: '#1c1048', mid: '#6a2ec8', flavor: 'star' },
  dark: { p: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'], ol: '#4a1a6a', mid: '#8a3fc4', flavor: 'wisp' },
  holy: { p: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'], ol: '#b8801a', mid: '#f5c342', flavor: 'ray' },
  nature: { p: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'], ol: '#2a6a22', mid: '#5ab83a', flavor: 'leaf' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden = (c: string): Gradient => bandsAt([[0, c, 0]]);
/** The last band fades to nothing at the end of life (no pop-off, no shrinking sliver). */
const fadeOut = (g: Gradient): Gradient => [...g.slice(0, -1), { ...g[g.length - 1]!, a: 0 }];

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

const T_IMPACT = 0.15; // impact phase start (the stacking begins)
const END = 1.9; // the base ring is gone here
/** Break-out times, top stone first: each stone holds full, swells and breaks into chunks (stepped, no fade). */
const BREAK = [1.88, 1.72, 1.56, 1.4] as const;
const CROWN_BREAK = 1.26;
const T_HOLD = 1;
const T_DISS = 1.45;
const CARRY = 0.05; // carrier flight time: thrown up, it dies at its apex (height h) after CARRY seconds
/** Segments bottom to top: centre height, band height (size), width, pop time, body band. */
const SEGS = [
  { h: 0.3, size: 0.56, w: 1.05, pop: 0.22, band: 2 },
  { h: 0.76, size: 0.52, w: 0.9, pop: 0.38, band: 3 },
  { h: 1.2, size: 0.48, w: 0.76, pop: 0.55, band: 2 },
  { h: 1.62, size: 0.44, w: 0.62, pop: 0.71, band: 3 },
] as const;
const CROWN = { h: 2.02, pop: 0.87 };
/** Pop in, hold, swell just before breaking out (keys in absolute seconds of a life, converted per stone). */
const segPop = (life: number): [number, number][] => [[0, 0.35], [0.04 / life, 1.3], [0.09 / life, 0.9], [0.14 / life, 1], [1 - 0.06 / life, 1], [1, 1.18]];
/** A segment is a disc stretched sideways along a tiny drift: a fat capsule wider than it is tall. */
/** A segment band is a disc stretched along a tiny sideways drift: it trails to the left of its particle, so its
 * carrier lands half a width to the right. */
const sideways = { sub: true, space: 'world' as const, speed: 0, velocity: [0.01, 0, 0] as [number, number, number] };

/** Thrown up (and `dx` sideways) from the ground, it dies at its apex after CARRY seconds; `subs` are born there.
 * `carry` aims the sideways part exactly: each band's carrier lands its own half width to the right, so the outline
 * stays centred on the body (spec/src/bands.ts). */
const carrier = (id: string, h: number, pop: number, subs: string[], p: Palette, dx = 0): Emitter => {
  const [phase, start] = pop >= T_DISS + CARRY ? ['dissipation', T_DISS] as const : pop >= T_HOLD + CARRY ? ['hold', T_HOLD] as const : ['impact', T_IMPACT] as const;
  return em({
    id, phase, lifetime: CARRY, size: 0.1, space: 'world', bursts: [{ time: pop - CARRY - start, count: 1 }],
    velocity: [carry([dx, 0, 0], CARRY)[0], (2 * h) / CARRY, 0], gravity: (2 * h) / CARRY ** 2,
    colorOverLifetime: hidden(p[2]),
    subEmitters: subs.map((s) => ({ trigger: 'death' as const, emitter: s })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  });
};

/** The break-out burst of a stone: hard chunks thrown out and a few small puffs. */
const breakBurst = (id: string, w: number, p: Palette, mid: string): Emitter[] => [
  em({
    id: `${id}_chunks`, sub: true, space: 'world', lifetime: [0.3, 0.42], size: [0.12, 0.2], speed: [1.6, 2.6], maxParticles: 24,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: w / 3 }, velocity: [0, 1.2, 0], gravity: 8, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: `${id}_poof`, sub: true, space: 'world', lifetime: [0.26, 0.34], size: [0.32, 0.42], speed: [0.5, 0.9], maxParticles: 12,
    bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: w / 4 }, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[3], 0.85], [0.4, mid, 0.55]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
];

const build = ({ p, ol, mid, flavor }: Look): Emitter[] => {
  const out: Emitter[] = [
    // ---- Anticipation: base ring, glyph, speed lines rushing up.
    em({
      id: 'lines', phase: 'anticipation', lifetime: [0.25, 0.35], size: [0.14, 0.2], maxParticles: 16, speed: 0,
      bursts: [{ time: 0, count: 6 }, { time: 0.1, count: 6 }], shape: { type: 'circle', radius: 0.7 }, space: 'world',
      velocity: [0, 7, 0],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.5]]),
      sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'dust', phase: 'impact', lifetime: [0.55, 0.75], size: [0.45, 0.6], maxParticles: 12, speed: [1.4, 2],
      rotation: [0, 360], bursts: [{ time: 0.02, count: 8 }], shape: { type: 'circle', radius: 0.45 }, space: 'world',
      velocity: [0, 0.4, 0],
      colorOverLifetime: bandsAt([[0, p[3], 0.85], [0.2, p[2], 0.55], [0.6, mid, 0.3]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.6, 0.85], [1, 0]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
  ];

  // Base: a flat hard-edged plinth on the ground (an outline band and a body band), seen edge-on from the side rig, so
  // it stays crisp where a ground ring decal would blur. It snaps in with a squash pop and steps down at the end.
  const plinth: [string, number, number, Gradient][] = [
    ['base_ol', 0.22, 2.0, bandsAt([[0, ol, 1], [0.8, ol, 0.7]])],
    ['base', 0.13, 1.88, bandsAt([[0, p[4], 1], [0.06, p[3], 1], [0.4, p[2], 1], [0.8, mid, 0.75]])],
  ];
  for (const [id, size, w, grad] of plinth) {
    out.push(
      em({
        id: `${id}_carrier`, phase: 'anticipation', lifetime: CARRY, size: 0.1, space: 'world',
        velocity: [carry([w / 2, 0, 0], CARRY)[0], (2 * 0.05) / CARRY, 0], gravity: (2 * 0.05) / CARRY ** 2,
        colorOverLifetime: hidden(p[2]),
        subEmitters: [{ trigger: 'death', emitter: id }],
        render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
      }),
      em({
        id, ...sideways, lifetime: 1.9, size,
        colorOverLifetime: grad,
        sizeOverLifetime: [[0, 0.3], [0.03, 1.4], [0.07, 0.9], [0.1, 1], [1, 1]],
        render: { mode: 'stretched', stretch: (w - size) * 100, texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
      }),
    );
  }

  // ---- Impact: four stacking pops. Each carrier spawns the segment's outline, body, highlight and halo ring.
  SEGS.forEach((s, k) => {
    const life = BREAK[k] - s.pop;
    const body = p[s.band];
    const ring = em({
      id: `seg${k}_ring`, sub: true, space: 'world', lifetime: 0.2, size: s.w + 0.45,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 0.9], [0.7, p[2], 0.5]]),
      sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.2]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: k },
    });
    // Band: [name, height (size), width, colour]. Width = size + stretch / 100 for a sideways drift of 0.01 m/s.
    const bands: [string, number, number, Gradient][] = [
      ['ol', s.size + 0.11, s.w + 0.11, bandsAt([[0, ol, 1]])],
      ['body', s.size, s.w, bandsAt([[0, p[4], 1], [0.04 / life, p[3], 1], [0.1 / life, body, 1], [1 - 0.06 / life, p[3], 1]])],
      ['hi', s.size * 0.4, s.w * 0.62, bandsAt([[0, p[4], 1], [0.1 / life, s.band === 2 ? p[3] : p[4], 1], [1 - 0.06 / life, p[4], 1]])],
    ];
    for (const [name, size, w, grad] of bands) {
      const id = `seg${k}_${name}`;
      out.push(
        carrier(`${id}_carrier`, s.h, s.pop, [id], p, w / 2),
        em({
          id, ...sideways, lifetime: life, size,
          colorOverLifetime: grad,
          sizeOverLifetime: segPop(life),
          render: { mode: 'stretched', stretch: (w - size) * 100, texture: 'disc', blend: 'alpha', intensity: 1, order: k },
        }),
      );
    }
    out.push(carrier(`seg${k}_ring_carrier`, s.h, s.pop, [ring.id], p), ring);
    const brk = breakBurst(`seg${k}`, s.w, p, mid);
    out.push(carrier(`seg${k}_break_carrier`, s.h, BREAK[k], brk.map((e) => e.id), p), ...brk);
  });

  // ---- The crown flare at the peak: star flash (brightest frame), spiky crown, halo; motes leave it during the hold.
  const crownIds = ['crown_back', 'crown', 'crown_core', 'crown_halo', 'crown_flash_back', 'crown_flash', 'motes_star', 'motes_wisp', 'motes_ray', 'motes_leaf'];
  out.push(carrier('crown_carrier', CROWN.h, CROWN.pop, crownIds, p));
  const crownLife = CROWN_BREAK - CROWN.pop;
  const crownBrk = breakBurst('crown', 0.7, p, mid);
  out.push(carrier('crown_break_carrier', CROWN.h, CROWN_BREAK, crownBrk.map((e) => e.id), p), ...crownBrk);
  out.push(
    em({
      id: 'crown_back', sub: true, space: 'world', lifetime: crownLife, size: 1.15, rotation: 0,
      colorOverLifetime: bandsAt([[0, ol, 1], [0.8, ol, 0.7]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.35], [0.2, 0.9], [0.3, 1], [0.85, 1], [1, 1.18]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
    }),
    em({
      id: 'crown', sub: true, space: 'world', lifetime: crownLife, size: 0.98, rotation: 0,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.3, p[2], 1], [0.8, mid, 0.8]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.35], [0.2, 0.9], [0.3, 1], [0.85, 1], [1, 1.18]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
    }),
    em({
      id: 'crown_core', sub: true, space: 'world', lifetime: crownLife, size: 0.36,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.8, p[2], 0.8]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.35], [0.2, 0.9], [0.3, 1], [0.85, 1], [1, 1.18]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
    }),
    em({
      id: 'crown_halo', sub: true, space: 'world', lifetime: 0.42, size: 1.75,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 0.6], [0.8, p[2], 0.3]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 0.85], [1, 1.1]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
    }),
    em({
      id: 'crown_flash_back', sub: true, space: 'world', lifetime: 0.16, size: 2.3, rotation: 12,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 0.75], [0.85, p[1], 0.3]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
    }),
    em({
      id: 'crown_flash', sub: true, space: 'world', lifetime: 0.13, size: 1.8, rotation: 12,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.45, p[4], 0.9], [0.8, p[3], 0.5]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 5 },
    }),
    em({
      id: 'motes_star', sub: true, lifetime: [0.5, 0.75], size: [0.15, 0.22], speed: [0.8, 1.4], maxParticles: 16,
      bursts: [{ time: 0.08, count: 6 }, { time: 0.4, count: 6 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
      velocity: [0, 0.9, 0], rotation: [-25, 25],
      colorOverLifetime: flavor === 'star' ? bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.7]]) : hidden(p[3]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.45, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'motes_wisp', sub: true, lifetime: [0.5, 0.7], size: [0.34, 0.46], speed: [0.9, 1.4], maxParticles: 14,
      bursts: [{ time: 0.08, count: 5 }, { time: 0.4, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
      velocity: [0, 1.2, 0], rotation: [0, 360],
      colorOverLifetime: flavor === 'wisp' ? bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 0.7]]) : hidden(p[2]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'motes_ray', sub: true, lifetime: [0.35, 0.5], size: [0.22, 0.3], speed: [2.2, 3], maxParticles: 18,
      bursts: [{ time: 0.06, count: 8 }, { time: 0.38, count: 6 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world',
      velocity: [0, 0.8, 0],
      colorOverLifetime: flavor === 'ray' ? bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.6, p[1], 0.65]]) : hidden(p[3]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0]],
      render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'motes_leaf', sub: true, lifetime: [0.6, 0.85], size: [0.2, 0.28], speed: [0.9, 1.5], maxParticles: 16,
      bursts: [{ time: 0.08, count: 6 }, { time: 0.4, count: 5 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
      velocity: [0, 0.5, 0], rotation: [0, 360], gravity: 1.8,
      colorOverLifetime: flavor === 'leaf' ? bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, mid, 0.8]]) : hidden(p[2]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.4, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
  );
  return out;
};

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'summon/totem',
  style: 'toon',
  taxonomy: { role: 'summon', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: 2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: grads(l) }])),
  emitters: build(LOOKS.arcane!),
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 18, seconds: 0.7 }] },
});
