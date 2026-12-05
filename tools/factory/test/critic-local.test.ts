import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { filterBatch } from '../src/commands/critic-local';
import { jevCritique, loadJevCfg } from '../src/critic-jev';
import { loadLocalCfg, localCritique, type LocalCfg } from '../src/critic-local';
import { BatchManifest, Review, readRecord, writeRecord } from '../src/records';
import { repoRoot } from '../src/repo';
import { criticPaths, renderCriticBrief } from '../src/critic';
import { fakeServer, fixture, png } from './critic-backends-helpers';
import { key, result, GOOD, BAD } from './helpers';

const closers: (() => Promise<void>)[] = [];
afterEach(async () => { while (closers.length) await closers.pop()!(); });
async function serve(h: Parameters<typeof fakeServer>[0]) { const s = await fakeServer(h); closers.push(s.close); return s; }

const chat = (content: string) => ({ choices: [{ message: { content } }] });
const cfgFor = (url: string): LocalCfg => ({ ...loadLocalCfg(repoRoot()), endpoint: `${url}/v1`, model: 'test-vlm' });
const input = (f: ReturnType<typeof fixture>) => ({ key, round: 1 as const, darkSheet: f.darkSheet, lightSheet: f.lightSheet });

describe('local critic', () => {
  it('valid answer -> Review with critic local; request has both sheets as images, rubric and style guide', async () => {
    const f = fixture();
    const s = await serve(() => [200, chat(JSON.stringify(result(1, GOOD)))]);
    const r = await localCritique(input(f), cfgFor(s.url), { root: f.root });
    expect(r).toMatchObject({ critic: 'local', model: 'test-vlm', round: 1, key });
    expect(r.result).toMatchObject({ verdict: 'pass' });
    const req = s.seen[0]!;
    expect(req.url).toBe('/v1/chat/completions');
    const parts = req.body.messages[0].content;
    expect(parts.filter((p: any) => p.type === 'image_url')).toHaveLength(2);
    expect(parts[0].text).toContain('Critic rubric');
    expect(parts[0].text).toContain('flat bands');
  });

  it('accepts a ```json fence around the answer', async () => {
    const f = fixture();
    const s = await serve(() => [200, chat('```json\n' + JSON.stringify(result(1, GOOD)) + '\n```')]);
    expect((await localCritique(input(f), cfgFor(s.url), { root: f.root })).result).toHaveProperty('verdict', 'pass');
  });

  it('non-JSON twice -> error, never pass (one retry)', async () => {
    const f = fixture();
    const s = await serve(() => [200, chat('I think it looks good!')]);
    const r = await localCritique(input(f), cfgFor(s.url), { root: f.root });
    expect(r.result).toHaveProperty('error');
    expect(s.seen).toHaveLength(2);
  });

  it('non-JSON once then valid -> Review', async () => {
    const f = fixture();
    const s = await serve((_, n) => [200, chat(n === 1 ? 'oops' : JSON.stringify(result(1, GOOD)))]);
    expect((await localCritique(input(f), cfgFor(s.url), { root: f.root })).result).toHaveProperty('verdict', 'pass');
  });

  it('score 12 -> error', async () => {
    const f = fixture();
    const bad = result(1, GOOD) as any;
    bad.scores.readability = 12;
    const s = await serve(() => [200, chat(JSON.stringify(bad))]);
    expect((await localCritique(input(f), cfgFor(s.url), { root: f.root })).result).toHaveProperty('error');
  });

  it('endpoint refused -> "local critic not running at <endpoint>" and what to do', async () => {
    const f = fixture();
    const r = await localCritique(input(f), { ...cfgFor('http://127.0.0.1:1') }, { root: f.root });
    expect((r.result as { error: string }).error).toMatch(/local critic not running at http:\/\/127\.0\.0\.1:1\/v1/);
    expect((r.result as { error: string }).error).toMatch(/Start it, or stop the local LLM first if the GPU is full/i);
  });

  it('model null -> error naming R1', async () => {
    const f = fixture();
    const r = await localCritique(input(f), { ...cfgFor('http://127.0.0.1:1'), model: null }, { root: f.root });
    expect((r.result as { error: string }).error).toMatch(/R1/);
  });

  it('applies the filter rule to the verdict (a model "pass" with a criterion <= 3 is revise)', async () => {
    const f = fixture();
    const sneaky = result(1, [8, 8, 8, 8, 8, 3], { verdict: 'pass', fixes: [] });
    const s = await serve(() => [200, chat(JSON.stringify(sneaky))]);
    const r = await localCritique(input(f), cfgFor(s.url), { root: f.root });
    expect(r.result).toMatchObject({ verdict: 'revise' });
  });
});

