import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

/** One generated flipbook atlas: a PNG grid of frames with its .json beside it. */
export interface Flipbook {
  id: string;
  name: string;
  model: string;
  png: string;
  meta: { fps: number; frames: number; cols: number; rows: number; loop?: boolean };
}

export const DEFAULT_ATLAS_ROOT = 'C:\\tavlei-gen\\atlases';

/** Model name from an atlas file name or folder: wan_*, lite_*, or the folder under the atlas root. */
export function modelOf(name: string, folder: string): string {
  if (/^wan/i.test(name) || /wan/i.test(folder)) return 'Wan 2.2';
  if (/^lite/i.test(name) || /kandinsky/i.test(folder)) return 'Kandinsky 6 Lite';
  if (/^pro/i.test(name)) return 'Kandinsky 6 Pro';
  return folder;
}

/** Folders that hold atlases: the atlas root's subfolders, and every docs/reports/<probe>/atlases in main and in worktrees. */
export function atlasDirs(repoRoot: string, atlasRoot: string): string[] {
  const out: string[] = [];
  if (existsSync(atlasRoot)) {
    out.push(atlasRoot);
    for (const d of readdirSync(atlasRoot)) if (statSync(join(atlasRoot, d)).isDirectory()) out.push(join(atlasRoot, d));
  }
  const repos = [repoRoot];
  const wt = join(repoRoot, '.claude', 'worktrees');
  if (existsSync(wt)) for (const d of readdirSync(wt)) if (statSync(join(wt, d)).isDirectory()) repos.push(join(wt, d));
  for (const r of repos) {
    const reports = join(r, 'docs', 'reports');
    if (!existsSync(reports)) continue;
    for (const p of readdirSync(reports)) {
      const a = join(reports, p, 'atlases');
      if (existsSync(a) && statSync(a).isDirectory()) out.push(a);
    }
  }
  return out;
}

/** Every atlas PNG with a valid grid .json beside it; the same file name seen twice (main and a worktree) is listed once. */
export function listFlipbooks(repoRoot: string, atlasRoot: string): Flipbook[] {
  const seen = new Set<string>();
  const out: Flipbook[] = [];
  for (const dir of atlasDirs(repoRoot, atlasRoot)) {
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.png')) continue;
      const name = f.slice(0, -4);
      const metaFile = join(dir, `${name}.json`);
      const folder = dir.split(sep).slice(-3).join('/');
      const model = modelOf(name, folder);
      const id = `${model.replace(/[^A-Za-z0-9]+/g, '-')}--${name}`;
      if (seen.has(id) || !existsSync(metaFile)) continue;
      let meta: Flipbook['meta'];
      try {
        meta = JSON.parse(readFileSync(metaFile, 'utf8'));
      } catch {
        continue;
      }
      if (!(meta.cols > 0 && meta.rows > 0 && meta.frames > 0)) continue;
      seen.add(id);
      out.push({ id, name, model, png: join(dir, f), meta: { fps: meta.fps || 24, frames: meta.frames, cols: meta.cols, rows: meta.rows, loop: !!meta.loop } });
    }
  }
  return out.sort((a, b) => a.model.localeCompare(b.model) || a.name.localeCompare(b.name));
}

/** `/flipbooks` page, `/api/flipbooks` list, `/api/flipbooks/<id>.png` image (only listed files are served). */
export function createFlipbooksHandler(repoRoot: string, atlasRoot = process.env.FLIPBOOK_ATLAS_ROOT || DEFAULT_ATLAS_ROOT) {
  return (req: IncomingMessage, res: ServerResponse, next: () => void): void => {
    const url = new URL(req.url ?? '/', 'http://x');
    if (/^\/flipbooks\/?$/.test(url.pathname)) {
      req.url = '/flipbooks.html';
      return next();
    }
    if (url.pathname === '/api/flipbooks') {
      const list = listFlipbooks(repoRoot, atlasRoot).map(({ png: _png, ...rest }) => rest);
      res.setHeader('content-type', 'application/json');
      res.setHeader('cache-control', 'no-store');
      res.end(JSON.stringify(list));
      return;
    }
    const m = /^\/api\/flipbooks\/([^/]+)\.png$/.exec(url.pathname);
    if (!m) return next();
    const id = decodeURIComponent(m[1]!);
    const hit = listFlipbooks(repoRoot, atlasRoot).find((f) => f.id === id);
    if (!hit) {
      res.statusCode = 404;
      res.end('not found');
      return;
    }
    res.setHeader('content-type', 'image/png');
    res.setHeader('cache-control', 'no-store');
    createReadStream(resolve(hit.png)).pipe(res);
  };
}
