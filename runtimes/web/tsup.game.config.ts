import { fileURLToPath } from 'node:url';
import { defineConfig } from 'tsup';

// Separate declaration rollup keeps loader and batching types out of the gameplay API.
const shim = fileURLToPath(new URL('./src/spec-shim.ts', import.meta.url));
export default defineConfig({
  entry: ['src/game.ts'],
  format: ['esm'],
  clean: false,
  dts: { only: true, compilerOptions: { paths: { '@tavlei-fx/spec': [shim] } } },
});
