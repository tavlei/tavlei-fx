import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { criticPaths } from '../src/critic';
import { escalation, writeEscalation } from '../src/escalate';
import { BAD, key, review } from './helpers';

describe('escalation', () => {
  const paths = criticPaths('b1', key);
  const rs = [review(1, 'opus', BAD), review(2, 'opus', [5, 6, 7, 7, 7, 8]), review(3, 'opus', [4, 7, 7, 7, 7, 7])];
  it('effect body lists scores of every round and the sheet paths', () => {
    const e = escalation('effect', { key, reviews: rs, paths });
    expect(e.title).toContain('projectile/fireball');
    for (const r of rs) expect(e.body).toContain(`round ${r.round}`);
    expect(e.body).toContain('readability 4');
    expect(e.body).toContain('mean 6.5');
    expect(e.body).toContain(paths.darkSheet);
    expect(e.body).toContain(paths.lightSheet);
    expect(e.body).toMatch(/рубрик/);
    expect(e.body).toMatch(/гайд стиля/);
    expect(e.files).toEqual(expect.arrayContaining([paths.darkSheet, paths.lightSheet, paths.gif]));
  });
  it('batch body gives the pass rate and the three options', () => {
    const e = escalation('batch', {
      batch: 'b1', style: 'toon', gate: { passRate: 0.4, stop: true, finished: 10, passed: 4, escalated: [key] }, failed: [key],
    });
    expect(e.body).toContain('4 of 10');
    expect(e.body).toContain(key.id);
    expect(e.title).toContain('b1');
  });
  it('writeEscalation writes out/factory/inbox/<name>.json and does not call a bin when unset', () => {
    const root = mkdtempSync(join(tmpdir(), 'fx-t8-'));
    const e = escalation('effect', { key, reviews: rs, paths });
    const p = writeEscalation(root, 'e1', e, { env: {} });
    expect(p).toBe('out/factory/inbox/e1.json');
    expect(JSON.parse(readFileSync(join(root, p), 'utf8')).title).toBe(e.title);
  });
  it('calls "$STUDIO_INBOX_BIN add <file>" when set', () => {
    const root = mkdtempSync(join(tmpdir(), 'fx-t8-'));
    const calls: string[][] = [];
    writeEscalation(root, 'e2', escalation('effect', { key, reviews: rs, paths }), {
      env: { STUDIO_INBOX_BIN: 'inbox-bin' },
      exec: (bin, args) => { calls.push([bin, ...args]); },
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]!.slice(0, 2)).toEqual(['inbox-bin', 'add']);
    expect(calls[0]![2]).toMatch(/inbox[\\/]e2\.json$/);
  });
});
