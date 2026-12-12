import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, it } from 'vitest';
import { checkEffects } from '../src/build';

const effects = fileURLToPath(new URL('../../effects', import.meta.url));

// Run this small subset independently on each supported Node/CPU. The full build checks all effects.
it('keeps fixed layouts byte-stable and rejects a one-ULP edit', { timeout: 60_000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'fx-layout-'));
  try {
    const ids = [
      'death/melt', 'explosion/airburst', 'explosion/gas', 'explosion/mine', 'explosion/underwater',
      'impact/pierce', 'impact/ricochet', 'spawn/drop_pod', 'status/focus', 'weather/fog', 'world_ui/waypoint', 'zone/caltrops',
    ];
    for (const id of ids) {
      const base = join(effects, id, id === 'weather/fog' ? 'realistic.fx' : 'toon.fx');
      const target = join(dir, id.replace('/', '-') + '.fx');
      writeFileSync(target + '.ts', `export { default } from ${JSON.stringify(pathToFileURL(base + '.ts').href)};`);
      copyFileSync(base + '.json', target + '.json');
    }
    const gas = join(dir, 'explosion-gas.fx.json');
    const original = readFileSync(gas, 'utf8');
    // A second copy recreates the exact Windows drift in one velocity component.
    const edited = original.replace('-0.3826834323650896', '-0.38268343236508967');
    expect(edited).not.toBe(original);
    copyFileSync(join(dir, 'explosion-gas.fx.ts'), join(dir, 'edited.fx.ts'));
    writeFileSync(join(dir, 'edited.fx.json'), edited);
    expect(checkEffects(dir)).toEqual(['edited.fx.json: stale, run npm run fx:build']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
