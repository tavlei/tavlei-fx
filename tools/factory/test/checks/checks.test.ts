import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { checkBounds } from '../../src/checks/bounds';
import { checkBudget } from '../../src/checks/budget';
import { checkDeterminism } from '../../src/checks/determinism';
import { checkPhases } from '../../src/checks/phases';
import { checkSchema } from '../../src/checks/schema';
import { checkSeam } from '../../src/checks/seam';
import { checkSilhouette } from '../../src/checks/silhouette';
import { loadChecksRules, runChecks } from '../../src/checks';
import { CheckReport, readRecord } from '../../src/records';
import { repoRoot } from '../../src/repo';
import { centered, DARK, LIGHT, png, writeFrames } from './util';

const tmp = mkdtempSync(join(tmpdir(), 'factory-checks-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));
const root = repoRoot();
const rules = loadChecksRules(root);
const orb = join(root, 'effects/projectile/orb/toon.fx.json');
const orbFx = JSON.parse(readFileSync(orb, 'utf8'));
let n = 0;
const fresh = () => join(tmp, `d${n++}`);

describe('schema', () => {
  it('passes a valid effect', () => expect(checkSchema(orbFx).status).toBe('pass'));
  it('fails an invalid one with the validator errors verbatim', () => {
    const r = checkSchema({ ...orbFx, duration: 'long' });
    expect(r.status).toBe('fail');
    expect(r.detail).toContain('duration');
  });
});

describe('budget', () => {
  const write = (m: object) => { const d = fresh(); mkdirSync(d); writeFileSync(join(d, 'metrics.json'), JSON.stringify(m)); return d; };
  it('within the tier passes', () => expect(checkBudget(write({ peakParticles: 100, drawCalls: 3, overdraw: 1 }), 'pc', 'a/b/toon').status).toBe('pass'));
  it('over the tier fails and names the metric', () => {
    const r = checkBudget(write({ peakParticles: 5000, drawCalls: 3, overdraw: 1 }), 'pc', 'a/b/toon');
    expect(r.status).toBe('fail');
    expect(r.detail).toContain('peakParticles 5000 > 2000');
  });
  it('a tier with no budget is n/a', () => expect(checkBudget(write({ peakParticles: 1, drawCalls: 1, overdraw: 1 }), 'handheld', 'a/b/toon').status).toBe('n/a'));
});

describe('phases', () => {
  const ev = (events: object[]) => { const d = fresh(); mkdirSync(d); writeFileSync(join(d, 'events.json'), JSON.stringify(events)); return d; };
  const oneShot = { taxonomy: { lifecycle: 'one_shot' }, phases: [{ name: 'travel' }, { name: 'impact' }] };
  const phases = [{ kind: 'phase', step: 0, phase: 'travel' }, { kind: 'phase', step: 9, phase: 'impact' }];
  it('one-shot with travel/impact and exactly one hit passes', () =>
    expect(checkPhases(ev([...phases, { kind: 'hit', step: 9 }]), oneShot).status).toBe('pass'));
  it('one-shot without a hit fails', () => expect(checkPhases(ev(phases), oneShot).detail).toContain('got 0'));
  it('one-shot with two hits fails', () =>
    expect(checkPhases(ev([...phases, { kind: 'hit', step: 9 }, { kind: 'hit', step: 10 }]), oneShot).status).toBe('fail'));
  it('a phase missing from events.json fails and is named', () => {
    const r = checkPhases(ev([phases[0]!, { kind: 'hit', step: 9 }]), oneShot);
    expect(r.status).toBe('fail');
    expect(r.detail).toContain('impact');
  });
  it('compound without hit: pass with hit n/a', () => {
    const r = checkPhases(ev([{ kind: 'phase', step: 0, phase: 'loop' }, { kind: 'phase', step: 5, phase: 'proc' }]), {
      taxonomy: { lifecycle: 'compound' }, phases: [{ name: 'loop' }, { name: 'proc' }],
    });
    expect(r.status).toBe('pass');
    expect(r.detail).toContain('hit n/a');
  });
});

describe('determinism', () => {
  const a = fresh(), b = fresh(), c = fresh();
  writeFrames(a, [centered(DARK, 20), centered(DARK, 24)]);
  writeFrames(b, [centered(DARK, 20), centered(DARK, 24)]);
  writeFrames(c, [centered(DARK, 20), centered(DARK, 26)]);
  it('identical frames pass', () => expect(checkDeterminism(a, b).status).toBe('pass'));
  it('one differing frame fails and names it', () => {
    const r = checkDeterminism(a, c);
    expect(r.status).toBe('fail');
    expect(r.detail).toContain('frame_01.png');
  });
  it('no rerun dir is n/a', () => expect(checkDeterminism(a).status).toBe('n/a'));
});

describe('seam', () => {
  const seam = (x: Buffer, y: Buffer) => { const d = fresh(); mkdirSync(join(d, 'seam'), { recursive: true }); writeFileSync(join(d, 'seam/a.png'), x); writeFileSync(join(d, 'seam/b.png'), y); return d; };
  it('same frame twice passes', () => expect(checkSeam(seam(centered(DARK), centered(DARK)), 'loop', rules.seam, DARK).status).toBe('pass'));
  it('a frame that jumps fails', () =>
    expect(checkSeam(seam(centered(DARK, 30), png(DARK, [0, 0, 12, 12], '#3366ff')), 'loop', rules.seam, DARK).status).toBe('fail'));
  it('one-shot -> seam n/a', () => expect(checkSeam(fresh(), 'one_shot', rules.seam, DARK).status).toBe('n/a'));
  it('loop with no seam files fails with what to do', () => expect(checkSeam(fresh(), 'loop', rules.seam, DARK).detail).toContain('--checks'));
});

describe('bounds', () => {
  it('a centred effect passes', () => { const d = fresh(); writeFrames(d, [centered(DARK), centered(DARK, 30)]); expect(checkBounds(d, DARK, 2, 25).status).toBe('pass'); });
  it('a pixel on the edge fails and names the frame', () => {
    const d = fresh();
    writeFrames(d, [centered(DARK), png(DARK, [0, 30, 3, 34])]);
    const r = checkBounds(d, DARK, 2, 25);
    expect(r.status).toBe('fail');
    expect(r.detail).toContain('frame_01.png');
  });
});

describe('bounds exemption for screen-filling and ambient effects', () => {
  const full = () => png(DARK, [0, 0, 64, 64]);
  const run = (tax: object) => {
    const base = fresh();
    const fxPath = join(base, 'x', 'y', 'toon.fx.json');
    mkdirSync(join(base, 'x', 'y'), { recursive: true });
    writeFileSync(fxPath, JSON.stringify({ ...orbFx, taxonomy: { ...orbFx.taxonomy, ...tax } }));
    const d = join(base, 'out');
    writeFrames(d, [full()]);
    return runChecks(d, fxPath, { root }).results.find((r) => r.name === 'bounds')!;
  };
  it('control: an ordinary effect that fills the frame fails bounds', () => expect(run({}).status).toBe('fail'));
  it('attach "screen" is n/a with the reason', () => {
    const r = run({ attach: ['screen'] });
    expect(r.status).toBe('n/a');
    expect(r.detail).toContain('screen');
  });
  it('role "weather" is n/a with the reason', () => {
    const r = run({ role: 'weather' });
    expect(r.status).toBe('n/a');
    expect(r.detail).toContain('weather');
  });
});

describe('silhouette', () => {
  const alpha = { emitters: [{ render: { blend: 'alpha' } }] };
  const o = { dark: DARK, light: LIGHT, ratio: rules.silhouetteLightRatio, delta: rules.nonBackgroundDelta };
  const pair = (darkF: Buffer, lightF: Buffer) => { const d = fresh(); writeFrames(d, [darkF]); writeFrames(join(d, 'light'), [lightF]); return d; };
  it('visible on light too passes', () => expect(checkSilhouette(pair(centered(DARK, 30), centered(LIGHT, 30, '#aa2200')), alpha, o).status).toBe('pass'));
  it('vanishing on light fails', () => expect(checkSilhouette(pair(centered(DARK, 30), centered(LIGHT, 30, '#e6e6ea')), alpha, o).status).toBe('fail'));
  it('additive-only is n/a with the reason', () => {
    const r = checkSilhouette(pair(centered(DARK, 30), centered(LIGHT, 30, '#e6e6ea')), { emitters: [{ render: { blend: 'additive' } }] }, o);
    expect(r.status).toBe('n/a');
    expect(r.detail).toBe('additive-only fades on white; rubric criterion 1 judges it');
  });
});

describe('runChecks', () => {
  it('check.json validates as CheckReport and a clean fixture passes everything applicable', () => {
    const d = join(fresh(), 'fire');
    writeFrames(d, [centered(DARK), centered(DARK, 30)]);
    writeFrames(join(d, 'light'), [centered(LIGHT), centered(LIGHT, 30, '#aa2200')]);
    writeFileSync(join(d, 'metrics.json'), JSON.stringify({ peakParticles: 10, drawCalls: 2, overdraw: 1 }));
    writeFileSync(join(d, 'events.json'), JSON.stringify([
      ...orbFx.phases.map((p: { name: string }, i: number) => ({ kind: 'phase', step: i, phase: p.name })),
      { kind: 'hit', step: 5 },
    ]));
    const rerun = fresh();
    writeFrames(rerun, [centered(DARK), centered(DARK, 30)]);
    const report = runChecks(d, orb, { rerunDir: rerun, root });
    const path = join(d, 'check.json');
    writeFileSync(path, JSON.stringify(report));
    const back = readRecord(path, CheckReport);
    expect(back.key).toEqual({ id: 'projectile/orb', style: 'toon' });
    expect(back.element).toBe('fire');
    expect(back.results.map((r) => r.name)).toEqual(['schema', 'budget', 'phases', 'determinism', 'seam', 'bounds', 'silhouette']);
    expect(back.results.filter((r) => r.status === 'fail')).toEqual([]);
    expect(back.results.find((r) => r.name === 'seam')!.status).toBe('n/a');
  });
});
