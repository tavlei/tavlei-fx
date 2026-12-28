import { z } from 'zod';
import { MaterialStackSchema, type MaterialStack } from './material';
import {
  CurveSchema as Curve,
  GradientSchema as Gradient,
  RangeSchema as Range,
  hex,
  nonNeg,
  num,
  pos,
  unit,
  vec3,
  type Curve as CurveT,
  type Gradient as GradientT,
  type Range as RangeT,
  type Vec3,
} from './primitives';

export const FXIR_VERSION = '1.0' as const;
/** `render.order` is an integer in -MAX_LAYER_ORDER..MAX_LAYER_ORDER. */
export const MAX_LAYER_ORDER = 10;

/** The 12 phases of `taxonomy/lifecycle.yaml`. */
export const PHASE_NAMES = [
  'telegraph', 'anticipation', 'release', 'travel', 'impact', 'hold', 'linger', 'dissipation',
  'intro', 'loop', 'outro', 'proc',
] as const;
const LOOP_ONLY_PHASES = ['intro', 'loop', 'outro', 'proc'] as const;

const PhaseName = z.enum(PHASE_NAMES);
const Phase = z.strictObject({ name: PhaseName, start: nonNeg, end: nonNeg });
const Lifecycle = z.enum(['one_shot', 'loop', 'compound']);

const Motion = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('none') }),
  z.strictObject({ kind: z.literal('straight') }),
  z.strictObject({ kind: z.literal('arc'), height: num }),
  z.strictObject({ kind: z.literal('homing'), height: num.optional() }),
]);

const Shape = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('point') }),
  z.strictObject({ type: z.literal('sphere'), radius: nonNeg }),
  z.strictObject({ type: z.literal('cone'), angle: z.number().min(0).max(180), radius: nonNeg }),
  z.strictObject({ type: z.literal('circle'), radius: nonNeg }),
]);

const noDotDot = (s: string) => !s.split('/').includes('..') && !s.includes('\\');
const TextureFile = z.strictObject({
  file: z
    .string()
    .regex(/^textures\/.+/, 'expected a repo-relative path under "textures/", like "textures/smoke.png"')
    .refine(noDotDot, { message: 'use "/" separators and no ".." in texture paths' }),
});
const TextureRef = z.union([z.enum(['soft_circle', 'ring', 'spark', 'noise', 'disc', 'ring_hard', 'star', 'puff', 'streak', 'crescent', 'flash']), TextureFile]);

const segments = z.number().int().min(3).max(256);
const MeshFile = z.strictObject({
  file: z
    .string()
    .regex(/^[^/].*\.mesh\.json$/, 'expected a repo-relative ".mesh.json" path (glTF is converted at build time)')
    .refine(noDotDot, { message: 'use "/" separators and no ".." in mesh paths' }),
});
const ProceduralMesh = z.discriminatedUnion('procedural', [
  z.strictObject({ procedural: z.literal('quad') }),
  z.strictObject({ procedural: z.literal('ring'), inner: nonNeg, outer: pos, segments }),
  z.strictObject({ procedural: z.literal('cone'), radiusBottom: nonNeg, radiusTop: nonNeg, height: pos, segments }),
  z.strictObject({ procedural: z.literal('crescent'), radius: pos, width: pos, arc: z.number().gt(0).max(360), segments }),
  z.strictObject({ procedural: z.literal('dome'), radius: pos, segments }),
]);
const MeshRef = z.union([ProceduralMesh, MeshFile]);

const Anchor = z.enum(['source', 'projectile', 'target']);

