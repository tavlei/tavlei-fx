// Library quality tiers (S, A, B, C, unrated) from committed records. Pure functions over repo files, no AI calls.
// Score source: the latest Opus critic review of a variant (round-<n>-opus.json, legacy round-<n>.json, and
// audit-critic.json, a fresh critic written after the round limit); the independent audit
// (docs/reports/2026-12-06-quality-audit.md) replaces it where the audit is newer, or is lower on the same version.
// Escalated variants (latest batch manifest state) ship as B (C below the B mean) unless the owner approved them
// (yes in picks/escalated.yaml at the current fxHash): then the tier comes from the scores. The owner's
// factory/tier-overrides.yaml wins over everything. Thresholds: rules.json "tiers", all guesses (Claude).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { BatchManifest, CriticScores, PickFile, Review, criticPasses, readRecord, type Rules, type VariantKey } from './records';
import { fxHash, variantPath } from './repo';

export const TIERS = ['S', 'A', 'B', 'C', 'unrated'] as const;
export type Tier = (typeof TIERS)[number];
export type TierRules = { S: { minMean: number; minEach: number }; B: { minMean: number }; approvedA?: { minMean: number }; hiddenByDefault: Tier[] };
export type RulesWithTiers = Pick<Rules, 'critic'> & { tiers: TierRules };

/** The tier thresholds (rules.json "tiers"; guesses by Claude, nobody set them). A repo without one uses this package's. */
export function loadTierRules(root: string): RulesWithTiers {
  const own = join(root, 'tools/factory/rules.json');
  const p = existsSync(own) ? own : join(import.meta.dirname, '../rules.json');
  return JSON.parse(readFileSync(p, 'utf8')) as RulesWithTiers;
}

/** Mean of the six criteria to one decimal (the rubric's rounding). */
export const meanOf = (s: CriticScores): number => {
  const v = Object.values(s);
  return Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10;
};

/** Tier from scores alone. S: mean >= S.minMean and every criterion >= S.minEach; A: the critic pass rule; B: mean >= B.minMean; else C. */
export function scoreTier(s: CriticScores, rules: RulesWithTiers): 'S' | 'A' | 'B' | 'C' {
  const mean = meanOf(s);
  const passes = criticPasses({ scores: s } as never, rules);
  if (passes && mean >= rules.tiers.S.minMean && Object.values(s).every((v) => v >= rules.tiers.S.minEach)) return 'S';
  if (passes) return 'A';
  return mean >= rules.tiers.B.minMean ? 'B' : 'C';
}

/** Default for rules.json "tiers.approvedA" (guess, Claude): the A floor of an owner-approved escalated variant. */
const APPROVED_A_MIN_MEAN = 6.5;

/**
 * Escalated variants never rank above B (B when the mean reaches B, else C), unless the owner approved them: then no cap.
 * Approved: S if mean >= S.minMean and every criterion >= S.minEach; A if mean >= approvedA.minMean (6.5, guess);
 * B if mean >= B.minMean; else C.
 */
export function tierOf(s: CriticScores, escalated: boolean, rules: RulesWithTiers, approved = false): 'S' | 'A' | 'B' | 'C' {
  const mean = meanOf(s);
  if (escalated && approved) {
    if (mean >= rules.tiers.S.minMean && Object.values(s).every((v) => v >= rules.tiers.S.minEach)) return 'S';
    if (mean >= (rules.tiers.approvedA?.minMean ?? APPROVED_A_MIN_MEAN)) return 'A';
    return mean >= rules.tiers.B.minMean ? 'B' : 'C';
  }
  const t = scoreTier(s, rules);
  if (!escalated) return t;
  return mean >= rules.tiers.B.minMean ? 'B' : 'C';
}

// ---------- score sources ----------

export type Score = {
  source: 'opus' | 'audit-critic' | 'audit';
  /** Review file or report, repo-relative. */
  file: string;
  scores: CriticScores;
  /** fxHash the score belongs to; null when the record does not say (audit-critic.json, the audit table). */
  fxHash: string | null;
  at: string | null;
};

