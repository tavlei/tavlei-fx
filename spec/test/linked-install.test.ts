import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const script = fileURLToPath(new URL('../../scripts/linked-install.cjs', import.meta.url));
const linked = (cwd: string) => spawnSync(process.execPath, [script], { cwd }).status === 0;

// npm ci through node_modules links that point into another checkout wiped main's packages (esbuild).
describe('scripts/linked-install.cjs', () => {
  it('is false for a plain install with in-checkout workspace links', () => {
    const root = mkdtempSync(join(tmpdir(), 'li-'));
    mkdirSync(join(root, 'pkg'));
    mkdirSync(join(root, 'node_modules', '@scope'), { recursive: true });
    symlinkSync(join(root, 'pkg'), join(root, 'node_modules', '@scope', 'pkg'), 'junction');
    expect(linked(root)).toBe(false);
  });

  it('is true when a package links outside the checkout', () => {
    const other = mkdtempSync(join(tmpdir(), 'li-main-'));
    const root = mkdtempSync(join(tmpdir(), 'li-wt-'));
    mkdirSync(join(root, 'node_modules'));
    symlinkSync(other, join(root, 'node_modules', 'esbuild'), 'junction');
    expect(linked(root)).toBe(true);
  });

  it('is true when node_modules itself is a link', () => {
    const other = mkdtempSync(join(tmpdir(), 'li-main-'));
    const root = mkdtempSync(join(tmpdir(), 'li-wt-'));
    symlinkSync(other, join(root, 'node_modules'), 'junction');
    expect(linked(root)).toBe(true);
  });
});
