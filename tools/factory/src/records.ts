// Factory records (stage 2 plan, T1). Every record has "v": 1. Committed under factory/ and picks/, so no absolute
// paths anywhere (repo-relative only): a string that looks like one is a schema error.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname } from 'node:path';
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { z } from 'zod';

const ABS_PATH = /^[A-Za-z]:|^\//;
const str = z.string().refine((s) => !ABS_PATH.test(s), {
  message: 'absolute path in a record; what to do: write a repo-relative path',
});

export const VariantKey = z.object({ id: str, style: str }); // id = role/variant
export type VariantKey = z.infer<typeof VariantKey>;

const score = z.number().int().min(0).max(10);
export const CriticScores = z.object({
  readability: score,
  value_colour: score,
  timing_weight: score,
  layering_richness: score,
  style_fidelity: score,
  technical: score,
});
export type CriticScores = z.infer<typeof CriticScores>;

const round = z.union([z.literal(1), z.literal(2), z.literal(3)]);

export const CriticResult = z
  .object({
    effect_id: str,
    style: str,
    round,
    scores: CriticScores,
    mean: z.number(),
    style_checks: z.array(z.object({ check: str, ok: z.boolean() })),
    light_bg_ok: z.boolean(),
    verdict: z.enum(['pass', 'revise', 'escalate']),
    fixes: z.array(z.object({ criterion: str, layer: str.nullable(), change: str })),
    notes: str,
  })
  .superRefine((r, ctx) => {
    const vals = Object.values(r.scores);
    const avg = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
    if (r.mean !== avg) {
      ctx.addIssue({
        code: 'custom',
        path: ['mean'],
        message: `mean ${r.mean} is not the average of the scores (${avg}); what to do: set mean to the average to one decimal`,
      });
    }
  });
export type CriticResult = z.infer<typeof CriticResult>;

/** Extra record of the Jev critic: the raw probabilities behind every score and check, latency and cost. */
export const ReviewDetail = z.object({
  /** score question -> level (1-10) -> probability. */
  scoreProbabilities: z.record(z.string(), z.record(z.string(), z.number())).optional(),
  /** score question -> probability-weighted level (1-10, fractional). */
  scorePositions: z.record(z.string(), z.number()).optional(),
  /** criterion -> the unrounded value after defect penalties; `result.scores` is this rounded (the positions above are before penalties). */
  scoreFinal: z.record(z.string(), z.number()).optional(),
  /** score question -> confidence reported by the model. */
  scoreConfidence: z.record(z.string(), z.number()).optional(),
  /** noul question -> probability of yes. */
  noul: z.record(z.string(), z.number()).optional(),
  usage: z.object({ inputTokens: z.number(), outputTokens: z.number(), costUsd: z.number().nullable() }).optional(),
  latencyMs: z.number().optional(),
});
export type ReviewDetail = z.infer<typeof ReviewDetail>;

/**
 * One critic's review of one variant in one round. `local` and `jev` are first filters: their `verdict: "pass"` means
 * "handed to the Opus critic", never "reviewed". Only an `opus` pass makes a variant reviewed.
 */
export const Review = z.object({
  v: z.literal(1),
  key: VariantKey,
  fxHash: str,
  round,
  critic: z.enum(['local', 'jev', 'opus']),
  model: str,
  at: str,
  result: z.union([CriticResult, z.object({ error: str })]),
  detail: ReviewDetail.optional(),
});
export type Review = z.infer<typeof Review>;

export const CheckName = z.enum(['schema', 'budget', 'phases', 'determinism', 'seam', 'bounds', 'silhouette']);
export type CheckName = z.infer<typeof CheckName>;
export const CheckResult = z.object({
  name: CheckName,
  status: z.enum(['pass', 'fail', 'n/a']),
  detail: str,
});
export type CheckResult = z.infer<typeof CheckResult>;

export const CheckReport = z.object({
  v: z.literal(1),
  key: VariantKey,
  fxHash: str,
  element: str,
  results: z.array(CheckResult),
});
export type CheckReport = z.infer<typeof CheckReport>;

export const BatchJob = z.object({
  key: VariantKey,
  cells: z.array(str),
  state: z.enum(['briefed', 'authored', 'checked', 'critic', 'passed', 'escalated', 'skipped']),
  rounds: z.number().int().min(0),
  checks: z.array(CheckResult).optional(),
  note: str.optional(),
  /** fxHash of the effect when it was last rendered by `batch run`; a different current hash means the job is stale. */
  renderedHash: str.optional(),
  /** Jev/local rejects since the last Opus review (reset when an Opus review is recorded). */
  filterRejects: z.number().int().min(0).optional(),
});
export type BatchJob = z.infer<typeof BatchJob>;

