import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// The fireball is procedural. Add only the file textures used by ?effect=blizzard.
// Resolve from the installed package for both npm links and tarballs.
const manifest = import.meta.resolve('tavlei-fx/package.json');
const textures = ['frost_flake', 'frost_shard'].map(name => {
  const fileName = `assets/textures/toon/${name}.png`;
  return { fileName, source: readFileSync(new URL(fileName, manifest)) };
});

export default defineConfig({
  // No client-side routes: missing PNGs should get a 404 instead of index.html.
  appType: 'mpa',
  // A linked local package would otherwise ship a second copy of three.
  resolve: { dedupe: ['three'] },
  plugins: [{
    name: 'example-fx-textures',
    configureServer(server) {
      // Dev URLs are relative to the runtime module, which Vite may prebundle.
      // Serve only the explicit files above. Never map a request path to disk.
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0];
        const texture = textures.find(t => path?.endsWith('/' + t.fileName));
        if (!texture) return next();
        res.setHeader('Content-Type', 'image/png');
        res.end(texture.source);
      });
    },
    generateBundle() {
      // The runtime resolves ../assets from its JS chunk. Vite mounts dist under base.
      for (const texture of textures) this.emitFile({ type: 'asset', ...texture });
    },
  }],
});
