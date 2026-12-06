import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeRecord, type CriticScores, type Review, type VariantKey } from '../src/records';
import { fxHash, variantPath } from '../src/repo';
import { ESCALATED_PICKS, AUDIT_AT, AUDIT_REPORT, OVERRIDES, computeTiers, parseAudit, scoreTier, tierOf, tiersJson, type RulesWithTiers } from '../src/tiers';
import { run } from '../src/commands/tiers';
import { result } from './helpers';
import rulesJson from '../rules.json';

const RULES = rulesJson as unknown as RulesWithTiers;
const sc = (v: number[]): CriticScores => result(1, v).scores;

describe('tier thresholds (rules.json "tiers", guesses)', () => {
  it('keeps the agreed numbers: S mean 7.3 with no criterion below 7, B mean 6.0, C hidden', () => {
    expect(RULES.tiers.S).toEqual({ minMean: 7.3, minEach: 7 });
    expect(RULES.tiers.B).toEqual({ minMean: 6.0 });
    expect(RULES.tiers.hiddenByDefault).toEqual(['C']);
    expect((rulesJson as { tiers: { status: string } }).tiers.status).toBe('guess');
  });
  it.each([
    [[8, 8, 8, 8, 8, 8], 'S'],
    [[9, 9, 9, 7, 7, 7], 'S'], // mean 8.0, lowest 7
    [[8, 8, 8, 8, 8, 7], 'S'], // mean 7.8, lowest 7
    [[8, 7, 7, 7, 7, 8], 'S'], // mean 7.33
    [[8, 7, 7, 7, 7, 7], 'A'], // mean 7.17: below the S mean
    [[10, 10, 10, 9, 6, 8], 'A'], // mean 8.8 but a 6: not S
    [[7, 7, 7, 7, 7, 7], 'A'], // the pass rule's floor
    [[6, 8, 8, 8, 8, 8], 'B'], // mean 7.7 but readability 6 fails the pass rule
    [[7, 7, 7, 7, 7, 6], 'B'], // technical 6
    [[6, 6, 6, 6, 6, 6], 'B'], // mean 6.0
    [[6, 6, 6, 6, 6, 5], 'C'], // mean 5.8
  ])('%j -> %s', (v, t) => expect(scoreTier(sc(v), RULES)).toBe(t));

  it('a wrong threshold changes the answer (negative control)', () => {
    const wrongS = { ...RULES, tiers: { ...RULES.tiers, S: { minMean: 8.0, minEach: 7 } } };
    expect(scoreTier(sc([8, 8, 8, 8, 8, 7]), wrongS)).toBe('A');
    const wrongB = { ...RULES, tiers: { ...RULES.tiers, B: { minMean: 5.5 } } };
    expect(scoreTier(sc([6, 6, 6, 6, 6, 5]), wrongB)).toBe('B');
  });

  it('escalated variants never rank above B', () => {
    expect(tierOf(sc([8, 8, 8, 8, 8, 8]), true, RULES)).toBe('B');
    expect(tierOf(sc([7, 7, 7, 7, 7, 6]), true, RULES)).toBe('B');
    expect(tierOf(sc([6, 6, 6, 6, 5, 5]), true, RULES)).toBe('C');
  });
});