const Emitter = z.strictObject({
  id: z.string().min(1),
  phase: PhaseName.optional(),
  sub: z.boolean().optional(),
  anchor: Anchor,
  aim: z.boolean().optional(),
  loop: z.boolean(),
  maxParticles: z.number().int().min(1).max(5000),
  lifetime: Range,
  speed: Range,
  size: Range,
  rotation: Range.optional(),
  rotation3d: z.tuple([Range, Range, Range]).optional(),
  rotation3dOverPhase: z.tuple([Curve, Curve, Curve]).optional(),
  offsetOverPhase: z.tuple([Curve, Curve, Curve]).optional(),
  rate: nonNeg,
  bursts: z.array(z.strictObject({ time: nonNeg, count: z.number().int().min(1) })),
  shape: Shape,
  space: z.enum(['local', 'world']),
  colorOverLifetime: Gradient,
  sizeOverLifetime: Curve.optional(),
  velocity: vec3.optional(),
  gravity: num.optional(),
  textureSheet: z
    .strictObject({
      cols: z.number().int().min(1),
      rows: z.number().int().min(1),
      frames: z.number().int().min(1).optional(),
      mode: z.enum(['lifetime', 'fps']),
      fps: pos.optional(),
      cycles: pos.optional(),
      startFrame: Range.optional(),
    })
    .optional(),
  noise: z
    .strictObject({
      strength: nonNeg,
      frequency: pos,
      scrollSpeed: num,
      octaves: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    })
    .optional(),
  collision: z
    .strictObject({ plane: z.literal('ground'), bounce: unit, dampen: unit, lifetimeLoss: unit })
    .optional(),
  trail: z
    .strictObject({ lifetime: unit, width: Curve, colorOverTrail: Gradient, minVertexDistance: nonNeg })
    .optional(),
  subEmitters: z
    .array(z.strictObject({ trigger: z.enum(['birth', 'death']), emitter: z.string().min(1) }))
    .optional(),
  render: z.strictObject({
    mode: z.enum(['billboard', 'stretched', 'horizontal', 'mesh']),
    stretch: num.optional(),
    mesh: MeshRef.optional(),
    texture: TextureRef,
    blend: z.enum(['additive', 'alpha', 'premultiplied', 'opaque']),
    intensity: nonNeg,
    material: z.string().min(1).optional(),
    cull: z.enum(['none', 'back', 'front']).optional(),
    order: z.number().int().min(-MAX_LAYER_ORDER).max(MAX_LAYER_ORDER).optional(),
  }),
});

const Light = z.strictObject({
  id: z.string().min(1),
  anchor: Anchor,
  phase: PhaseName,
  color: z.union([hex, z.literal('element')]),
  intensity: Curve,
  range: pos,
});

const Shake = z.strictObject({ phase: PhaseName, amplitude: nonNeg, frequency: pos, seconds: pos });

const snake = /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/;
const FxirId = z
  .string()
  .regex(/^[a-z][a-z0-9_]*\/[a-z][a-z0-9_]*$/, 'expected "<role>/<variant>" in snake_case')
  .refine((s) => s.split('/').every((seg) => snake.test(seg)), {
    message: 'expected "<role>/<variant>" in snake_case',
  });

const quoted = (xs: readonly string[]) => xs.map((x) => `"${x}"`).join(' | ');

