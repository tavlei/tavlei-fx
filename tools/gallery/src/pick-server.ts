import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { Pick, PickFile, readRecord, writeRecord } from '../../factory/src/records';
import { fxHash, variantPath } from '../../factory/src/repo';
import { applyVerdict, isFile, pickCandidates } from './pick-core';
import { escalatedList } from './escalated-core';

export interface PickOptions {
  repo: string;
  /**
   * Render root in the factory layout (tools/factory/src/layout.ts): `<outRoot>/web/<id>/<style>/<element>/{sheet.png,anim.gif}`,
   * `<outRoot>/unity/...`. Default out/factory/parity (the parity lane renders both engines there); a batch root
   * out/factory/<batch> works too (web only).
   */
  outRoot: string;
  /** Batch name = `picks/<batch>.yaml`. */
  batch: string;
  /** Who is picking (`PICKER` env, set by whoever O2 names). */
  picker: string;
  /** `critic` (default): critic-passed variants waiting for a human. `escalated`: jobs the factory escalated after 3 Opus rounds. */
  source?: 'critic' | 'escalated';
}

export function pickOptionsFromEnv(repo: string, env: NodeJS.ProcessEnv = process.env): PickOptions {
  const source = env.PICK_SOURCE === 'escalated' ? 'escalated' : 'critic';
  const defRoot = source === 'escalated' ? join(repo, 'out', 'escalated') : join(repo, 'out', 'factory', 'parity');
  return { repo, outRoot: env.PICK_OUT_ROOT ? resolve(env.PICK_OUT_ROOT) : defRoot, batch: env.PICK_BATCH || (source === 'escalated' ? 'escalated' : 'manual'), picker: env.PICKER || '', source };
}

const MIME: Record<string, string> = { '.png': 'image/png', '.gif': 'image/gif', '.mp4': 'video/mp4' };
const json = (res: ServerResponse, code: number, body: unknown): void => {
  res.statusCode = code;
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(body));
};
const readBody = (req: IncomingMessage): Promise<string> =>
  new Promise((ok, fail) => {
    let s = '';
    req.on('data', (d: Buffer) => {
      s += d.toString('utf8');
      if (s.length > 20000) fail(new Error('too big'));
    });
    req.on('end', () => ok(s));
    req.on('error', fail);
  });

/** Sends a png/gif/mp4 under `root` (404 outside it), with byte ranges: Safari (iPhone) plays an mp4 only when the server answers them. */
export function sendMedia(req: IncomingMessage, res: ServerResponse, root: string, rel: string): void {
  const abs = resolve(root, rel);
  const ext = abs.slice(abs.lastIndexOf('.')).toLowerCase();
  if (!abs.startsWith(resolve(root) + sep) || !MIME[ext] || !isFile(abs)) {
    res.statusCode = 404;
    return void res.end('not found');
  }
  res.setHeader('content-type', MIME[ext]!);
  res.setHeader('cache-control', 'no-store');
  res.setHeader('accept-ranges', 'bytes');
  const size = statSync(abs).size;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end || start >= size) {
      res.statusCode = 416;
      res.setHeader('content-range', `bytes */${size}`);
      return void res.end();
    }
    res.statusCode = 206;
    res.setHeader('content-range', `bytes ${start}-${end}/${size}`);
    res.setHeader('content-length', String(end - start + 1));
    return void createReadStream(abs, { start, end }).pipe(res);
  }
  res.setHeader('content-length', String(size));
  return void createReadStream(abs).pipe(res);
}

/** `/api/pick/list` (candidates + counts), `/api/pick/verdict` (POST), `/api/pick/media/<rel>` (png/gif under outRoot). */
export function createPickHandler(opts: PickOptions): (req: IncomingMessage, res: ServerResponse, next: () => void) => void {
  const file = join(opts.repo, 'picks', `${opts.batch}.yaml`);
  return (req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://x');
    const p = url.pathname;
    if (!p.startsWith('/api/pick/')) return next();

    if (p === '/api/pick/list') {
      const source = opts.source ?? 'critic';
      const candidates = source === 'escalated' ? escalatedList(opts.repo, opts.outRoot, opts.batch) : pickCandidates(opts.repo, opts.outRoot);
      return json(res, 200, { source, batch: opts.batch, picker: opts.picker, candidates });
    }

    const media = /^\/api\/pick\/media\/(.+)$/.exec(p);
    if (media) {
      let rel: string;
      try {
        rel = decodeURIComponent(media[1]!);
      } catch {
        return json(res, 400, { error: 'bad path' });
      }
      return sendMedia(req, res, opts.outRoot, rel);
    }

    if (p === '/api/pick/verdict' && req.method === 'POST') {
      readBody(req)
        .then((raw) => {
          let b: { effect?: unknown; style?: unknown; fxHash?: unknown; verdict?: unknown; note?: unknown };
          try {
            b = JSON.parse(raw) as typeof b;
          } catch {
            return json(res, 400, { error: 'bad json' });
          }
          if (!opts.picker) return json(res, 400, { error: 'picker not set; what to do: start the page with PICKER=<name>' });
          if (typeof b.effect !== 'string' || typeof b.style !== 'string' || typeof b.fxHash !== 'string') return json(res, 400, { error: 'effect, style and fxHash are required' });
          if (b.verdict !== 'yes' && b.verdict !== 'no' && b.verdict !== 'rework') return json(res, 400, { error: 'bad verdict' });
          const note = typeof b.note === 'string' ? b.note.trim().slice(0, 1000) : '';
          if (b.verdict === 'rework' && !note) return json(res, 400, { error: 'note required' });
          const fx = join(opts.repo, variantPath({ id: b.effect, style: b.style }));
          if (!/^[\w-]+\/[\w-]+$/.test(b.effect) || !/^[\w-]+$/.test(b.style) || !existsSync(fx)) return json(res, 404, { error: 'unknown effect' });
          if (fxHash(fx) !== b.fxHash) return json(res, 409, { error: 'effect changed since the page loaded; what to do: reload the page' });
          const parsed = Pick.safeParse({ effect: b.effect, style: b.style, fxHash: b.fxHash, verdict: b.verdict, ...(note ? { note } : {}), at: new Date().toISOString() });
          if (!parsed.success) return json(res, 400, { error: parsed.error.issues[0]!.message });
          const cur: PickFile = existsSync(file) ? readRecord(file, PickFile) : { v: 1, batch: opts.batch, picker: opts.picker, picks: [] };
          const next2 = applyVerdict({ ...cur, picker: opts.picker }, parsed.data);
          writeRecord(file, next2);
          json(res, 200, { ok: true, picks: next2.picks.length });
        })
        .catch((e: Error) => json(res, 400, { error: e.message }));
      return;
    }
    res.statusCode = 404;
    res.end('not found');
  };
}