const dirs = (p: string): string[] => (existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);
const files = (p: string): string[] => (existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name).sort() : []);

/** Opus reviews of a variant, oldest first (by `at`, then round). Unreadable or error reviews are skipped. */
export function opusReviews(root: string, key: VariantKey): (Review & { file: string })[] {
  const rel = `factory/reviews/${key.id}/${key.style}`;
  const out: (Review & { file: string })[] = [];
  for (const f of files(join(root, rel)).filter((n) => /^round-\d+(-opus)?\.json$/.test(n))) {
    try {
      const r = readRecord(join(root, rel, f), Review);
      if (r.critic === 'opus' && !('error' in r.result)) out.push({ ...r, file: `${rel}/${f}` });
    } catch {
      /* one bad record must not hide the library */
    }
  }
  return out.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.round - b.round));
}

const AuditCritic = z.object({ scores: CriticScores });

/**
 * Latest Opus score of a variant. audit-critic.json (a fresh Opus critic after the round limit, no `at`) counts as
 * newer than every round review: it is only written once round 3 is used up.
 */
export function latestOpus(root: string, key: VariantKey): Score | null {
  const rel = `factory/reviews/${key.id}/${key.style}/audit-critic.json`;
  if (existsSync(join(root, rel))) {
    try {
      const a = AuditCritic.parse(JSON.parse(readFileSync(join(root, rel), 'utf8')));
      return { source: 'audit-critic', file: rel, scores: a.scores, fxHash: null, at: null };
    } catch {
      /* fall back to the round reviews */
    }
  }
  const last = opusReviews(root, key).at(-1);
  if (!last || 'error' in last.result) return null;
  return { source: 'opus', file: last.file, scores: last.result.scores, fxHash: last.fxHash, at: last.at };
}

// ---------- the independent audit ----------

export const AUDIT_REPORT = 'docs/reports/2026-12-06-quality-audit.md';
/** When the audit landed on main (PR #191 merge). Opus reviews before it are what the audit judged. */
export const AUDIT_AT = '2026-12-05T12:23:16Z';

export type AuditRow = { id: string; scores: CriticScores; mean: number };

/** Rows of the audit table: `| id | batch | R/V/T/L/S/Tc | mean | ... |` (toon only; the audit judged toon). */
export function parseAudit(md: string): AuditRow[] {
  const out: AuditRow[] = [];
  for (const line of md.split(/\r?\n/)) {
    const m = /^\|\s*([a-z][a-z0-9_]*\/[a-z][a-z0-9_]*)\s*\|[^|]*\|\s*(\d+)\/(\d+)\/(\d+)\/(\d+)\/(\d+)\/(\d+)\s*\|\s*([\d.]+)\s*\|/.exec(line);
    if (!m) continue;
    const [readability, value_colour, timing_weight, layering_richness, style_fidelity, technical] = m.slice(2, 8).map(Number) as [number, number, number, number, number, number];
    out.push({ id: m[1]!, scores: { readability, value_colour, timing_weight, layering_richness, style_fidelity, technical }, mean: Number(m[8]) });
  }
  return out;
}

/**
 * Applies the audit to a variant's latest Opus score. The audit judged the version of the last Opus review before
 * AUDIT_AT. Audit newer than the latest review: the audit's score. Latest review after the audit on the same version:
 * the lower of the two. A later version (fixed after the audit): the audit is stale and ignored.
 */
export function withAudit(root: string, key: VariantKey, opus: Score | null, audit: AuditRow | undefined): Score | null {
  if (!audit || !opus) return opus;
  const auditScore: Score = { source: 'audit', file: AUDIT_REPORT, scores: audit.scores, fxHash: null, at: AUDIT_AT };
  if (opus.at !== null && opus.at < AUDIT_AT) return { ...auditScore, fxHash: opus.fxHash };
  const judged = opusReviews(root, key).filter((r) => r.at < AUDIT_AT).at(-1);
  if (!judged || opus.fxHash === null || judged.fxHash !== opus.fxHash) return opus; // changed since the audit
  return meanOf(audit.scores) < meanOf(opus.scores) ? { ...auditScore, fxHash: opus.fxHash } : opus;
}