describe('owner-approved escalated variants', () => {
  it.each([
    [[7, 7, 7, 7, 7, 6], 'A'], // mean 6.8
    [[8, 8, 8, 8, 8, 8], 'S'],
    [[7, 8, 7, 8, 7, 8], 'S'], // mean 7.5, none below 7
    [[9, 9, 9, 9, 9, 6], 'A'], // mean 8.5 but a 6: not S
    [[6, 7, 6, 7, 6, 7], 'A'], // mean 6.5
    [[6, 6, 6, 6, 6, 7], 'B'], // mean 6.2
    [[6, 6, 6, 6, 5, 5], 'C'], // mean 5.7
  ])('%j -> %s', (v, t) => {
    expect(tierOf(sc(v), true, RULES, true)).toBe(t);
  });
  it('mean 6.8 approved lands in A, unapproved stays B', () => {
    expect(tierOf(sc([7, 7, 7, 7, 7, 6]), true, RULES, true)).toBe('A');
    expect(tierOf(sc([7, 7, 7, 7, 7, 6]), true, RULES, false)).toBe('B');
    expect(tierOf(sc([7, 7, 7, 7, 7, 6]), true, RULES)).toBe('B');
  });
  it('computeTiers reads yes in picks/escalated.yaml at the current hash; no, rework and an old hash do not count', () => {
    const f = fixture();
    const yes = f.k('yes'), no = f.k('no'), old = f.k('old'), plain = f.k('plain');
    const sixEight = [7, 7, 7, 7, 7, 6];
    const hy = f.effect(yes), hn = f.effect(no), ho = f.effect(old, '{"v":2}'), hp = f.effect(plain);
    for (const [k, h] of [[yes, hy], [no, hn], [old, 'oldhash'], [plain, hp]] as const) f.rev(k, h === 'oldhash' ? ho : h, 3, sixEight, BEFORE);
    writeRecord(join(f.root, 'factory/batches/b1.yaml'), { v: 1, batch: 'b1', style: 'toon', created: '2026-12-05T00:00:00Z', branch: 'b1', localFilter: 'on', jobs: [yes, no, old, plain].map((key) => ({ key, cells: [], state: 'escalated', rounds: 3 })) });
    const pick = (key: VariantKey, fxHash: string, verdict: 'yes' | 'no') => ({ effect: key.id, style: key.style, fxHash, verdict, note: 'owner approved on the escalation page 06.12', at: AFTER });
    writeRecord(join(f.root, ESCALATED_PICKS), { v: 1, batch: 'escalated', picker: 'owner', picks: [pick(yes, hy, 'yes'), pick(no, hn, 'no'), pick(old, 'stale-hash', 'yes')] });
    const lib = computeTiers(f.root);
    const t = (key: VariantKey) => lib.entries.find((e) => e.id === key.id)!;
    expect(t(yes)).toMatchObject({ tier: 'A', escalated: true, approved: true });
    expect(t(no)).toMatchObject({ tier: 'B', approved: false });
    expect(t(old)).toMatchObject({ tier: 'B', approved: false });
    expect(t(plain)).toMatchObject({ tier: 'B', approved: false });
  });
});

describe('parseAudit', () => {
  it('reads the audit table rows (audit columns, not the critic ones)', () => {
    const rows = parseAudit('| Variant | Batch | Audit R/V/T/L/S/Tc | Audit mean |\n|---|---|---|---|\n| cast/charge | b010 | 8/7/7/6/8/7 | 7.2 | 7/7/7/7/8/7 | 7.2 (r2) | **KEEP** |\n');
    expect(rows).toEqual([{ id: 'cast/charge', mean: 7.2, scores: sc([8, 7, 7, 6, 8, 7]) }]);
  });
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'factory-tiers-'));
  mkdirSync(join(root, 'tools/factory'), { recursive: true });
  mkdirSync(join(root, 'docs/reports'), { recursive: true });
  writeFileSync(join(root, 'tools/factory/rules.json'), JSON.stringify(rulesJson));
  const k = (n: string, style = 'toon'): VariantKey => ({ id: `projectile/${n}`, style });
  const effect = (key: VariantKey, body = '{}') => {
    const p = join(root, variantPath(key));
    mkdirSync(join(p, '..'), { recursive: true });
    writeFileSync(p, body);
    return fxHash(p);
  };
  const rev = (key: VariantKey, hash: string, round: 1 | 2 | 3, scores: number[], at: string) => {
    const r: Review = { v: 1, key, fxHash: hash, round, critic: 'opus', model: 'm', at, result: result(round, scores, { effect_id: key.id, style: key.style }) };
    writeRecord(join(root, `factory/reviews/${key.id}/${key.style}/round-${round}-opus.json`), r);
  };
  return { root, k, effect, rev };
}

const BEFORE = '2026-12-05T08:00:00Z';
const AFTER = '2026-12-05T20:00:00Z';

