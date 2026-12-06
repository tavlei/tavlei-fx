// Human pick page, pure part (stage 2 plan, T13): which variants wait for a human, and how a verdict lands in picks/<batch>.yaml.
// Status is derived from records (Decision 1): reviewed = a passing critic review whose fxHash is the current one;
// a record (review, parity, pick) with an old hash is stale and ignored (Review Focus 2).
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { Pick, PickFile, ParityRecord, Review, readRecord, type CriticScores } from '../../factory/src/records';
import { fxHash, parityPath, variantPath } from '../../factory/src/repo';
import { computeTiers, type Tier } from '../../factory/src/tiers';

export type Candidate = {
  key: { id: string; style: string };
  fxHash: string;
  /** Paths below are relative to outRoot (T6 layout, tools/factory/src/layout.ts: `web/<id>/<style>/<element>/...`), null if the render is missing. */
  webSheet: string | null;
  unitySheet: string | null;
  gif: string | null;
  scores: CriticScores;
  mean: number;
  notes: string;
  fixes: string[];
  parity: 'pass' | 'fail' | 'pending';
  /** Quality tier (`npm run factory -- tiers` rules, guesses); the audit or an owner override may put a passed variant below A. */
  tier: Tier;
};

const dirs = (p: string): string[] => (existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);
const files = (p: string): string[] => (existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name) : []);

/** Every committed pick of every batch file. Unreadable files are skipped (one bad file must not hide the queue). */
export function readPicks(repo: string): Pick[] {
  const out: Pick[] = [];
  for (const f of files(join(repo, 'picks')).filter((n) => /\.ya?ml$/.test(n))) {
    try {
      out.push(...readRecord(join(repo, 'picks', f), PickFile).picks);
    } catch {
      /* skipped */
    }
  }
  return out;
}

/**
 * Latest Opus review of a variant at its current hash (highest round). Files: round-<n>-opus.json (T8) and the legacy
 * round-<n>.json. Ruling: only an Opus pass makes a variant reviewed; Jev and local reviews are a first filter.
 */
function latestReview(repo: string, id: string, style: string, hash: string): Review | null {
  const base = join(repo, 'factory', 'reviews', id, style);
  let best: Review | null = null;
  for (const f of files(base).filter((n) => /^round-\d+(-opus)?\.json$/.test(n))) {
    let r: Review;
    try {
      r = readRecord(join(base, f), Review);
    } catch {
      continue;
    }
    if (r.fxHash !== hash || 'error' in r.result || r.critic !== 'opus') continue;
    if (!best || r.round > best.round) best = r;
  }
  return best;
}

const firstFile = (dir: string, name: string): string | null => {
  for (const el of dirs(dir)) if (existsSync(join(dir, el, name))) return `${el}/${name}`;
  return null;
};

/** Variants a human has not judged yet: critic-passed at the current hash, with no pick at the current hash. */
export function pickCandidates(repo: string, outRoot: string): Candidate[] {
  const picks = readPicks(repo);
  const tiers = new Map(computeTiers(repo).entries.map((t) => [`${t.id}/${t.style}`, t.tier]));
  const out: Candidate[] = [];
  const eff = join(repo, 'effects');
  for (const role of dirs(eff)) {
    for (const variant of dirs(join(eff, role))) {
      for (const name of files(join(eff, role, variant)).filter((n) => n.endsWith('.fx.json'))) {
        const style = name.slice(0, -'.fx.json'.length);
        const id = `${role}/${variant}`;
        const hash = fxHash(join(repo, variantPath({ id, style })));
        if (picks.some((p) => p.effect === id && p.style === style && p.fxHash === hash)) continue;
        const rev = latestReview(repo, id, style, hash);
        if (!rev || 'error' in rev.result || rev.result.verdict !== 'pass') continue;
        let parity: Candidate['parity'] = 'pending';
        const pp = join(repo, parityPath({ id, style }));
        if (existsSync(pp)) {
          try {
            const rec = readRecord(pp, ParityRecord);
            if (rec.fxHash === hash) parity = rec.engines.unity;
          } catch {
            /* unreadable record = pending */
          }
        }
        const web = `web/${id}/${style}`;
        const unity = `unity/${id}/${style}`;
        const sheet = firstFile(join(outRoot, web), 'sheet.png');
        const usheet = parity === 'pending' ? null : firstFile(join(outRoot, unity), 'sheet.png');
        const gif = firstFile(join(outRoot, web), 'anim.gif');
        out.push({
          key: { id, style },
          fxHash: hash,
          webSheet: sheet && `${web}/${sheet}`,
          unitySheet: usheet && `${unity}/${usheet}`,
          gif: gif && `${web}/${gif}`,
          scores: rev.result.scores,
          mean: rev.result.mean,
          notes: rev.result.notes,
          fixes: rev.result.fixes.map((f) => `${f.criterion}: ${f.change}`),
          parity,
          tier: tiers.get(`${id}/${style}`) ?? 'unrated',
        });
      }
    }
  }
  return out;
}

/** Appends a verdict; a later one for the same effect, style and hash replaces the earlier. Pure. */
export function applyVerdict(file: PickFile, pick: Pick): PickFile {
  const same = (p: Pick): boolean => p.effect === pick.effect && p.style === pick.style && p.fxHash === pick.fxHash;
  return { ...file, picks: [...file.picks.filter((p) => !same(p)), pick] };
}

export const isFile = (p: string): boolean => existsSync(p) && statSync(p).isFile();