// ---------- escalation and overrides ----------

/** Latest batch state per variant (`id/style` -> state), by manifest `created`. */
export function batchStates(root: string): Map<string, string> {
  const ms: BatchManifest[] = [];
  for (const f of files(join(root, 'factory/batches')).filter((n) => /\.ya?ml$/.test(n))) {
    try {
      ms.push(readRecord(join(root, 'factory/batches', f), BatchManifest));
    } catch {
      /* skipped */
    }
  }
  ms.sort((a, b) => (a.created < b.created ? -1 : a.created > b.created ? 1 : 0));
  const out = new Map<string, string>();
  for (const m of ms) for (const j of m.jobs) out.set(`${j.key.id}/${j.key.style}`, j.state);
  return out;
}

/** Escalations in out/factory/inbox (gitignored, local): titles `Критик застрял: <id> / <style>`. */
export function inboxEscalations(root: string): Set<string> {
  const dir = join(root, 'out/factory/inbox');
  const out = new Set<string>();
  for (const f of files(dir).filter((n) => n.endsWith('.json'))) {
    try {
      const t = (JSON.parse(readFileSync(join(dir, f), 'utf8')) as { title?: string }).title ?? '';
      const m = /:\s*([a-z][a-z0-9_]*\/[a-z][a-z0-9_]*)\s*\/\s*([a-z][a-z0-9_]*)\s*$/.exec(t);
      if (m) out.add(`${m[1]}/${m[2]}`);
    } catch {
      /* skipped */
    }
  }
  return out;
}

export const ESCALATED_PICKS = 'picks/escalated.yaml';

/** Variants the owner approved on the escalation page: `yes` in picks/escalated.yaml (`id/style` -> fxHash judged). */
export function approvedEscalated(root: string): Map<string, string> {
  const p = join(root, ESCALATED_PICKS);
  const out = new Map<string, string>();
  if (!existsSync(p)) return out;
  for (const k of readRecord(p, PickFile).picks) if (k.verdict === 'yes') out.set(`${k.effect}/${k.style}`, k.fxHash);
  return out;
}

export const OVERRIDES = 'factory/tier-overrides.yaml';
export const TierOverride = z.object({
  effect: z.string().regex(/^[a-z][a-z0-9_]*\/[a-z][a-z0-9_]*$/),
  style: z.string().regex(/^[a-z][a-z0-9_]*$/),
  tier: z.enum(['S', 'A', 'B', 'C']),
  note: z.string().min(1),
  by: z.string().min(1),
  at: z.string(),
});
export type TierOverride = z.infer<typeof TierOverride>;
export const TierOverrides = z.object({ v: z.literal(1), overrides: z.array(TierOverride) });

export function readOverrides(root: string): TierOverride[] {
  const p = join(root, OVERRIDES);
  return existsSync(p) ? readRecord(p, TierOverrides).overrides : [];
}

// ---------- the library ----------

export type TierEntry = {
  id: string;
  style: string;
  tier: Tier;
  /** Tier from the scores before an owner override (absent when equal to `tier`). */
  computed?: Tier;
  mean: number | null;
  scores: CriticScores | null;
  source: Score['source'] | null;
  file: string | null;
  escalated: boolean;
  /** Escalated and approved by the owner on the escalation page (yes at the current fxHash): not capped at B. */
  approved: boolean;
  /** The score's review was written for another version of the effect (fxHash differs). */
  stale: boolean;
  override?: { by: string; note: string };
};

export type TierLibrary = { entries: TierEntry[]; counts: Record<Tier, number> };

