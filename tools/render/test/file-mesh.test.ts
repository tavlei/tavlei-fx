import { expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { PNG } from 'pngjs';
import { createRunner } from '../src/render';

it('renders the asymmetric file mesh on frame zero, twice, and fails on a missing asset', async () => {
  const root = mkdtempSync(join(tmpdir(), 'tavlei-mesh-'));
  const runner = await createRunner();
  try {
    const fxPath = join(root, 'test.fx.json');
    const path = 'meshes/triangle.mesh.json';
    const fx = {
      fxir: '1.0',
      id: 'aoe/triangle',
      style: 'realistic',
      duration: 1,
      seed: 15,
      taxonomy: { role: 'aoe', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
      phases: [{ name: 'impact', start: 0, end: 1 }],
      motion: { kind: 'none' },
      defaultElement: 'fire',
      elements: { fire: { gradients: {} } },
      emitters: [
        {
          id: 'blade',
          phase: 'impact',
          anchor: 'target',
          space: 'world',
          loop: false,
          rate: 0,
          bursts: [{ time: 0, count: 1 }],
          maxParticles: 4,
          lifetime: 1,
          size: 1,
          speed: 0,
          shape: { type: 'point' },
          colorOverLifetime: [{ t: 0, color: '#ffeecc', a: 1 }],
          render: {
            mode: 'mesh',
            mesh: { file: path },
            texture: 'disc',
            cull: 'none',
            intensity: 1,
            blend: 'alpha',
          },
        },
      ],
    };
    writeFileSync(fxPath, JSON.stringify(fx));
    mkdirSync(join(root, 'meshes'));
    // All geometry is to the right of centre. The previous temporary quad extended into the left half.
    writeFileSync(
      join(root, path),
      JSON.stringify({
        positions: [0.21, 0.13, 0, 1.35, 0.13, 0, 0.7, 1.71, 0],
        normals: [0, 0, 1, 0, 0, 1, 0, 0, 1],
        uvs: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
        indices: [0, 1, 2],
      }),
    );
    const run = () => runner.run({ fxPath, seed: 15, size: [144, 144], assetRoot: root });
    const a = await run();
    const b = await run();
    expect(a.frames[0]!.equals(b.frames[0]!)).toBe(true);
    const { width, data } = PNG.sync.read(a.frames[0]!);
    let left = 0,
      right = 0;
    for (let i = 0; i < data.length; i += 4)
      if (data[i]! > 120) {
        if ((i / 4) % width < width / 2) left++;
        else right++;
      }
    expect(left).toBe(0);
    expect(right).toBeGreaterThan(225);
    rmSync(join(root, path));
    await expect(run()).rejects.toThrow(/triangle.mesh.json/);
  } finally {
    await runner.close();
    rmSync(root, { force: true, recursive: true });
  }
}, 90000);