export const BatchManifest = z.object({
  v: z.literal(1),
  batch: str,
  style: str,
  created: str,
  branch: str,
  localFilter: z.enum(['on', 'off']),
  jobs: z.array(BatchJob),
});
export type BatchManifest = z.infer<typeof BatchManifest>;

export const ParityRecord = z.object({
  v: z.literal(1),
  key: VariantKey,
  fxHash: str,
  at: str,
  thresholds: str,
  engines: z.object({ web: z.literal('pass'), unity: z.enum(['pass', 'fail']) }),
  failures: z.array(str),
});
export type ParityRecord = z.infer<typeof ParityRecord>;

export const Pick = z.object({
  effect: str,
  style: str,
  fxHash: str,
  verdict: z.enum(['yes', 'no', 'rework']),
  note: str.optional(),
  at: str,
});
export type Pick = z.infer<typeof Pick>;

export const PickFile = z.object({ v: z.literal(1), batch: str, picker: str, picks: z.array(Pick) });
export type PickFile = z.infer<typeof PickFile>;

const pair = z.tuple([z.number(), z.number()]);
export const TextureOrder = z.object({
  v: z.literal(1),
  name: str,
  kind: z.enum(['flipbook', 'sprite', 'mask']),
  for: z.array(VariantKey),
  prompt: str,
  size: pair,
  grid: pair.optional(),
  loop: z.boolean(),
  generator: str.nullable(),
  state: z.enum(['open', 'done', 'rejected']),
  file: str.optional(),
});
export type TextureOrder = z.infer<typeof TextureOrder>;

export type Rules = {
  status: 'guess';
  maxRounds: number;
  batchPassMin: number;
  batchSize: number;
  /** Guess: filter (Jev/local) rejects per Opus round before the job goes to Opus anyway. Optional for old rules files. */
  filterRetryMax?: number;
  critic: { minEach: number; minReadabilityTechnical: number; minMean: number };
};

/** The rubric pass rule (docs/style/critic-rubric.md) as code. Thresholds come from rules.json (guesses). */
export function criticPasses(r: CriticResult, rules: Pick2<Rules, 'critic'>): boolean {
  const s = r.scores;
  const vals = Object.values(s);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const c = rules.critic;
  return (
    vals.every((v) => v >= c.minEach) &&
    s.readability >= c.minReadabilityTechnical &&
    s.technical >= c.minReadabilityTechnical &&
    mean >= c.minMean
  );
}
type Pick2<T, K extends keyof T> = { [P in K]: T[P] };

function sortKeys(v: unknown, top = true): unknown {
  if (Array.isArray(v)) return v.map((x) => sortKeys(x, false));
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    const keys = Object.keys(o).sort((a, b) => (top && a === 'v' ? -1 : top && b === 'v' ? 1 : a < b ? -1 : a > b ? 1 : 0));
    const out: Record<string, unknown> = {};
    for (const k of keys) out[k] = sortKeys(o[k], false);
    return out;
  }
  return v;
}

const isYaml = (path: string) => ['.yaml', '.yml'].includes(extname(path).toLowerCase());

export function writeRecord(path: string, value: unknown): void {
  const sorted = sortKeys(value);
  const text = isYaml(path) ? stringifyYaml(sorted) : JSON.stringify(sorted, null, 2) + '\n';
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text.endsWith('\n') ? text : text + '\n');
}

export function readRecord<T>(path: string, schema: z.ZodType<T>): T {
  let data: unknown;
  try {
    const text = readFileSync(path, 'utf8');
    data = isYaml(path) ? parseYaml(text) : JSON.parse(text);
  } catch (e) {
    throw new Error(`${path}: cannot read (${(e as Error).message}). What to do: check the file exists and is valid ${isYaml(path) ? 'YAML' : 'JSON'}.`);
  }
  const res = schema.safeParse(data);
  if (!res.success) {
    const i = res.error.issues[0]!;
    throw new Error(`${path}: ${i.path.join('.') || '(root)'}: ${i.message}. What to do: fix the record or regenerate it with the factory command that wrote it.`);
  }
  return res.data;
}