/** Every authored variant under effects/ with its tier. */
export function computeTiers(root: string, rules: RulesWithTiers = loadTierRules(root)): TierLibrary {
  const auditPath = join(root, AUDIT_REPORT);
  const audit = new Map(existsSync(auditPath) ? parseAudit(readFileSync(auditPath, 'utf8')).map((r) => [r.id, r]) : []);
  const states = batchStates(root);
  const inbox = inboxEscalations(root);
  const approvals = approvedEscalated(root);
  const overrides = new Map(readOverrides(root).map((o) => [`${o.effect}/${o.style}`, o]));
  const entries: TierEntry[] = [];
  const eff = join(root, 'effects');
  for (const role of dirs(eff)) {
    for (const variant of dirs(join(eff, role))) {
      for (const name of files(join(eff, role, variant)).filter((n) => n.endsWith('.fx.json'))) {
        const key = { id: `${role}/${variant}`, style: name.slice(0, -'.fx.json'.length) };
        const k = `${key.id}/${key.style}`;
        const score = withAudit(root, key, latestOpus(root, key), key.style === 'toon' ? audit.get(key.id) : undefined);
        const state = states.get(k);
        const escalated = state === 'escalated' || (state === undefined && inbox.has(k));
        const approved = escalated && approvals.get(k) === fxHash(join(root, variantPath(key)));
        const computed: Tier = score ? tierOf(score.scores, escalated, rules, approved) : 'unrated';
        const o = overrides.get(k);
        const e: TierEntry = {
          id: key.id,
          style: key.style,
          tier: o ? o.tier : computed,
          mean: score ? meanOf(score.scores) : null,
          scores: score?.scores ?? null,
          source: score?.source ?? null,
          file: score?.file ?? null,
          escalated,
          approved,
          stale: !!score?.fxHash && score.fxHash !== fxHash(join(root, variantPath(key))),
        };
        if (o && o.tier !== computed) e.computed = computed;
        if (o) e.override = { by: o.by, note: o.note };
        entries.push(e);
      }
    }
  }
  const counts = Object.fromEntries(TIERS.map((t) => [t, entries.filter((e) => e.tier === t).length])) as Record<Tier, number>;
  return { entries, counts };
}

export const TIERS_FILE = 'tiers.json';

/** The generated tiers.json text (stable: no timestamps, sorted entries). */
export function tiersJson(lib: TierLibrary, rules: RulesWithTiers): string {
  const doc = {
    version: 1,
    note: 'Generated by `npm run factory -- tiers` from factory/ records, the quality audit and factory/tier-overrides.yaml. Do not edit by hand.',
    rules: {
      status: 'guess',
      source: 'Claude, 06.12: nobody set these thresholds (tools/factory/rules.json "tiers")',
      S: `mean >= ${rules.tiers.S.minMean.toFixed(1)} and no criterion below ${rules.tiers.S.minEach}`,
      A: `the critic pass rule: mean >= ${rules.critic.minMean.toFixed(1)}, each >= ${rules.critic.minEach}, readability and technical >= ${rules.critic.minReadabilityTechnical}`,
      B: `not A (failed, or escalated and not owner-approved), mean >= ${rules.tiers.B.minMean.toFixed(1)}; ships marked B`,
      escalatedApproved: `owner-approved escalated (picks/escalated.yaml): S as above; A mean >= ${(rules.tiers.approvedA?.minMean ?? APPROVED_A_MIN_MEAN).toFixed(1)} (guess, Claude); B mean >= ${rules.tiers.B.minMean.toFixed(1)}; else C`,
      C: `mean below ${rules.tiers.B.minMean.toFixed(1)}; hidden by default`,
      unrated: 'no Opus critic review',
    },
    counts: lib.counts,
    effects: [...lib.entries].sort((a, b) => (`${a.id}/${a.style}` < `${b.id}/${b.style}` ? -1 : 1)),
  };
  return JSON.stringify(doc, null, 2) + '\n';
}
