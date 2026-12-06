import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, renderRun, type RunOutput, type Runner } from '../src/render';
import { writeRun } from '../src/output';
import { listJobs, withSeeds } from '../src/set';

const fixtures = resolve(__dirname, '../../../spec/test/fixtures');
const loopPath = join(fixtures, 'loop-min.json');
const compoundPath = join(fixtures, 'compound-min.json');
const orbPath = resolve(__dirname, '../../../effects/projectile/orb/toon.fx.json');

let tmp: string;
let loop: RunOutput;
let compound: RunOutput;
let unlit: RunOutput;
let unlitPath: string;

beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), 'rig-v1-'));
  const fx = JSON.parse(readFileSync(compoundPath, 'utf8'));
  delete fx.lights;
  unlitPath = join(tmp, 'compound-unlit.json');
  writeFileSync(unlitPath, JSON.stringify(fx));
  const runner: Runner = await createRunner();
  try {
    loop = await runner.run({ fxPath: loopPath, seed: 1 });
    compound = await runner.run({ fxPath: compoundPath, seed: 1 });
    unlit = await runner.run({ fxPath: unlitPath, seed: 1 });
  } finally {
    await runner.close();
  }
}, 240_000);

const pixel = (png: Buffer, x: number, y: number) => {
  const p = PNG.sync.read(png);
  const i = (y * p.width + x) * 4;
  return [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!];
};

describe('rig v1', () => {
  it('loop fixture renders 12 frames with stop at loop.end and events include done', () => {
    expect(loop.frames).toHaveLength(12);
    // loop.end = 1.3 s = step 78: stop is requested after that step, the outro comes out of the next one
    expect(loop.events).toContainEqual({ kind: 'phase', phase: 'outro', step: 79 });
    const done = loop.events.filter((e) => e.kind === 'done');
    expect(done).toHaveLength(1);
    expect(loop.events[loop.events.length - 1]).toEqual(done[0]);
    expect(loop.events[0]).toEqual({ kind: 'phase', phase: 'intro', step: 0 });
  });

  it('compound fixture fires proc at step 0', () => {
    expect(compound.events).toContainEqual({ kind: 'phase', phase: 'proc', step: 0 });
    expect(compound.events.some((e) => e.kind === 'done')).toBe(true);
  });

  it('ground appears only when the effect has lights', () => {
    // the ground under the rig point (light range 2 reaches it); the flames are higher up
    const [x, y] = [256, 370];
    const bg = 0x10;
    const lit = compound.frames.map((f) => pixel(f, x, y)[0]!);
    const dark = unlit.frames.map((f) => pixel(f, x, y)[0]!);
    expect(Math.max(...lit)).toBeGreaterThan(bg + 3);
    expect(Math.max(...dark)).toBeLessThanOrEqual(bg + 1);
  });

  it('metrics.json peakParticles equals the max of counts.json', () => {
    for (const run of [loop, compound]) {
      const max = Math.max(...run.counts.frames.map((f) => f.particles));
      expect(run.metrics.peakParticles).toBe(max);
      expect(max).toBeGreaterThan(0);
      expect(run.metrics.drawCalls).toBeGreaterThan(0);
      expect(run.metrics.overdraw).toBeGreaterThan(0);
    }
    const dir = join(tmp, 'written');
    writeRun(dir, loop);
    const counts = JSON.parse(readFileSync(join(dir, 'counts.json'), 'utf8'));
    const metrics = JSON.parse(readFileSync(join(dir, 'metrics.json'), 'utf8'));
    expect(metrics.peakParticles).toBe(Math.max(...counts.frames.map((f: { particles: number }) => f.particles)));
  });
});

describe('render:all set and renderers', () => {
  it('lists default element, overrides and the neutral fallback for each authored variant', () => {
    const jobs = listJobs(resolve(__dirname, '../../../effects'), 'projectile/orb');
    expect(jobs.map((j) => j.rel).sort()).toEqual([
      'projectile/orb/realistic/lightning',
      'projectile/orb/realistic/neutral',
      'projectile/orb/toon/fire',
      'projectile/orb/toon/ice',
      'projectile/orb/toon/neutral',
    ]);
  });

  it('--seeds N expands each job to seeds 1..N in <rel>/seed-<s> (the parity seed set)', () => {
    const jobs = withSeeds(listJobs(resolve(__dirname, '../../../effects'), 'projectile/orb').filter((j) => j.element === 'fire'), 3);
    expect(jobs.map((j) => [j.seed, j.rel])).toEqual([
      [1, 'projectile/orb/toon/fire/seed-1'],
      [2, 'projectile/orb/toon/fire/seed-2'],
      [3, 'projectile/orb/toon/fire/seed-3'],
    ]);
    expect(() => withSeeds(jobs, 0)).toThrow();
  });

  it('--renderer webgpu renders the same dir layout as webgl', async () => {
    const files = async (kind: 'webgl' | 'webgpu') => {
      const dir = join(tmp, `orb-${kind}`);
      writeRun(dir, await renderRun({ fxPath: orbPath, element: 'fire', seed: 1, renderer: kind }));
      return ['frame_00.png', 'frame_11.png', 'sheet.png', 'anim.gif', 'events.json', 'counts.json', 'metrics.json'].filter((f) =>
        existsSync(join(dir, f)),
      );
    };
    const a = await files('webgl');
    const b = await files('webgpu');
    expect(a).toHaveLength(7);
    expect(b).toEqual(a);
    const ev = JSON.parse(readFileSync(join(tmp, 'orb-webgpu', 'events.json'), 'utf8'));
    expect(ev).toContainEqual({ kind: 'hit', step: 66 });
  }, 240_000);
});

afterAll(() => {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});
