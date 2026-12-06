import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSbsHandler, sbsOptionsFromEnv } from './src/sbs-server';
import { createPickHandler, pickOptionsFromEnv } from './src/pick-server';
import { createFlipbooksHandler } from './src/flipbooks-server';
import { createTiersHandler } from './src/tiers-api';
import { createDecideHandler, decideOutRoot } from './src/decide-server';
import { DECISIONS } from './src/decide-data';
import { listEffects, servable, sourceRoot, worktreeNames, worktreesBase } from './src/listing';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');

const MIME: Record<string, string> = { '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

/** `/api/effects` (the list), `/api/file/<source>/<rel>` (read-only effect and asset files), and a push when files change. */
function galleryApi(): Plugin {
  return {
    name: 'tavlei-gallery-api',
    configureServer(server: ViteDevServer) {
      // The blind side-by-side review page: /sbs, its API under /api/sbs (clips root: SBS_CLIPS_ROOT, votes: SBS_VOTES_FILE).
      const sbs = createSbsHandler(sbsOptionsFromEnv());
      server.middlewares.use((req, res, next) => {
        if (/^\/sbs\/?(\?.*)?$/.test(req.url ?? '')) req.url = '/sbs.html';
        sbs(req, res, next);
      });
      // Generated video flipbooks (Wan, Kandinsky) played on camera-facing particles in a 3D scene: /flipbooks.
      server.middlewares.use(createFlipbooksHandler(root));
      // Quality tiers (S/A/B/C/unrated) of main's effects for the badges and the tier filter: /api/tiers.
      server.middlewares.use(createTiersHandler(root));
      // The owner's look decisions, options side by side: /decide (choices go to picks/decisions.yaml).
      server.middlewares.use(createDecideHandler({ repo: root, outRoot: decideOutRoot(root), picker: process.env.PICKER || '', defs: DECISIONS }));
      // The human pick page: /pick, its API under /api/pick (verdicts go to picks/<PICK_BATCH>.yaml, picker from PICKER).
      const pick = createPickHandler(pickOptionsFromEnv(root));
      server.middlewares.use((req, res, next) => {
        if (/^\/pick\/?(\?.*)?$/.test(req.url ?? '')) req.url = '/pick.html';
        // Escalated effects (PICK_SOURCE=escalated, `npm run pick:escalated`): /escalated, also the start page there.
        if (/^\/escalated\/?(\?.*)?$/.test(req.url ?? '') || (process.env.PICK_SOURCE === 'escalated' && /^\/(\?.*)?$/.test(req.url ?? ''))) req.url = '/escalated.html';
        pick(req, res, next);
      });
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://x');
        if (url.pathname === '/api/effects') {
          res.setHeader('content-type', 'application/json');
          res.setHeader('cache-control', 'no-store');
          res.end(JSON.stringify(listEffects(root)));
          return;
        }
        const m = /^\/api\/file\/([^/]+)\/(.+)$/.exec(url.pathname);
        if (!m) return next();
        let rel: string;
        try {
          rel = decodeURIComponent(m[2]!);
        } catch {
          res.statusCode = 400;
          res.end('bad path');
          return;
        }
        const base = sourceRoot(root, decodeURIComponent(m[1]!));
        const file = base ? servable(base, rel) : null;
        if (!file || !existsSync(file) || !statSync(file).isFile()) {
          res.statusCode = 404;
          res.end('not found');
          return;
        }
        res.setHeader('content-type', MIME[file.slice(file.lastIndexOf('.')).toLowerCase()] ?? 'application/octet-stream');
        res.setHeader('cache-control', 'no-store');
        createReadStream(file).pipe(res);
      });

      // Watch effects of main and of every worktree; the page re-reads the list and reloads what changed.
      const wt = worktreesBase(root);
      const dirs = [join(root, 'effects'), ...worktreeNames(wt.base).map((w) => join(wt.base, '.claude', 'worktrees', w, 'effects'))];
      const watched = dirs.filter((d) => existsSync(d));
      server.watcher.add(watched);
      let timer: NodeJS.Timeout | undefined;
      const changed = (f: string): void => {
        if (!f.endsWith('.fx.json')) return;
        clearTimeout(timer);
        timer = setTimeout(() => server.ws.send({ type: 'custom', event: 'gallery:changed', data: {} }), 150);
      };
      for (const ev of ['add', 'change', 'unlink'] as const) server.watcher.on(ev, changed);
    },
  };
}

export default defineConfig({
  root: here,
  plugins: [galleryApi()],
  // The spec index pulls in node:fs: the browser takes the runtime's browser-safe subset (as the runtime bundle and tools/render do).
  resolve: { dedupe: ['three'], alias: { '@tavlei-fx/spec': resolve(root, 'runtimes/web/src/spec-shim.ts') } },
  server: { port: Number(process.env.GALLERY_PORT) || 4800, strictPort: true, fs: { allow: [root] } },
});
