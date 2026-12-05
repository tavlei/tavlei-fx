import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, type Runner } from '../src/render';
import { isSingleAnchor, placementFor } from '../src/view';

const root = resolve(__dirname, '../../..');
const rig = JSON.parse(readFileSync(join(root, 'spec/render-rig.json'), 'utf8'));
const lib = resolve(__dirname, 'fixtures');

const fxOf = (anchors: string[], extra: Record<string, unknown> = {}, emitterExtra: Record<string, unknown> = {}) => ({
  taxonomy: { lifecycle: 'one_shot' },
  emitters: anchors.map((anchor, i) => ({ id: `e${i}`, anchor, ...emitterExtra })),
  ...extra,
});

describe('one-shot placement (pure)', () => {
  it('single-anchor one-shots (all source or all target, no aim) are centred on the ground; from/to ones keep the span', () => {
    expect(isSingleAnchor(fxOf(['source', 'source']))).toBe(true);
    expect(isSingleAnchor(fxOf(['target']))).toBe(true);
    expect(isSingleAnchor(fxOf(['source', 'target']))).toBe(false); // beam / slash: spans from to
    expect(isSingleAnchor(fxOf(['projectile', 'target']))).toBe(false); // projectile: travels from to
    expect(isSingleAnchor(fxOf(['target'], {}, { aim: true }))).toBe(false); // aim needs the from to direction
    const single = placementFor(fxOf(['source']), rig);
    expect(single.from).toEqual(single.to);
    expect(single.from[0]).toBe(0); // centred
    expect(single.from[1]).toBe(0); // on the ground plane (rig.ground.y)
    expect(single.from[1]).toBe(rig.ground.y);
    expect(single.from[2]).toBe(0);
    expect(placementFor(fxOf(['source', 'target']), rig)).toEqual({ from: rig.from, to: rig.to });
    expect(rig.from[0]).toBeLessThan(0); // the span the from/to effects keep
    expect(rig.to[0]).toBeGreaterThan(0);
  });

  it('loop and compound effects keep playing at the rig point', () => {
    const loop = { ...fxOf(['source']), taxonomy: { lifecycle: 'loop' } };
    expect(placementFor(loop, rig)).toEqual({ from: rig.point, to: rig.point });
  });

  it('the published effects: which placements change (single-anchor one-shots only)', () => {
    const changed: string[] = [];
    for (const dir of readdirSync(join(root, 'effects'), { recursive: true }) as string[]) {
      if (!dir.endsWith('.fx.json')) continue;
      const fx = JSON.parse(readFileSync(join(root, 'effects', dir), 'utf8'));
      const p = placementFor(fx, rig);
      if (fx.taxonomy.lifecycle === 'one_shot' && p.from[0] === 0) changed.push(dir.split(sep).join('/'));
    }
    // pillar, orb, arc span from to; the factory's single-anchor one-shots play centred on the ground
    expect(changed.sort()).toEqual([
      'death/dissolve_out/toon.fx.json',
      'explosion/magic/toon.fx.json',
      'explosion/small/toon.fx.json',
      'impact/critical/toon.fx.json',
      'impact/magic/toon.fx.json',
      'impact/spark/toon.fx.json',
      'spawn/dissolve_in/toon.fx.json',
    ]);
  });
});

describe('one-shot placement (render)', () => {
  let runner: Runner;
  let tmp: string;
  beforeAll(async () => {
    runner = await createRunner();
    tmp = mkdtempSync(join(tmpdir(), 'rig-place-'));
  }, 120_000);
  afterAll(async () => {
    await runner.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  // A bright blob at the source anchor, lingering the whole effect: where the rig puts the anchor shows in the frame.
  const blob = (anchor: string) => ({
    fxir: '1.0', id: 'test/blob', style: 'toon',
    taxonomy: { role: 'impact', attach: ['world'], lifecycle: 'one_shot', intensity: 'medium', perf: 'light' },
    duration: 1, seed: 1,
    phases: [{ name: 'impact', start: 0, end: 1 }],
    motion: { kind: 'none' }, defaultElement: 'neutral', elements: { neutral: { gradients: {} } },
    emitters: [{
      id: 'blob', phase: 'impact', anchor, loop: false, maxParticles: 2, lifetime: 1, speed: 0, size: 0.6,
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    }],
  });

  const centroid = (png: Buffer) => {
    const p = PNG.sync.read(png);
    let n = 0, sx = 0, sy = 0;
    for (let y = 0; y < p.height; y++)
      for (let x = 0; x < p.width; x++) {
        const v = p.data[(y * p.width + x) * 4]!;
        if (v > 0x40) (n++, (sx += x), (sy += y));
      }
    return { n, x: sx / n, y: sy / n };
  };

  it('a single-anchor impact is drawn centred horizontally and low in the frame (on the ground), a from/to anchor is not moved', async () => {
    const single = join(tmp, 'single.fx.json');
    writeFileSync(single, JSON.stringify(blob('source')));
    const c = centroid((await runner.run({ fxPath: single, seed: 1 })).frames[5]!);
    expect(c.n).toBeGreaterThan(100);
    expect(Math.abs(c.x - 256)).toBeLessThan(4); // x = 0 (was 1.4 left of centre)
    // ground y = 0 is below the look-at height (1): lower than the frame centre by about 1/6 of the frame height
    expect(c.y).toBeGreaterThan(256 + 40);
  }, 240_000);

  it('a source + target one-shot keeps its anchors at from and to', async () => {
    const both = blob('source') as { emitters: Record<string, unknown>[] };
    both.emitters.push({ ...both.emitters[0]!, id: 'blob2', anchor: 'target' });
    const p = join(tmp, 'span.fx.json');
    writeFileSync(p, JSON.stringify(both));
    const c = centroid((await runner.run({ fxPath: p, seed: 1 })).frames[5]!);
    expect(c.x).toBeCloseTo(256, -1); // symmetric about the centre: left and right blobs (from at -1, to at 1)
    const png = PNG.sync.read((await runner.run({ fxPath: p, seed: 1 })).frames[5]!);
    const at = (x: number, y: number) => png.data[(y * png.width + x) * 4]!;
    expect(at(256, 256)).toBeLessThan(0x20); // nothing in the middle
    void lib;
  }, 240_000);
});