describe('factory critic-local <batch> --backend', () => {
  function batchRoot() {
    const f = fixture();
    const m: BatchManifest = { v: 1, batch: 'b1', style: 'toon', created: 'x', branch: 'b1', localFilter: 'on', jobs: [{ key, cells: [], state: 'critic', rounds: 0 }] };
    writeRecord(join(f.root, 'factory/batches/b1.yaml'), m);
    writeRecord(join(f.root, 'tools/factory/rules.json'), JSON.parse(readFileSync(join(repoRoot(), 'tools/factory/rules.json'), 'utf8')));
    const p = criticPaths('b1', key, f.root);
    mkdirSync(dirname(join(f.root, p.darkSheet)), { recursive: true });
    mkdirSync(dirname(join(f.root, p.lightSheet)), { recursive: true });
    png(join(f.root, p.darkSheet), 300, 300);
    png(join(f.root, p.lightSheet), 300, 300);
    return f;
  }
  const jevAnswer = (level: number) => {
    const a: Record<string, unknown> = {};
    for (const c of ['readability', 'value_colour', 'timing_weight', 'layering_richness', 'style_fidelity', 'technical']) a[`score_${c}`] = { type: 'score', score: level, probabilities: { [String(level)]: 1 }, confidence: 1 };
    return { answers: { ...a, ...Object.fromEntries(['toon_bands', 'toon_hard_edges', 'toon_smoke_flat', 'toon_no_gradient_core', 'toon_scale_pop', 'all_primary_brightest', 'light_bg_ok'].map((id) => [`check_${id}`, { type: 'noul', noul: 0.8 }])) }, usage: { input_tokens: 5, output_tokens: 0, cost: 0.001 } };
  };

  it('writes round-1-jev.json, hands a pass to Opus (job stays in critic) and never overwrites', async () => {
    const f = batchRoot();
    const s = await serve(() => [200, jevAnswer(7)]);
    const cfg = { ...loadJevCfg(repoRoot()), endpoint: `${s.url}/api/alpha/decisions`, questionSet: 'rubric-v1' };
    const crit = (i: any) => jevCritique(i, cfg, { root: f.root, env: f.env });
    const lines = await filterBatch(f.root, 'b1', 'jev', crit);
    expect(lines.join('\n')).toMatch(/handed to the Opus critic/);
    const path = join(f.root, 'factory/reviews/projectile/fireball/toon/round-1-jev.json');
    expect(readRecord(path, Review).critic).toBe('jev');
    expect(readRecord(join(f.root, 'factory/batches/b1.yaml'), BatchManifest).jobs[0]!.state).toBe('critic');
    await filterBatch(f.root, 'b1', 'jev', crit);
    expect(s.seen).toHaveLength(1); // second run: review exists, no new call
    // the local filter of the same round writes its own file, no collision
    const ls = await serve(() => [200, chat(JSON.stringify(result(1, GOOD)))]);
    await filterBatch(f.root, 'b1', 'local', (i) => localCritique(i, cfgFor(ls.url), { root: f.root }));
    expect(existsSync(join(f.root, 'factory/reviews/projectile/fireball/toon/round-1-local.json'))).toBe(true);
    expect(existsSync(path)).toBe(true);
  });

  it('a revise sends the job back to the author; the retry cap hands it to Opus; an error review changes nothing', async () => {
    const f = batchRoot();
    const mp = join(f.root, 'factory/batches/b1.yaml');
    const bad = jevAnswer(1); // rubric 2 everywhere
    const s = await serve(() => [200, bad]);
    const cfg = { ...loadJevCfg(repoRoot()), endpoint: `${s.url}/api/alpha/decisions`, questionSet: 'rubric-v1' };
    const crit = (i: any) => jevCritique(i, cfg, { root: f.root, env: f.env });
    await filterBatch(f.root, 'b1', 'jev', crit);
    let m = readRecord(mp, BatchManifest);
    expect(m.jobs[0]).toMatchObject({ state: 'briefed', rounds: 0, filterRejects: 1 }); // a filter reject uses no Opus round
    // the retry cap (guess 5): the 5th reject hands the job to Opus instead of back to the author
    m.jobs[0]!.state = 'critic';
    m.jobs[0]!.filterRejects = 4;
    writeRecord(mp, m);
    rmSync(join(f.root, 'factory/reviews/projectile/fireball/toon/round-1-jev.json'));
    await filterBatch(f.root, 'b1', 'jev', crit);
    m = readRecord(mp, BatchManifest);
    expect(m.jobs[0]).toMatchObject({ state: 'critic', rounds: 0, filterRejects: 5 }); // never escalated by a filter
    const calls = s.seen.length;
    rmSync(join(f.root, 'factory/reviews/projectile/fireball/toon/round-1-jev.json'));
    await filterBatch(f.root, 'b1', 'jev', crit);
    expect(s.seen.length).toBe(calls); // capped: no more filtering this round
    // fresh batch: an unreachable server leaves the job in critic with an error record
    const g = batchRoot();
    const dead = (i: any) => jevCritique(i, { ...cfg, endpoint: 'http://127.0.0.1:1/x' }, { root: g.root, env: g.env, retryDelayMs: 1 });
    const out = await filterBatch(g.root, 'b1', 'jev', dead);
    expect(out.join('\n')).toMatch(/error/);
    expect(readRecord(join(g.root, 'factory/batches/b1.yaml'), BatchManifest).jobs[0]!.state).toBe('critic');
    void BAD;
  });
  it('judges every element of the variant, records the worst one, and the brief lists them all', async () => {
    const f = batchRoot();
    const p = criticPaths('b1', key, f.root);
    for (const sheet of [p.darkSheet, p.lightSheet]) {
      const fire = sheet.replace('/neutral/', '/fire/');
      mkdirSync(dirname(join(f.root, fire)), { recursive: true });
      png(join(f.root, fire), 300, 300);
    }
    const seenElements: (string | undefined)[] = [];
    const crit = async (i: any) => {
      seenElements.push(i.element);
      const s = await serve(() => [200, jevAnswer(i.element === 'fire' ? 2 : 7)]);
      const cfg = { ...loadJevCfg(repoRoot()), endpoint: `${s.url}/api/alpha/decisions`, questionSet: 'rubric-v1' };
      return jevCritique(i, cfg, { root: f.root, env: f.env });
    };
    await filterBatch(f.root, 'b1', 'jev', crit);
    expect(seenElements.sort()).toEqual(['fire', 'neutral']);
    const r = readRecord(join(f.root, 'factory/reviews/projectile/fireball/toon/round-1-jev.json'), Review);
    expect(r.result).toMatchObject({ verdict: 'revise' }); // the fire element is bad, neutral is good
    expect((r.result as { notes: string }).notes).toMatch(/Judged 2 elements.*worst, fire/);
    const brief = renderCriticBrief(key, 1, criticPaths('b1', key, f.root), repoRoot());
    expect(brief).toContain('/fire/sheet.png');
    expect(brief).toContain('/neutral/sheet.png');
  });

  it('negative control: one element -> one critique call and no "Judged" note', async () => {
    const f = batchRoot();
    let calls = 0;
    const s = await serve(() => [200, jevAnswer(7)]);
    const cfg = { ...loadJevCfg(repoRoot()), endpoint: `${s.url}/api/alpha/decisions`, questionSet: 'rubric-v1' };
    await filterBatch(f.root, 'b1', 'jev', (i) => { calls++; return jevCritique(i, cfg, { root: f.root, env: f.env }); });
    expect(calls).toBe(1);
    const r = readRecord(join(f.root, 'factory/reviews/projectile/fireball/toon/round-1-jev.json'), Review);
    expect((r.result as { notes: string }).notes).not.toMatch(/Judged/);
  });
});

