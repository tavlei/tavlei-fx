import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { defineConfig, searchForWorkspaceRoot } from 'vite';

const requireFromDemo = createRequire(import.meta.url);
const assets = resolve(dirname(requireFromDemo.resolve('tavlei-fx/package.json')), 'assets');
const textures = ['pillar_solid', 'bolt_a_out', 'bolt_a_body', 'bolt_a_core', 'bolt_b_out', 'bolt_b_body', 'bolt_b_core'];

export default defineConfig({
  // The linked package and the arena must share a single copy of three.
  resolve: { dedupe: ['three'] },
  server: { fs: { allow: [searchForWorkspaceRoot(process.cwd()), assets] } },
  plugins: [{
    name: 'arena-file-textures',
    apply: 'build',
    buildStart() {
      // The runtime resolves file textures relative to its module. Only ship the masks used here.
      for (const texture of textures) {
        const fileName = 'textures/toon/' + texture + '.png';
        this.emitFile({ type: 'asset', fileName: 'assets/' + fileName, source: readFileSync(resolve(assets, fileName)) });
      }
    },
  }],
});
