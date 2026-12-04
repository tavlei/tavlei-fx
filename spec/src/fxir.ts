import { z } from 'zod';

const num = z.number();
const nonNeg = z.number().min(0);
const pos = z.number().gt(0);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'expected a colour like "#rrggbb"');

/** `number` or `[min, max]` with min <= max. */
const Range = z
  .union([num, z.tuple([num, num])])
  .refine((r) => typeof r === 'number' || r[0] <= r[1], {
    message: 'range [min, max] needs min <= max',
  });

/** `[t in 0..1, value]` keys, t ascending, at least one key. */
const Curve = z
  .array(z.tuple([z.number().min(0).max(1), num]))
  .min(1)
  .refine((k) => k.every((key, i) => i === 0 || key[0] >= k[i - 1]![0]), {
    message: 'curve keys must be in ascending t order',
  });

/** `{t, color '#rrggbb', a 0..1}` keys, t ascending, at least one key. */
const Gradient = z
  .array(z.strictObject({ t: z.number().min(0).max(1), color: hex, a: z.number().min(0).max(1) }))
  .min(1)
  .refine((k) => k.every((key, i) => i === 0 || key.t >= k[i - 1]!.t), {
    message: 'gradient keys must be in ascending t order',
  });

const PhaseName = z.enum(['charge', 'travel', 'impact', 'linger']);
const Phase = z.strictObject({ name: PhaseName, start: nonNeg, end: nonNeg });

const Motion = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('none') }),
  z.strictObject({ kind: z.literal('straight') }),
  z.strictObject({ kind: z.literal('arc'), height: num }),
]);

const Shape = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('point') }),
  z.strictObject({ type: z.literal('sphere'), radius: nonNeg }),
  z.strictObject({ type: z.literal('cone'), angle: z.number().min(0).max(180), radius: nonNeg }),
  z.strictObject({ type: z.literal('circle'), radius: nonNeg }),
]);

const Emitter = z.strictObject({
  id: z.string().min(1),
  phase: PhaseName,
  anchor: z.enum(['source', 'projectile', 'target']),
  loop: z.boolean(),
  maxParticles: z.number().int().min(1).max(5000),
  lifetime: Range,
  speed: Range,
  size: Range,
  rotation: Range.optional(),
  rate: nonNeg,
  bursts: z.array(z.strictObject({ time: nonNeg, count: z.number().int().min(1) })),
  shape: Shape,
  space: z.enum(['local', 'world']),
  colorOverLifetime: Gradient,
  sizeOverLifetime: Curve.optional(),
  velocity: z.tuple([num, num, num]).optional(),
  gravity: num.optional(),
  render: z.strictObject({
    mode: z.enum(['billboard', 'stretched']),
    stretch: num.optional(),
    texture: z.enum(['soft_circle', 'ring']),
    blend: z.enum(['additive', 'alpha']),
    intensity: nonNeg,
  }),
});

const snake = /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/;
const FxirId = z
  .string()
  .regex(/^[a-z][a-z0-9_]*\/[a-z][a-z0-9_]*$/, 'expected "<role>/<variant>" in snake_case')
  .refine((s) => s.split('/').every((seg) => snake.test(seg)), {
    message: 'expected "<role>/<variant>" in snake_case',
  });

export const FxirSchema = z
  .strictObject({
    fxir: z.literal('0.1'),
    id: FxirId,
    style: z.string().min(1),
    taxonomy: z.strictObject({
      role: z.string().min(1),
      attach: z.array(z.string().min(1)),
      lifecycle: z.string().min(1),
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
  })
  .superRefine((fx, ctx) => {
    const bad = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: 'custom', path, message });

    let prevEnd = 0;
    fx.phases.forEach((p, i) => {
      if (p.end <= p.start) bad(['phases', i], `phase "${p.name}" needs end > start`);
      else if (p.start < prevEnd)
        bad(['phases', i], `phase "${p.name}" overlaps or precedes the previous phase (starts ${p.start}, previous ends ${prevEnd})`);
      if (p.end > fx.duration) bad(['phases', i], `phase "${p.name}" ends at ${p.end}, after duration ${fx.duration}`);
      prevEnd = Math.max(prevEnd, p.end);
    });

    const ids = fx.emitters.map((e) => e.id);
    ids.forEach((id, i) => {
      if (ids.indexOf(id) !== i) bad(['emitters', i, 'id'], `duplicate emitter id "${id}"`);
    });

    const elementNames = Object.keys(fx.elements);
    if (!(fx.defaultElement in fx.elements))
      bad(['defaultElement'], `unknown element "${fx.defaultElement}", expected ${elementNames.map((n) => `"${n}"`).join(' | ') || '(no elements defined)'}`);

    for (const [el, def] of Object.entries(fx.elements))
      for (const key of Object.keys(def.gradients))
        if (!ids.includes(key))
          bad(['elements', el, 'gradients', key], `unknown emitter id "${key}", expected ${ids.map((n) => `"${n}"`).join(' | ')}`);
  }) as unknown as z.ZodType<Fxir>;

export type Range = number | [number, number];
export type Curve = [number, number][];
export type Gradient = { t: number; color: string; a: number }[];
export type PhaseName = 'charge' | 'travel' | 'impact' | 'linger';
export type Phase = { name: PhaseName; start: number; end: number };
export type Motion = { kind: 'none' } | { kind: 'straight' } | { kind: 'arc'; height: number };
export type Shape =
  | { type: 'point' }
  | { type: 'sphere'; radius: number }
  | { type: 'cone'; angle: number; radius: number }
  | { type: 'circle'; radius: number };
export type Emitter = {
  id: string;
  phase: PhaseName;
  anchor: 'source' | 'projectile' | 'target';
  loop: boolean;
  maxParticles: number;
  lifetime: Range;
  speed: Range;
  size: Range;
  rotation?: Range;
  rate: number;
  bursts: { time: number; count: number }[];
  shape: Shape;
  space: 'local' | 'world';
  colorOverLifetime: Gradient;
  sizeOverLifetime?: Curve;
  velocity?: [number, number, number];
  gravity?: number;
  /** Colours are sRGB; intensity scales linear colour; blending is in linear light. See semantics/render.ts. */
  render: {
    mode: 'billboard' | 'stretched';
    /** Seconds: a stretched quad is `size + speed * stretch` long and `size` wide (semantics/render.ts). */
    stretch?: number;
    texture: 'soft_circle' | 'ring';
    blend: 'additive' | 'alpha';
    intensity: number;
  };
};
export type Fxir = {
  fxir: '0.1';
  id: string;
  style: string;
  taxonomy: { role: string; attach: string[]; lifecycle: string; intensity: string; perf: string };
  duration: number;
  seed: number;
  phases: Phase[];
  motion: Motion;
  defaultElement: string;
  elements: Record<string, { gradients: Record<string, Gradient> }>;
  emitters: Emitter[];
};
