// Shared zod building blocks for FXIR (fxir.ts) and the material stack (material.ts).
import { z } from 'zod';

export const num = z.number();
export const nonNeg = z.number().min(0);
export const pos = z.number().gt(0);
export const unit = z.number().min(0).max(1);
export const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'expected a colour like "#rrggbb"');
export const vec2 = z.tuple([num, num]);
export const vec3 = z.tuple([num, num, num]);

/** Unity's Gradient holds at most 8 colour keys; every engine follows the same limit. */
export const MAX_GRADIENT_KEYS = 8;

/** `number` or `[min, max]` with min <= max. */
export const RangeSchema = z
  .union([num, z.tuple([num, num])])
  .refine((r) => typeof r === 'number' || r[0] <= r[1], {
    message: 'range [min, max] needs min <= max',
  });

/** `[t in 0..1, value]` keys, t ascending, at least one key. */
export const CurveSchema = z
  .array(z.tuple([unit, num]))
  .min(1)
  .refine((k) => k.every((key, i) => i === 0 || key[0] >= k[i - 1]![0]), {
    message: 'curve keys must be in ascending t order',
  });

/** `{t, color '#rrggbb', a 0..1}` keys, t ascending, 1..8 keys. */
export const GradientSchema = z
  .array(z.strictObject({ t: unit, color: hex, a: unit }))
  .min(1)
  .max(MAX_GRADIENT_KEYS, `a gradient has at most ${MAX_GRADIENT_KEYS} keys (Unity limit); merge or drop keys`)
  .refine((k) => k.every((key, i) => i === 0 || key.t >= k[i - 1]!.t), {
    message: 'gradient keys must be in ascending t order',
  });

export type Range = number | [number, number];
export type Curve = [number, number][];
export type Gradient = { t: number; color: string; a: number }[];
export type Vec3 = [number, number, number];
