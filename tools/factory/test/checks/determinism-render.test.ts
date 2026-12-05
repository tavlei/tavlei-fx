// Real renders (headless Chromium, WebGL path, small): the same seed twice is byte-identical, seed 2 differs (negative control).
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { checkDeterminism } from '../../src/checks/determinism';
import { repoRoot } from '../../src/repo';
import { createRunner } from '../../../render/src/render';
import { writeOutputs } from '../../../render/src/output';

const tmp = mkdtempSync(join(tmpdir(), 'factory-det-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe('determinism on real renders', () => {
  it('seed 1 twice identical, seed 2 differs', async () => {
    const runner = await createRunner();
    try {
      const fxPath = join(repoRoot(), 'effects/projectile/orb/toon.fx.json');
      for (const [name, seed] of [['s1a', 1], ['s1b', 1], ['s2', 2]] as const) {
        const run = await runner.run({ fxPath, seed });
        writeOutputs(join(tmp, name), run.frames);
      }
    } finally {
      await runner.close();
    }
    expect(checkDeterminism(join(tmp, 's1a'), join(tmp, 's1b')).status).toBe('pass');
    expect(checkDeterminism(join(tmp, 's1a'), join(tmp, 's2')).status).toBe('fail');
  }, 180_000);
});
