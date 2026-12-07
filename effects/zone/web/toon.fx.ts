// zone/web, toon (nature, poison; defensive): a sticky web stretched flat on the ground. Intro: four strands shoot
// across the patch one after another, the three inner octagon rings pop out from the middle with a squash, and the
// boundary (a dark ink band under a pale band) snaps out past its radius and settles. Loop: the web lies still on a
// faint tinted floor: four strands crossing in the middle (eight spokes), three octagon rings hung on them, the
// boundary round it; a light runs out along one spoke after another (a pale four-point twinkle), so the strands catch
// the light in turn; once per loop a pale ring ripples out from the boundary (the web is plucked), and element motes
// rise from the web (nature: little leaf crescents, poison: bubbles that pop). Outro: the strands recoil to their
// ends, the rings shrink into the middle one after another, the boundary and the floor fade out in steps. Defensive
// tier: muted, medium size. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
//
// The four strands are flat cylinder meshes laid along the ground; each starts at one rim point, placed there by an
// invisible carrier (`carry`). Every phase has its own parts; a hold part lives a step longer than the loop period,
// so the loop has no seam.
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
const RAMPS: Record<string, { p: Palette; flavor: 'leaf' | 'bubble' }> = {
  nature: { p: (['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'] as const).map((c) => mute(c, 0.35)) as unknown as Palette, flavor: 'leaf' },
  poison: { p: (['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'] as const).map((c) => mute(c, 0.35)) as unknown as Palette, flavor: 'bubble' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.7;
const P = 2.0;
const LOOP_END = INTRO + P;
const OUT = 0.55;
const END = LOOP_END + OUT;
/** Boundary radius (m) and the inner rings. */
const R = 1.4;
/** The floor is the octagon's inscribed circle, so it never shows past the boundary's straight edges. */
const FLOOR = 2 * R * Math.cos(Math.PI / 8);
const RINGS = [0.42, 0.76, 1.08];
const CL = 0.04;
/** Meshes are drawn flat: a full-alpha cell of `disc` held still (frame 5 of 4 x 4 lies inside the disc). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const still: Curve = [[0, 1], [1, 1]];
/** Strand directions (degrees in the ground plane, through the octagon corners). */
const STRANDS = [0, 45, 90, 135];
const STRAND_R = 0.022;

type Ph = 'in' | 'hold' | 'out';
const PHASE = { in: 'intro', hold: 'loop', out: 'outro' } as const;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: [], ...o,
});
const mesh = (m: NonNullable<Emitter['render']['mesh']>, order = 0) => ({
  textureSheet: FLAT, render: { mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order },
});
const flat = (texture: 'disc' | 'ring_hard', order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const sprite = (texture: 'disc' | 'star' | 'crescent' | 'ring_hard', order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

/** Life of a part per phase. */
const life = (ph: Ph, t0 = 0) => (ph === 'in' ? INTRO + 0.04 - t0 : ph === 'hold' ? P + 0.02 : OUT);
/** Outro fade: the colour holds, then steps down in alpha. */
const fadeSteps = (c: string, a: number, from = 0.3): Gradient => bandsAt([[0, c, a], [from, c, a * 0.6], [from + 0.25, c, a * 0.3], [from + 0.45, c, 0]]);

const build = ({ p, flavor }: { p: Palette; flavor: 'leaf' | 'bubble' }): Emitter[] => {
  const out: Emitter[] = [];
  const strandC = p[2];
  const ringC = p[2];
  // Floor: a faint tinted disc over the area, under everything.
  out.push(
    em({ id: 'floor_in', phase: 'intro', size: FLOOR, lifetime: life('in'), colorOverLifetime: bandsAt([[0, p[1], 0.15], [0.3, p[1], 0.3], [0.55, p[1], 0.42]]),
      sizeOverLifetime: [[0, 0.15], [0.4, 1.06], [0.6, 1]], render: flat('disc', -2) }),
    em({ id: 'floor', phase: 'loop', loop: true, size: FLOOR, lifetime: life('hold'), colorOverLifetime: bandsAt([[0, p[1], 0.42]]),
      sizeOverLifetime: still, render: flat('disc', -2) }),
    em({ id: 'floor_out', phase: 'outro', size: FLOOR, lifetime: OUT, colorOverLifetime: fadeSteps(p[1], 0.42, 0.25),
      sizeOverLifetime: still, render: flat('disc', -2) }),
  );
  // Boundary: a wide dark ink band under a pale band. Intro: snaps out past its radius and settles.
  const pop: Curve = [[0, 0.2], [0.3, 1.1], [0.5, 0.96], [0.65, 1], [1, 1]];
  const BOUND_IN = 0.3;
  for (const [id, inner, outer, c, order] of [['bound_ink', R - 0.1, R + 0.05, p[0], -1], ['bound', R - 0.06, R, p[3], 0]] as const) {
    const m = mesh({ procedural: 'ring', inner, outer, segments: 8 }, order);
    out.push(
      em({ id: `${id}_in`, phase: 'intro', bursts: [{ time: BOUND_IN, count: 1 }], size: 1, lifetime: life('in', BOUND_IN),
        colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: pop, ...m }),
      em({ id, phase: 'loop', loop: true, size: 1, lifetime: life('hold'), colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: still, ...m }),
      em({ id: `${id}_out`, phase: 'outro', size: 1, lifetime: OUT, colorOverLifetime: fadeSteps(c, 1, 0.35),
        sizeOverLifetime: [[0, 1], [1, 1.05]], ...m }),
    );
  }
  // Inner rings: octagons hung on the spokes. Intro: pop out from the middle one after another; outro: shrink into the
  // middle one after another (the outer first).
  RINGS.forEach((r, i) => {
    const m = mesh({ procedural: 'ring', inner: r - 0.035, outer: r, segments: 8 }, 0);
    const t0 = 0.22 + 0.07 * i;
    const k = (RINGS.length - 1 - i) / (RINGS.length - 1);
    const s = 0.05 + 0.3 * k;
    out.push(
      em({ id: `ring${i}_in`, phase: 'intro', bursts: [{ time: t0, count: 1 }], size: 1, lifetime: life('in', t0),
        colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, ringC, 1]]), sizeOverLifetime: [[0, 0.2], [0.25, 1.12], [0.4, 0.95], [0.5, 1], [1, 1]], ...m }),
      em({ id: `ring${i}`, phase: 'loop', loop: true, size: 1, lifetime: life('hold'), colorOverLifetime: bandsAt([[0, ringC, 1]]), sizeOverLifetime: still, ...m }),
      em({ id: `ring${i}_out`, phase: 'outro', size: 1, lifetime: OUT, colorOverLifetime: bandsAt([[0, ringC, 1], [s + 0.3, ringC, 0.5]]),
        sizeOverLifetime: [[0, 1], [s, 1], [s + 0.08, 1.06], [s + 0.4, 0.1], [1, 0.1]], ...m }),
    );
  });
  // Strands: a flat cylinder across the patch from one rim point to the opposite one. Intro: shoots across (grows from
  // its start); outro: recoils to its start.
  STRANDS.forEach((deg, i) => {
    const a = (deg * Math.PI) / 180;
    const start: [number, number, number] = [-Math.cos(a) * R, 0.005, -Math.sin(a) * R];
    // rotation3d is three.js XYZ: z -90 lays the cone's +Y along +X, then y turns it to point at angle `deg`.
    const m = { ...mesh({ procedural: 'cone', radiusBottom: STRAND_R, radiusTop: STRAND_R, height: 2 * R, segments: 8 }, 0),
      rotation3d: [0, -deg, -90] as [number, number, number] };
    const t0 = 0.02 + 0.06 * i;
    const curve = (ph: Ph): Curve => (ph === 'hold' ? still : ph === 'in'
      ? [[0, 0.05], [0.3, 1.04], [0.4, 1], [1, 1]]
      : [[0, 1], [0.1 + 0.12 * i, 1], [0.35 + 0.12 * i, 0.05], [1, 0.05]]);
    for (const ph of ['in', 'hold', 'out'] as const) {
      const sub = `strand${i}_${ph}`;
      out.push(
        em({ id: `${sub}_seed`, phase: PHASE[ph], loop: ph === 'hold', bursts: [{ time: ph === 'in' ? t0 : 0, count: 1 }], lifetime: CL, size: 0.01,
          velocity: carry(start, CL), colorOverLifetime: bandsAt([[0, p[2], 0]]), subEmitters: [{ trigger: 'death', emitter: sub }], render: sprite('disc', 0) }),
        em({ id: sub, sub: true, size: 1, lifetime: ph === 'in' ? life('in', t0) - CL : life(ph),
          colorOverLifetime: ph === 'out' ? bandsAt([[0, strandC, 1], [0.4 + 0.12 * i, strandC, 0.5]]) : ph === 'in' ? bandsAt([[0, p[3], 1], [0.4, strandC, 1]]) : bandsAt([[0, strandC, 1]]),
          sizeOverLifetime: curve(ph), ...m }),
      );
    }
  });
  // Hub: a small knot where the strands cross.
  for (const ph of ['in', 'hold', 'out'] as const)
    out.push(em({
      id: ph === 'hold' ? 'hub' : `hub_${ph}`, phase: PHASE[ph], loop: ph === 'hold', size: 0.2, lifetime: life(ph),
      bursts: [{ time: ph === 'in' ? 0.2 : 0, count: 1 }],
      colorOverLifetime: ph === 'out' ? fadeSteps(p[3], 1, 0.2) : bandsAt([[0, p[3], 1]]),
      sizeOverLifetime: ph === 'in' ? [[0, 0], [0.15, 1.3], [0.3, 1], [1, 1]] : still, render: flat('disc', -2),
    }));
  // Catching the light: a twinkle runs out along one spoke after another, once per loop each (over a darker back star).
  const SPOKES = 8;
  const RUN = 0.55;
  for (let k = 0; k < SPOKES; k++) {
    const j = (k * 3) % SPOKES;
    const a = (j * Math.PI) / 4;
    const v: [number, number, number] = [(Math.cos(a) * (R - 0.15)) / RUN, 0.03, (Math.sin(a) * (R - 0.15)) / RUN];
    for (const [suf, size, order] of [['_back', 0.26, 2], ['', 0.18, 3]] as const)
      out.push(em({
        id: `run${k}${suf}`, phase: 'loop', loop: true, maxParticles: 2, bursts: [{ time: 0.05 + (P * k) / SPOKES, count: 1 }],
        lifetime: RUN, size, rotation: 45, velocity: v,
        colorOverLifetime: suf ? bandsAt([[0, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
        sizeOverLifetime: [[0, 0], [0.12, 1.3], [0.25, 0.9], [0.75, 1], [1, 0]], render: sprite('star', order),
      }));
  }
  // Pluck: once per loop a pale ring ripples out from the boundary and fades in steps.
  out.push(em({
    id: 'pluck', phase: 'loop', loop: true, bursts: [{ time: 0.9, count: 1 }], lifetime: 0.4, size: 1,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 0.75], [0.5, p[3], 0.4], [0.75, p[3], 0.15]]),
    sizeOverLifetime: [[0, 0.98], [0.3, 1.06], [1, 1.12]], ...mesh({ procedural: 'ring', inner: R - 0.01, outer: R + 0.035, segments: 8 }, 1),
  }));
  // Motes rising out of the web: nature leaf crescents tumbling up, poison bubbles that swell and pop. Each element
  // shows its own flavour; the other stays hidden.
  const SPOTS: [number, number][] = [[-0.55, 0.3], [0.62, -0.2], [0.1, 0.88], [-0.3, -0.75], [0.9, 0.55]];
  SPOTS.forEach(([x, z], i) => {
    out.push(em({
      id: `mote${i}_seed`, phase: 'loop', loop: true, bursts: [{ time: 0.2 + (P * i) / SPOTS.length, count: 1 }], lifetime: CL, size: 0.01,
      velocity: carry([x, 0.05, z], CL), colorOverLifetime: bandsAt([[0, p[2], 0]]),
      subEmitters: [{ trigger: 'death', emitter: 'leaf' }, { trigger: 'death', emitter: 'bubble' }], render: sprite('disc', 0),
    }));
  });
  out.push(
    em({
      id: 'leaf', sub: true, maxParticles: 12, bursts: [{ time: 0, count: 2 }], lifetime: [0.8, 1.0], size: [0.14, 0.18],
      speed: [0.2, 0.4], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.55, 0], rotation: [0, 360],
      colorOverLifetime: flavor === 'leaf' ? bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[2], 0.5]]) : bandsAt([[0, p[3], 0]]),
      sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.3, 1], [0.8, 0.9], [1, 0]], render: sprite('crescent', 4),
    }),
    em({
      id: 'bubble', sub: true, maxParticles: 12, bursts: [{ time: 0, count: 2 }], lifetime: [0.7, 0.9], size: [0.13, 0.18],
      speed: [0.1, 0.25], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.4, 0],
      colorOverLifetime: flavor === 'bubble' ? bandsAt([[0, p[3], 1], [0.75, p[4], 1]]) : bandsAt([[0, p[3], 0]]),
      sizeOverLifetime: [[0, 0], [0.2, 0.8], [0.7, 1], [0.8, 1.35], [0.9, 0.6], [1, 0]], render: sprite('ring_hard', 4),
    }),
  );
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, l]) => [k, build(l)]));
const EMITTERS = ELEMENTS.nature!;

export default defineEffect({
  id: 'zone/web',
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
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, es]) => [k, { gradients: Object.fromEntries(es.map((e) => [e.id, e.colorOverLifetime])) }])),
  emitters: EMITTERS,
  rigView: 'elevated',
});
