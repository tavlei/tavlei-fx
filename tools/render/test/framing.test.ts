import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, type Runner } from '../src/render';
import { cameraFor, FRAMING_MARGIN_PX, framingFaults, projectPx, RIG_VIEWS } from '../src/view';

const rig = JSON.parse(readFileSync(resolve(__dirname, '../../../spec/render-rig.json'), 'utf8'));

describe('from/to framing (pure)', () => {
  it('projects the look-at point to the frame centre and +x to the right', () => {
    const c = projectPx(rig, cameraFor(rig, 'side'), rig.camera.lookAt);
    expect(c.x).toBeCloseTo(256, 6);
    expect(c.y).toBeCloseTo(256, 6);
    expect(projectPx(rig, cameraFor(rig, 'side'), [1, 1, 0]).x).toBeGreaterThan(256);
  });

  it(`from and to sit at least ${FRAMING_MARGIN_PX} px (guess) inside the frame in every view, so the impact has room`, () => {
    for (const v of RIG_VIEWS) expect(framingFaults(rig, cameraFor(rig, v)), v).toEqual([]);
  });

  it('negative control: the old span (x = +-1.4) puts the impact too near the edge and fails', () => {
    const old = { ...rig, from: [-1.4, 1, 0], to: [1.4, 1, 0] };
    expect(framingFaults(old, cameraFor(old, 'side')).join('\n')).toMatch(/to .* px from the right edge/);
  });

  it('single-anchor and loop placement are untouched by the from/to framing', () => {
    expect(rig.singleAnchor).toEqual([0, 0, 0]);
    expect(rig.point).toEqual([0, 1, 0]);
  });
});

describe('from/to framing (render)', () => {
  let runner: Runner;
  let tmp: string;
  beforeAll(async () => {
    runner = await createRunner();
    tmp = mkdtempSync(join(tmpdir(), 'rig-frame-'));
  }, 120_000);
  afterAll(async () => {
    await runner.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('the target blob is drawn where projectPx says, inside the margin', async () => {
    const fx = {
      fxir: '1.0', id: 'test/blob', style: 'toon',
      taxonomy: { role: 'impact', attach: ['world'], lifecycle: 'one_shot', intensity: 'medium', perf: 'light' },
      duration: 1, seed: 1, phases: [{ name: 'impact', start: 0, end: 1 }],
      motion: { kind: 'none' }, defaultElement: 'neutral', elements: { neutral: { gradients: {} } },
      emitters: ['source', 'target'].map((anchor) => ({
        id: anchor, phase: 'impact', anchor, loop: false, maxParticles: 2, lifetime: 1, speed: 0, size: 0.3,
        rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
        colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }],
        render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
      })),
    };
    const p = join(tmp, 'span.fx.json');
    writeFileSync(p, JSON.stringify(fx));
    const png = PNG.sync.read((await runner.run({ fxPath: p, seed: 1 })).frames[5]!);
    let n = 0, sx = 0;
    for (let y = 0; y < png.height; y++)
      for (let x = 256; x < png.width; x++) if (png.data[(y * png.width + x) * 4]! > 0x80) (n++, (sx += x));
    expect(n).toBeGreaterThan(50);
    const want = projectPx(rig, cameraFor(rig, 'side'), rig.to).x;
    expect(Math.abs(sx / n - want)).toBeLessThan(3);
    expect(512 - sx / n).toBeGreaterThanOrEqual(FRAMING_MARGIN_PX);
  }, 240_000);
});
