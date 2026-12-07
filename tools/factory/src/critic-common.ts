// Shared by the critic backends (stage 2 T7): input, filter rule, secret redaction.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CheckReport, CriticResult, CriticScores, Review, VariantKey } from './records';

export type CritiqueInput = {
  key: VariantKey;
  round: 1 | 2 | 3;
  /** Filesystem paths of the two contact sheets (4x3 frames): dark #101014 and the light-background check sheet. */
  darkSheet: string;
  lightSheet: string;
  checks?: CheckReport;
  /** Element override (fire, ice, ...) when there is no check report to name it. */
  element?: string;
  /** taxonomy.lifecycle of the .fx.json (one_shot, loop, compound); the Jev critic reads it when absent. */
  lifecycle?: string;
};

export type FilterCfg = { filter: { rejectBelowMean: number } };

export const CRITERIA = ['readability', 'value_colour', 'timing_weight', 'layering_richness', 'style_fidelity', 'technical'] as const;
export type Criterion = (typeof CRITERIA)[number];

export const mean1 = (s: CriticScores): number => {
  const v = Object.values(s);
  return Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10;
};

/**
 * The first-filter rule (stage 2 plan T7): revise if the mean is below `rejectBelowMean` (a guess) or any criterion is
 * 3 or less; otherwise hand to the Opus critic. Returned as the CriticResult verdict: "pass" here means "handed to
 * Opus", never "reviewed".
 */
export function filterVerdict(scores: CriticScores, cfg: FilterCfg): 'pass' | 'revise' {
  const vals = Object.values(scores);
  return mean1(scores) < cfg.filter.rejectBelowMean || vals.some((v) => v <= 3) ? 'revise' : 'pass';
}

/** Shape of an OpenRouter key (the prefix is split so a repo-wide grep for it stays empty). */
const KEY_SHAPE = new RegExp('sk-' + 'or-[A-Za-z0-9_-]+', 'g');

/** Replace the key and any bearer token in text that may reach a log, an error line or a record. */
export function redact(text: string, secrets: string[] = []): string {
  let out = text.replace(/Bearer\s+[^\s"',}]+/gi, 'Bearer [redacted]').replace(KEY_SHAPE, '[redacted]');
  for (const s of secrets) if (s.length >= 4) out = out.split(s).join('[redacted]');
  return out;
}

export function errorReview(input: CritiqueInput, critic: Review['critic'], model: string, error: string, fxHash: string, at: string, secrets: string[] = []): Review {
  return { v: 1, key: input.key, fxHash, round: input.round, critic, model, at, result: { error: redact(error, secrets).replace(/\s+/g, ' ').slice(0, 600) } };
}

/** Fixes for a revise verdict when the critic gives no text (Jev): the worst criteria, by score. */
export function worstFixes(scores: CriticScores, source: string): CriticResult['fixes'] {
  return (Object.entries(scores) as [Criterion, number][])
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .map(([criterion, v]) => ({ criterion, layer: null, change: `${source} scored ${criterion} ${v} of 10: review the frames for that criterion and raise it` }));
}

export function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

export const configPath = (root: string, name: string): string => join(root, 'tools/factory', name);
