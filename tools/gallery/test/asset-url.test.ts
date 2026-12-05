// The web runtime's `{ file }` URLs under Vite (the gallery, examples/vite): Vite rewrites
// `new URL(`../assets/${file}`, import.meta.url)` into a one-level glob, so nested asset paths
// (textures/flipbooks/<model>/<name>.png) became "undefined" and every file texture failed to load in the gallery.
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { describe, expect, it } from 'vitest';

const web = fileURLToPath(new URL('../../../runtimes/web', import.meta.url));

describe('assetUrl under Vite', () => {
  it('is not rewritten into a static glob (nested asset paths resolve at runtime)', async () => {
    const server = await createServer({ root: web, configFile: false, logLevel: 'silent', server: { middlewareMode: true } });
    try {
      const out = await server.transformRequest('/src/textures.ts');
      const line = out!.code.split('\n').find((l) => l.includes('../assets/'));
      expect(line).toBeDefined();
      expect(line).not.toMatch(/Object\.assign|import\.meta\.glob|__vite_glob/);
    } finally {
      await server.close();
    }
  }, 60_000);
});
