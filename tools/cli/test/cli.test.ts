import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const bin = fileURLToPath(new URL('../bin/tavlei-fx.mjs', import.meta.url));
const run = (...args: string[]) => {
  const r = spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
};

describe('tavlei-fx CLI', () => {
  it('find --json', () => {
    const r = run('find', 'fireball', '--style', 'toon', '--limit', '2', '--json');
    expect(r.code).toBe(0);
    const j = JSON.parse(r.out);
    expect(j.hits.length).toBeLessThanOrEqual(2);
    expect(j.hits[0].id).toBe('projectile/orb');
  });
  it.each(['0.5', '1.5', '9007199254740992', 'Infinity', '0', '-1'])('rejects invalid --limit %s before searching', (limit) => {
    const r = run('find', 'ice nova', '--limit', limit, '--json');
    expect(r.code).toBe(2);
    expect(r.out).toBe('');
    expect(r.err).toContain('--limit');
    expect(r.err).not.toContain('Did you mean');
    if (limit !== '-1') expect(r.err.trim()).toBe('--limit must be a positive safe integer');
  });
  it('accepts the largest safe integer as a limit', () => {
    const r = run('find', 'ice nova', '--limit', String(Number.MAX_SAFE_INTEGER), '--json');
    expect(r.code).toBe(0);
    expect(JSON.parse(r.out).hits.length).toBeGreaterThan(0);
  });
  it('prints gameplay code for a known event without injecting user text', () => {
    const js = run('find', 'ice ring on landing SECRET_WORD', '--code', 'three');
    expect(js.code).toBe(0);
    expect(js.out).toContain('at: landingPoint');
    expect(js.out).not.toContain('SECRET_WORD');
    const cs = run('find', 'projectile/missile:fire', '--event', 'launch', '--code', 'unity');
    expect(cs.code).toBe(0);
    expect(cs.out).toContain('from: wand, to: target');
    const bad = run('find', 'projectile/missile:fire', '--event', 'flight', '--code', 'unity');
    expect(bad.code).toBe(1);
    expect(bad.out).toBe('');
    expect(bad.err).toContain('Available events: launch');
    const json = run('find', 'aura/wings:fire', '--event', 'jump', '--json');
    expect(json.code).toBe(1);
    expect(JSON.parse(json.out).eventError).toContain('Available events: flight');
    const exact = run('show', 'impact/magic:neutral', '--event', 'hit', '--json');
    expect(JSON.parse(exact.out).examples[0].gameplay.event).toBe('hit');
    expect(run('list', '--event', 'landing').code).toBe(2);
  }, 15000);
  it('binds a unit loop to the moving target and keeps a ground loop fixed', () => {
    const wings = run('find', 'aura/wings:fire', '--style', 'toon', '--code', 'three');
    expect(wings.code).toBe(0);
    expect(wings.out).toContain("fx.loop('aura/wings:fire', target, { style: 'toon' })");
    expect(wings.out).toContain('handle.stop()');
    const hole = run('find', 'vortex/black_hole:void', '--code', 'three');
    expect(hole.code).toBe(0);
    expect(hole.out).toContain("fx.loop('vortex/black_hole:void', [");
  });
  it('prints just the selected engine call and its instructions', () => {
    const cs = run('find', 'огненные крылья', '--code', 'unity', '--style', 'realistic');
    expect(cs.code).toBe(0);
    expect(cs.out).toContain('Fx.Loop("aura/wings", transform, element: "fire", style: "realistic");');
    expect(cs.out).toContain('handle.Stop();');
    expect(cs.out).not.toContain('fx.loop(');
    const js = run('find', 'status/burn:fire', '--code', 'three');
    expect(js.out).toContain("fx.status(target, 'status/burn:fire'");
    expect(js.out).toContain('handle.remove()');
    expect(run('find', 'unknown/effect', '--code', 'unity').code).toBe(1);
    expect(run('find', 'fireball', '--code', 'unknown').code).toBe(2);
    expect(run('find', 'fireball', '--code', 'three', '--json').code).toBe(2);
  }, 15000);
  it('find prints text', () => {
    const r = run('find', 'ice nova');
    expect(r.code).toBe(0);
    expect(r.out).toContain('nova/ring');
  });
  it('show', () => {
    const r = run('show', 'projectile/orb:fire');
    expect(r.code).toBe(0);
    expect(r.out).toContain('projectile/orb');
  });
  it('list --role', () => {
    const r = run('list', '--role', 'nova');
    expect(r.code).toBe(0);
    expect(r.out).toContain('nova/ring');
  });
  it('error path: unknown id prints Did you mean and exits 1', () => {
    const r = run('show', 'projectle/orb');
    expect(r.code).toBe(1);
    expect(r.err).toContain('Did you mean: projectile/orb');
  });
  it('shows authored elements even when their intensity is not cataloged', () => {
    const r = run('show', 'weather/rain');
    expect(r.code).toBe(0);
    expect(r.out).toContain('neutral toon');
    expect(r.out.match(/water toon/g)).toHaveLength(1);
  });
});