describe('computeTiers', () => {
  it('tiers every effect from its latest Opus review, the audit, escalation and overrides', () => {
    const f = fixture();
    const s = f.k('star'), a = f.k('ok'), un = f.k('new'), esc = f.k('stuck'), aud = f.k('audited'), fixed = f.k('fixed'), ov = f.k('owner'), st = f.k('stale');
    f.rev(s, f.effect(s), 1, [6, 6, 6, 6, 6, 6], BEFORE);
    f.rev(s, f.effect(s), 2, [8, 8, 8, 8, 8, 8], AFTER); // latest by time wins
    f.rev(a, f.effect(a), 1, [7, 7, 7, 7, 7, 7], BEFORE);
    f.effect(un);
    f.rev(esc, f.effect(esc), 3, [8, 8, 8, 8, 8, 6], BEFORE);
    f.rev(aud, f.effect(aud), 1, [8, 8, 8, 8, 8, 8], BEFORE); // audit newer -> audit score
    f.rev(fixed, f.effect(fixed, '{"old":1}'), 1, [7, 7, 7, 7, 7, 7], BEFORE);
    f.rev(fixed, f.effect(fixed, '{"new":1}'), 2, [7, 7, 8, 7, 7, 7], AFTER); // fixed after the audit -> audit stale
    f.rev(ov, f.effect(ov), 1, [6, 6, 6, 6, 6, 5], BEFORE);
    f.effect(st, '{"v":1}');
    f.rev(st, 'oldhash', 1, [7, 7, 7, 7, 7, 7], BEFORE);
    writeFileSync(join(f.root, AUDIT_REPORT), ['| projectile/audited | b006 | 6/6/6/6/6/6 | 6.0 |', '| projectile/fixed | b006 | 5/5/5/5/5/5 | 5.0 |'].join('\n'));
    writeRecord(join(f.root, 'factory/batches/b1.yaml'), { v: 1, batch: 'b1', style: 'toon', created: '2026-12-05T00:00:00Z', branch: 'b1', localFilter: 'on', jobs: [{ key: esc, cells: [], state: 'escalated', rounds: 3 }] });
    writeRecord(join(f.root, OVERRIDES), { v: 1, overrides: [{ effect: ov.id, style: 'toon', tier: 'B', note: 'keeps the look', by: 'owner', at: AFTER }] });

    const lib = computeTiers(f.root);
    const t = (key: VariantKey) => lib.entries.find((e) => e.id === key.id && e.style === key.style)!;
    expect(t(s).tier).toBe('S');
    expect(t(a).tier).toBe('A');
    expect(t(un)).toMatchObject({ tier: 'unrated', mean: null, source: null });
    expect(t(esc)).toMatchObject({ tier: 'B', escalated: true });
    expect(t(aud)).toMatchObject({ tier: 'B', source: 'audit', mean: 6 });
    expect(t(fixed)).toMatchObject({ tier: 'A', source: 'opus', mean: 7.2 });
    expect(t(ov)).toMatchObject({ tier: 'B', computed: 'C', override: { by: 'owner', note: 'keeps the look' } });
    expect(t(st)).toMatchObject({ tier: 'A', stale: true });
    expect(lib.counts).toEqual({ S: 1, A: 3, B: 3, C: 0, unrated: 1 });
  });

  it('audit-critic.json counts as the newest Opus score; on the same version the lower of audit and a later review wins', () => {
    const f = fixture();
    const ac = f.k('ac'), same = f.k('same');
    f.rev(ac, f.effect(ac), 3, [6, 6, 6, 6, 6, 6], AFTER);
    writeRecord(join(f.root, `factory/reviews/${ac.id}/toon/audit-critic.json`), { ...result(3, [8, 8, 8, 8, 8, 8]), round: 4 });
    const h = f.effect(same);
    f.rev(same, h, 1, [7, 7, 7, 7, 7, 7], BEFORE);
    f.rev(same, h, 2, [8, 8, 8, 8, 8, 8], AFTER); // re-review of the audited version
    writeFileSync(join(f.root, AUDIT_REPORT), '| projectile/same | b006 | 7/7/7/6/7/7 | 6.8 |\n');
    const lib = computeTiers(f.root);
    expect(lib.entries.find((e) => e.id === ac.id)).toMatchObject({ tier: 'S', source: 'audit-critic', stale: false });
    expect(lib.entries.find((e) => e.id === same.id)).toMatchObject({ tier: 'B', source: 'audit' });
  });

  it('`factory tiers` writes a stable tiers.json and --check catches a stale one', async () => {
    const f = fixture();
    const a = f.k('ok');
    f.rev(a, f.effect(a), 1, [7, 7, 7, 7, 7, 7], BEFORE);
    expect(await run(['--repo', f.root, '--check'])).toBe(1);
    expect(await run(['--repo', f.root])).toBe(0);
    const text = readFileSync(join(f.root, 'tiers.json'), 'utf8');
    expect(text).toBe(tiersJson(computeTiers(f.root), RULES));
    expect(JSON.parse(text).rules.status).toBe('guess');
    expect(await run(['--repo', f.root, '--check'])).toBe(0);
    f.rev(a, fxHash(join(f.root, variantPath(a))), 2, [8, 8, 8, 8, 8, 8], AFTER);
    expect(await run(['--repo', f.root, '--check'])).toBe(1);
  });
});
