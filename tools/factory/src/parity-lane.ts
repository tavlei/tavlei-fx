// Unity parity lane (stage 2 plan, T10): which variants wait for a Unity parity run, and the records a run writes.
// A Unity `fail` keeps the variant web-only (spec s.4.3); nothing here opens a fix.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ParityRecord, Review, readRecord, writeRecord, type VariantKey } from './records';
import { fxHash, parityPath, repoRoot, variantPath } from './repo';

/** The part of a `tools/parity` batch row this lane needs. `rel` = `<role>/<variant>/<style>/<element>`. */
export type RowLike = { rel: string; pass: boolean; failures: string[] };

/** Git blob hash of tools/parity/thresholds.json: a parity record says which thresholds judged it. */
export function thresholdsVersion(repo: string = repoRoot()): string {
  return execFileSync('git', ['hash-object', join(repo, 'tools/parity/thresholds.json')], { encoding: 'utf8', windowsHide: true }).trim();
}

function reviewKeys(repo: string): VariantKey[] {
  const out: VariantKey[] = [];
  const base = join(repo, 'factory/reviews');
  if (!existsSync(base)) return out;
  // factory/reviews/<role>/<variant>/<style>/round-<n>.json
  for (const role of readdirSync(base).sort())
    for (const variant of readdirSync(join(base, role)).sort())
      for (const style of readdirSync(join(base, role, variant)).sort()) out.push({ id: `${role}/${variant}`, style });
  return out;
}

/** Variants with a passing review of the current fxHash and no parity record of the current fxHash. */
export function pendingParity(repo: string = repoRoot()): VariantKey[] {
  const pending: VariantKey[] = [];
  for (const key of reviewKeys(repo)) {
    const fxPath = join(repo, variantPath(key));
    if (!existsSync(fxPath)) continue;
    const hash = fxHash(fxPath);
    const dir = join(repo, 'factory/reviews', key.id, key.style);
    const passed = readdirSync(dir)
      .filter((f) => /^round-\d+(-opus)?\.json$/.test(f))
      .some((f) => {
        const r = readRecord(join(dir, f), Review);
        return r.fxHash === hash && r.critic === 'opus' && !('error' in r.result) && r.result.verdict === 'pass';
      });
    if (!passed) continue;
    const pp = join(repo, parityPath(key));
    if (existsSync(pp) && readRecord(pp, ParityRecord).fxHash === hash) continue;
    pending.push(key);
  }
  return pending;
}

/**
 * One record per key from the batch rows of its element dirs; the variant passes only if all of them pass. Each failure
 * is named with its element. Writes `factory/parity/<id>/<style>.json` (repo-relative) and returns the records.
 */
export function writeParityRecords(
  rows: RowLike[],
  keys: VariantKey[],
  thresholds: string,
  repo: string = repoRoot(),
  now: string = new Date().toISOString(),
): ParityRecord[] {
  return keys.map((key) => {
    const prefix = `${key.id}/${key.style}/`;
    const mine = rows.filter((r) => r.rel.startsWith(prefix));
    const failures: string[] = [];
    if (mine.length === 0) failures.push(`${prefix}*: no parity rows for this variant; what to do: render it on web and in Unity, then rerun parity record`);
    for (const r of mine) {
      if (r.pass) continue;
      const element = r.rel.slice(prefix.length);
      if (r.failures.length === 0) failures.push(`${element}: failed without a reason`);
      for (const f of r.failures) failures.push(`${element}: ${f}`);
    }
    const rec: ParityRecord = {
      v: 1,
      key,
      fxHash: fxHash(join(repo, variantPath(key))),
      at: now,
      thresholds,
      engines: { web: 'pass', unity: failures.length === 0 ? 'pass' : 'fail' },
      failures,
    };
    writeRecord(join(repo, parityPath(key)), ParityRecord.parse(rec));
    return rec;
  });
}