describe('only catalog-cell elements gate a job', () => {
  it('isInfoElement: neutral is informational unless it is a catalog cell', async () => {
    const { isInfoElement } = await import('../src/critic');
    expect(isInfoElement('neutral', ['a/b:fire:toon:basic'])).toBe(true);
    expect(isInfoElement('fire', ['a/b:fire:toon:basic'])).toBe(false);
    expect(isInfoElement('neutral', ['a/b:neutral:toon:basic', 'a/b:fire:toon:basic'])).toBe(false); // negative control
    expect(isInfoElement('neutral', [])).toBe(false);
  });
  it('the filter never judges the info element; the Opus brief marks it information only', async () => {
    const { renderCriticBrief } = await import('../src/critic');
    const f = fixture();
    for (const el of ['fire', 'neutral']) {
      const d = join(f.root, `out/factory/b1/web/${key.id}/${key.style}/${el}`);
      mkdirSync(join(d, 'light'), { recursive: true });
      png(join(d, 'sheet.png'), 300, 300);
      png(join(d, 'light/sheet.png'), 300, 300);
    }
    const mp = join(f.root, 'factory/batches/b1.yaml');
    writeRecord(mp, { v: 1, batch: 'b1', style: 'toon', created: 'x', branch: 'b1', localFilter: 'on', jobs: [{ key, cells: [`${key.id}:fire:toon:basic`], state: 'critic', rounds: 0 }] });
    writeRecord(join(f.root, 'tools/factory/rules.json'), JSON.parse(readFileSync(join(repoRoot(), 'tools/factory/rules.json'), 'utf8')));
    const seen: (string | undefined)[] = [];
    await filterBatch(f.root, 'b1', 'jev', async (i) => { seen.push(i.element); return { v: 1, key: i.key, fxHash: 'h', round: i.round, critic: 'jev', model: 'm', at: 'n', result: result(1, GOOD) } as never; });
    expect(seen).toEqual(['fire']);
    const p = criticPaths('b1', key, f.root, [`${key.id}:fire:toon:basic`]);
    expect(renderCriticBrief(key, 1, p, repoRoot()).split(String.fromCharCode(10)).find((l) => l.startsWith('- neutral'))).toContain('information only');
    expect(renderCriticBrief(key, 1, criticPaths('b1', key, f.root, [`${key.id}:neutral:toon:basic`]), repoRoot())).not.toMatch(/information only/);
  });
});
