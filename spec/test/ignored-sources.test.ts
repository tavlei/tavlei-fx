import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repo = fileURLToPath(new URL('../..', import.meta.url));

// An effect id like teleport/out matched the root "out/" rule, and its sources never reached main.
const ignored = (path: string) =>
  spawnSync('git', ['check-ignore', '-q', '--no-index', path], { cwd: repo }).status === 0;

describe('.gitignore never hides effect files', () => {
  it.each([
    'effects/teleport/out/toon.fx.ts',
    'effects/teleport/out/toon.fx.json',
    'factory/reviews/teleport/out/toon/round-1-opus.json',
    'runtimes/unity/Runtime/Resources/TavleiFx/Effects/teleport/out/toon.fx.json',
    'effects/aura/bin/toon.fx.ts',
    'effects/aura/obj/toon.fx.ts',
  ])('%s is tracked-able', (path) => {
    expect(ignored(path)).toBe(false);
  });

  it('build output folders stay ignored (negative control)', () => {
    expect(ignored('out/factory/b001-toon/x.png')).toBe(true);
    expect(ignored('runtimes/web/assets/Effects/x.fx.json')).toBe(true);
  });
});
