import { fileURLToPath } from 'node:url';
import { defineConfig } from 'tsup';

// `@tavlei-fx/spec` is private and its index pulls in node:fs: the bundle takes the browser-safe subset instead.
const specShim = fileURLToPath(new URL('./src/spec-shim.ts', import.meta.url));

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  target: 'es2022',
  platform: 'browser',
  // three and three.quarks stay external (peer / dependency); everything else, spec included, is bundled.
  external: ['three', /^three\//, 'three.quarks', /^three\.quarks\//],
  noExternal: ['@tavlei-fx/spec'],
  esbuildOptions(o) {
    o.alias = { '@tavlei-fx/spec': specShim };
  },
  // Resolve only the browser-safe spec. Broad DTS resolution also embeds Zod's CommonJS runtime.
  dts: { compilerOptions: { paths: { '@tavlei-fx/spec': [specShim] } } },
});