export const FxirSchema = z
  .strictObject({
    fxir: z.literal(FXIR_VERSION),
    id: FxirId,
    style: z.string().min(1),
    taxonomy: z.strictObject({
      role: z.string().min(1),
      attach: z.array(z.string().min(1)),
      lifecycle: Lifecycle,
      intensity: z.string().min(1),
      perf: z.string().min(1),
    }),
    duration: pos,
    seed: z.number().int().min(0),
    phases: z.array(Phase),
    motion: Motion,
    defaultElement: z.string().min(1),
    elements: z.record(z.string(), z.strictObject({ gradients: z.record(z.string(), Gradient) })),
    emitters: z.array(Emitter).min(1),
    materials: z.record(z.string(), MaterialStackSchema).optional(),
    lights: z.array(Light).optional(),
    feel: z
      .strictObject({ shake: z.array(Shake).optional(), hitstop: z.strictObject({ seconds: pos }).optional() })
      .optional(),
    rigView: z.enum(['side', 'elevated']).optional(),
  })
  .superRefine((fx, ctx) => {
    const bad = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message });

    // Phases: ascending and non-overlapping, except `proc`, which starts at 0 and may overlap anything.
    let prevEnd = 0;
    fx.phases.forEach((p, i) => {
      if (p.end <= p.start) bad(['phases', i], `phase "${p.name}" needs end > start`);
      if (p.end > fx.duration) bad(['phases', i], `phase "${p.name}" ends at ${p.end}, after duration ${fx.duration}`);
      if (p.name === 'proc') {
        if (p.start !== 0) bad(['phases', i], `phase "proc" must start at 0 (it is timed from the proc event), got ${p.start}`);
        return;
      }
      if (p.end > p.start && p.start < prevEnd)
        bad(['phases', i], `phase "${p.name}" overlaps or precedes the previous phase (starts ${p.start}, previous ends ${prevEnd})`);
      prevEnd = Math.max(prevEnd, p.end);
    });
    const names = fx.phases.map((p) => p.name);
    names.forEach((n, i) => {
      if (names.indexOf(n) !== i) bad(['phases', i], `duplicate phase "${n}"`);
    });

    // Lifecycle decides which phases are allowed.
    const lc = fx.taxonomy.lifecycle;
    fx.phases.forEach((p, i) => {
      if (lc === 'one_shot' && (LOOP_ONLY_PHASES as readonly string[]).includes(p.name))
        bad(['phases', i], `phase "${p.name}" is not allowed in a one_shot effect; use lifecycle "loop" or "compound"`);
      if (lc === 'loop' && (p.name === 'proc' || p.name === 'impact'))
        bad(['phases', i], `phase "${p.name}" is not allowed in a loop effect${p.name === 'proc' ? '; use lifecycle "compound"' : ''}`);
    });
    if ((lc === 'loop' || lc === 'compound') && !names.includes('loop'))
      bad(['phases'], `a ${lc} effect needs a "loop" phase`);
    if (lc === 'compound' && !names.includes('proc')) bad(['phases'], 'a compound effect needs a "proc" phase');

    const phaseRef = (path: (string | number)[], name: string) => {
      if (!names.includes(name as never))
        bad(path, `phase "${name}" is not in phases, expected ${quoted(names) || '(no phases defined)'}`);
    };

    // Emitters.
    const ids = fx.emitters.map((e) => e.id);
    ids.forEach((id, i) => {
      if (ids.indexOf(id) !== i) bad(['emitters', i, 'id'], `duplicate emitter id "${id}"`);
    });
    const byId = new Map(fx.emitters.map((e) => [e.id, e]));
    const referenced = new Set(fx.emitters.flatMap((e) => (e.subEmitters ?? []).map((s) => s.emitter)));
    const materials = fx.materials ?? {};
    const materialNames = Object.keys(materials);

    fx.emitters.forEach((e, i) => {
      const at = (...p: (string | number)[]) => ['emitters', i, ...p];
      if (e.sub) {
        if (e.phase !== undefined)
          bad(at('phase'), `sub emitter "${e.id}" must not have a phase; it emits only through a parent's subEmitters`);
        if (!referenced.has(e.id))
          bad(at(), `sub emitter "${e.id}" is not used by any subEmitters entry; reference it or drop "sub"`);
        if (e.subEmitters?.length)
          bad(at('subEmitters'), `sub emitter "${e.id}" cannot have subEmitters; chains are one level deep`);
      } else if (e.phase === undefined) {
        bad(at('phase'), `emitter "${e.id}" needs a phase (or "sub": true)`);
      } else phaseRef(at('phase'), e.phase);

      (e.subEmitters ?? []).forEach((s, j) => {
        const target = byId.get(s.emitter);
        if (!target) bad(at('subEmitters', j, 'emitter'), `unknown emitter id "${s.emitter}", expected ${quoted(ids)}`);
        else if (!target.sub) bad(at('subEmitters', j, 'emitter'), `emitter "${s.emitter}" is not a sub emitter; add "sub": true`);
      });

      if (e.render.mode === 'mesh' && !e.render.mesh)
        bad(at('render', 'mesh'), 'render.mode "mesh" needs render.mesh (procedural or { file })');
      if (e.render.blend === 'opaque' && (e.render.mode !== 'mesh' || e.trail || e.render.material))
        bad(at('render', 'blend'), 'opaque needs a solid mesh without a trail or material stack');
      if (e.render.cull !== undefined && e.render.mode !== 'mesh')
        bad(at('render', 'cull'), 'render.cull works only with render.mode "mesh"; remove it from sprite emitters');
      if (e.offsetOverPhase && (e.sub || !e.phase))
        bad(at('offsetOverPhase'), 'offsetOverPhase needs an emitter with its own phase');
      if (e.rotation3dOverPhase && (e.render.mode !== 'mesh' || e.space !== 'local' || e.sub || !e.phase))
        bad(at('rotation3dOverPhase'), 'rotation3dOverPhase needs a local mesh emitter with its own phase');
      if (e.rotation3d && e.render.mode !== 'mesh')
        bad(at('rotation3d'), 'rotation3d works only with render.mode "mesh"; use rotation for sprites');

      const m = e.render.material;
      if (m !== undefined) {
        const stack = materials[m];
        if (!stack) bad(at('render', 'material'), `unknown material "${m}", expected ${quoted(materialNames) || '(no materials defined)'}`);
        else if (stack.nodes.some((n) => n.node === 'flipbook') && !e.textureSheet)
          bad(at('render', 'material'), `material "${m}" uses a flipbook node; emitter "${e.id}" needs a textureSheet`);
        else if (stack.nodes.some((n) => n.node === 'refraction') && e.render.blend === 'additive')
          bad(at('render', 'material'), `material "${m}" uses a refraction node; emitter "${e.id}" needs render.blend "alpha" or "premultiplied" (additive would add the scene to itself)`);
      }
    });

    // Lights and feel.
    const lightIds = (fx.lights ?? []).map((l) => l.id);
    (fx.lights ?? []).forEach((l, i) => {
      if (lightIds.indexOf(l.id) !== i) bad(['lights', i, 'id'], `duplicate light id "${l.id}"`);
      phaseRef(['lights', i, 'phase'], l.phase);
    });
    (fx.feel?.shake ?? []).forEach((s, i) => phaseRef(['feel', 'shake', i, 'phase'], s.phase));

    // Elements.
    const elementNames = Object.keys(fx.elements);
    if (!(fx.defaultElement in fx.elements))
      bad(['defaultElement'], `unknown element "${fx.defaultElement}", expected ${quoted(elementNames) || '(no elements defined)'}`);
    for (const [el, def] of Object.entries(fx.elements))
      for (const key of Object.keys(def.gradients))
        if (!ids.includes(key))
          bad(['elements', el, 'gradients', key], `unknown emitter id "${key}", expected ${quoted(ids)}`);
  }) as unknown as z.ZodType<Fxir>;

