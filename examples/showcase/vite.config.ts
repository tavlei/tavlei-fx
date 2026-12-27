import { createRequire } from 'node:module';
import { dirname, resolve, sep } from 'node:path';
import { readdirSync, readFile, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const requireFromDemo = createRequire(import.meta.url);
const root = resolve(dirname(requireFromDemo.resolve('tavlei-fx/package.json')), 'assets');
// The arena can select any effect. Keep nested flipbook paths and exclude provenance and FXIR.
const textures = new Map(
  readdirSync(root, { recursive: true, encoding: 'utf8' })
    .map(file => file.split(sep).join('/'))
    .filter(file => /^(?:textures\/[\w/-]+\.png|meshes\/[\w/-]+\.mesh\.json)$/.test(file))
    .sort()
    .map(file => ['assets/' + file, resolve(root, file)] as const),
);

export default defineConfig({
  // The linked package and the arena must share a single copy of three.
  resolve: { dedupe: ['three'] },
  appType: 'mpa', // A missing texture must be a 404, never an HTML fallback.
  plugins: [{
    name: 'arena-file-textures',
    configureServer(server) {
      // Dev URLs are relative to the runtime module (linked or prebundled). Resolve only known files.
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0] ?? '';
        const start = Math.max(path.lastIndexOf('/assets/textures/'), path.lastIndexOf('/assets/meshes/'));
        if (start < 0) return next();
        const file = textures.get(path.slice(start + 1));
        if (!file) {
          res.writeHead(404).end();
          return;
        }
        readFile(file, (error, data) => {
          if (error) return next(error);
          res.setHeader('Content-Type', file.endsWith('.mesh.json') ? 'application/json' : 'image/png');
          res.end(data);
        });
      });
    },
    generateBundle() {
      // The runtime resolves ../assets from its JS chunk. Vite mounts the output under base.
      for (const [fileName, file] of textures) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync(file) });
      }
    },
  }],
});
