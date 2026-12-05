import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PNG } from 'pngjs';

const root = resolve(__dirname, '../../..');
const renderDir = resolve(__dirname, '..');
const tsx = resolve(root, 'node_modules/tsx/dist/cli.mjs');

function listing(dir: string, rel = ''): string[] {
  return readdirSync(join(dir, rel), { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? listing(dir, join(rel, e.name)) : [join(rel, e.name).replaceAll('\\', '/')]))
    .sort();
}

function renderAll(out: string, only: string, ...extra: string[]): void {
  execFileSync(process.execPath, [tsx, 'src/all.ts', '--engine', 'web', '--out', out, '--only', only, ...extra], {
    cwd: renderDir,
    env: { ...process.env, INIT_CWD: root },
    stdio: 'pipe',
  });
}

const STAGE1 = [
  ...Array.from({ length: 12 }, (_, i) => `frame_${String(i).padStart(2, '0')}.png`),
  'sheet.png', 'anim.gif', 'events.json', 'counts.json', 'metrics.json',
].sort();

let tmp: string;
beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), 'fx-checks-'));
  renderAll(join(tmp, 'plain'), 'projectile/orb');
  renderAll(join(tmp, 'checks'), 'projectile/orb', '--checks');
  renderAll(join(tmp, 'loop-checks'), 'environment_loop/torch', '--checks');
}, 600_000);
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe('render --checks passes', () => {
  it('--checks writes light/ with 12 frames whose corner pixel is the light background', () => {
    const dir = join(tmp, 'checks/projectile/orb/toon/fire/light');
    const names = listing(dir);
    expect(names).toEqual([...Array.from({ length: 12 }, (_, i) => `frame_${String(i).padStart(2, '0')}.png`), 'sheet.png'].sort());
    const rig = JSON.parse(readFileSync(join(root, 'spec/render-rig.json'), 'utf8'));
    const want = [1, 3, 5].map((k) => parseInt(rig.lightBackground.slice(k, k + 2), 16));
    for (const n of names.filter((x) => x.startsWith('frame_'))) {
      const p = PNG.sync.read(readFileSync(join(dir, n)));
      [0, 1, 2].forEach((c) => expect(Math.abs(p.data[c]! - want[c]!), `${n} channel ${c}`).toBeLessThanOrEqual(1));
    }
  });

  it('seam/ exists for environment_loop/torch and not for projectile/orb', () => {
    const torch = join(tmp, 'loop-checks/environment_loop/torch/toon/fire/seam');
    expect(listing(torch)).toEqual(['a.png', 'b.png']);
    expect(PNG.sync.read(readFileSync(join(torch, 'a.png'))).width).toBe(512);
    expect(listing(join(tmp, 'checks/projectile/orb/toon/fire'))).not.toContain('seam/a.png');
    expect(listing(join(tmp, 'checks/projectile/orb/toon/fire')).some((n) => n.startsWith('seam/'))).toBe(false);
  });

  it('without --checks the dir listing equals the stage 1 listing (regression control)', () => {
    for (const el of ['fire', 'ice', 'neutral']) expect(listing(join(tmp, 'plain/projectile/orb/toon', el))).toEqual(STAGE1);
  });

  it('--checks keeps every stage 1 file byte-identical to the run without it', () => {
    for (const n of STAGE1) {
      const a = readFileSync(join(tmp, 'plain/projectile/orb/toon/fire', n));
      const b = readFileSync(join(tmp, 'checks/projectile/orb/toon/fire', n));
      expect(a.equals(b), n).toBe(true);
    }
  });
});