export type Range = RangeT;
export type Curve = CurveT;
export type Gradient = GradientT;
export type { Vec3 };
export type PhaseName = (typeof PHASE_NAMES)[number];
export type Lifecycle = 'one_shot' | 'loop' | 'compound';
export type Phase = { name: PhaseName; start: number; end: number };
export type Motion =
  | { kind: 'none' }
  | { kind: 'straight' }
  | { kind: 'arc'; height: number }
  | { kind: 'homing'; height?: number };
/** Spawn shape at the anchor: `sphere` spawns uniform in its volume, `circle` uniform in its area (the XY disc), `cone`
 * uniform over its base disc, velocity radial (cone: within `angle`). */
export type Shape =
  | { type: 'point' }
  | { type: 'sphere'; radius: number }
  | { type: 'cone'; angle: number; radius: number }
  | { type: 'circle'; radius: number };
/** `disc`, `ring_hard`, `star`, `puff`: hard-edged toon masks; `streak` (tapered blade streak along +u, head at the
 * right), `crescent` (slash arc), `flash` (six-ray burst): hard-edged blade and impact masks (semantics/textures.ts). */
export type ProceduralTexture =
  | 'soft_circle' | 'ring' | 'spark' | 'noise' | 'disc' | 'ring_hard' | 'star' | 'puff' | 'streak' | 'crescent' | 'flash';
/** A `{ file }` is repo-relative under `textures/` and needs a sibling `.provenance.json` (checked by buildEffects). */
export type TextureRef = ProceduralTexture | { file: string };
export type ProceduralMesh =
  | { procedural: 'quad' }
  | { procedural: 'ring'; inner: number; outer: number; segments: number }
  | { procedural: 'cone'; radiusBottom: number; radiusTop: number; height: number; segments: number }
  /** `arc` in degrees. */
  | { procedural: 'crescent'; radius: number; width: number; arc: number; segments: number }
  | { procedural: 'dome'; radius: number; segments: number };
/** A `{ file }` is a repo-relative `.mesh.json` (glTF converted at build time). */
export type MeshRef = ProceduralMesh | { file: string };
export type Emitter = {
  id: string;
  /** Required unless `sub`. */
  phase?: PhaseName;
  /** Emits only through a parent's `subEmitters`. */
  sub?: boolean;
  anchor: 'source' | 'projectile' | 'target';
  /** Local +X yawed toward (to - from). */
  aim?: boolean;
  loop: boolean;
  maxParticles: number;
  lifetime: Range;
  speed: Range;
  size: Range;
  /** Degrees. */
  rotation?: Range;
  /** Degrees per axis; mesh mode only. */
  rotation3d?: [Range, Range, Range];
  /** Local mesh emitter Euler XYZ degrees over normalized phase time, relative to aim.
   * Curves are absolute (unwrapped). The particle's start rotation stays relative to the emitter. */
  rotation3dOverPhase?: [Curve, Curve, Curve];
  /** XYZ in scene units relative to the anchor, sampled over the phase. The aim
   * heading rotates this displacement. Local mesh rotation leaves the pivot fixed. */
  offsetOverPhase?: [Curve, Curve, Curve];
  rate: number;
  bursts: { time: number; count: number }[];
  shape: Shape;
  space: 'local' | 'world';
  colorOverLifetime: Gradient;
  sizeOverLifetime?: Curve;
  velocity?: Vec3;
  gravity?: number;
  textureSheet?: {
    cols: number;
    rows: number;
    frames?: number;
    mode: 'lifetime' | 'fps';
    fps?: number;
    cycles?: number;
    startFrame?: Range;
  };
  noise?: { strength: number; frequency: number; scrollSpeed: number; octaves: 1 | 2 | 3 | 4 };
  /** Ground plane is world y = 0; each factor 0..1. */
  collision?: { plane: 'ground'; bounce: number; dampen: number; lifetimeLoss: number };
  /** `lifetime` is a 0..1 ratio of the particle lifetime. */
  trail?: { lifetime: number; width: Curve; colorOverTrail: Gradient; minVertexDistance: number };
  subEmitters?: { trigger: 'birth' | 'death'; emitter: string }[];
  /** Colours are sRGB; intensity scales linear colour; blending is in linear light. See semantics/render.ts. */
  render: {
    mode: 'billboard' | 'stretched' | 'horizontal' | 'mesh';
    /** Seconds: a stretched quad is `size + speed * stretch` long and `size` wide (semantics/render.ts). */
    stretch?: number;
    mesh?: MeshRef;
    texture: TextureRef;
    /** Opaque skips alpha blending and writes depth. Use only for solid, unmasked meshes. */
    blend: 'additive' | 'alpha' | 'premultiplied' | 'opaque';
    intensity: number;
    /** Key into `Fxir.materials`. */
    material?: string;
    /** Mesh mode only: which faces are not drawn. Absent = 'back': only front faces (counter-clockwise towards the
     * camera; procedural meshes face outward), so a dome shows its near side. 'none' draws both faces (fresnel uses
     * |n·v|, so back faces add a rim, not a fill); 'front' draws only the inside. */
    cull?: 'none' | 'back' | 'front';
    /** Draw order of this layer, an integer -10..10; absent = 0. Layers draw in ascending order (higher on top); equal
     * orders keep emitter order. A ground decal under a fireball: `order: -1` on the decal (semantics/render.ts
     * `drawSequence`, spec/test-vectors/layer-order.json). */
    order?: number;
  };
};
/** `intensity` is a curve over the phase, 0..1 time. */
export type Light = {
  id: string;
  anchor: Emitter['anchor'];
  phase: PhaseName;
  color: string | 'element';
  intensity: Curve;
  range: number;
};
export type Shake = { phase: PhaseName; amplitude: number; frequency: number; seconds: number };
export type Fxir = {
  fxir: '1.0';
  id: string;
  style: string;
  taxonomy: { role: string; attach: string[]; lifecycle: Lifecycle; intensity: string; perf: string };
  duration: number;
  seed: number;
  phases: Phase[];
  motion: Motion;
  defaultElement: string;
  elements: Record<string, { gradients: Record<string, Gradient> }>;
  emitters: Emitter[];
  materials?: Record<string, MaterialStack>;
  lights?: Light[];
  feel?: { shake?: Shake[]; hitstop?: { seconds: number } };
  /** Render-rig hint for previews and reference frames (spec/render-rig.json `views`); runtimes ignore it. Absent =
   * 'side' (the default rig camera). 'elevated' looks down on the effect, for ground rings and decals. */
  rigView?: 'side' | 'elevated';
};
