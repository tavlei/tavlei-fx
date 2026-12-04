import { appendFileSync, createReadStream, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomBytes } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { aggregate, buildPairs, listClips, orient, parseVotes, pickPair, pairKey, safeClipPath, VERDICTS, type Clip, type Verdict, type Vote } from './sbs-core';

export const DEFAULT_CLIPS_ROOT = 'C:\\tavlei-gen\\clips';
export const DEFAULT_VOTES_FILE = 'C:\\tavlei-gen\\sbs\\votes.jsonl';

export interface SbsOptions {
  clipsRoot: string;
  votesFile: string;
  rng?: () => number;
}

/** Reads the roots from the environment (`SBS_CLIPS_ROOT`, `SBS_VOTES_FILE`), with the studio defaults. */
export function sbsOptionsFromEnv(env: NodeJS.ProcessEnv = process.env): SbsOptions {
  return { clipsRoot: env.SBS_CLIPS_ROOT || DEFAULT_CLIPS_ROOT, votesFile: env.SBS_VOTES_FILE || DEFAULT_VOTES_FILE };
}

interface Pending {
  left: Clip;
  right: Clip;
  key: string;
}

const json = (res: ServerResponse, code: number, body: unknown): void => {
  res.statusCode = code;
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(body));
};

function readVotes(file: string): Vote[] {
  return existsSync(file) ? parseVotes(readFileSync(file, 'utf8')) : [];
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((ok, fail) => {
    let s = '';
    req.on('data', (d: Buffer) => {
      s += d.toString('utf8');
      if (s.length > 20000) fail(new Error('too big'));
    });
    req.on('end', () => ok(s));
    req.on('error', fail);
  });
}

function sendVideo(req: IncomingMessage, res: ServerResponse, file: string): void {
  const size = statSync(file).size;
  res.setHeader('content-type', 'video/mp4');
  res.setHeader('accept-ranges', 'bytes');
  res.setHeader('cache-control', 'no-store');
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (m && (m[1] || m[2])) {
    const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start > end || start >= size) {
      res.statusCode = 416;
      res.setHeader('content-range', `bytes */${size}`);
      res.end();
      return;
    }
    res.statusCode = 206;
    res.setHeader('content-range', `bytes ${start}-${end}/${size}`);
    res.setHeader('content-length', end - start + 1);
    createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.setHeader('content-length', size);
  createReadStream(file).pipe(res);
}

/** `/api/sbs/next`, `/api/sbs/vote` (POST), `/api/sbs/totals`, `/api/sbs/clip/<token>/<side>`. Names stay server-side until a vote. */
export function createSbsHandler(opts: SbsOptions): (req: IncomingMessage, res: ServerResponse, next: () => void) => void {
  const rng = opts.rng ?? Math.random;
  const pending = new Map<string, Pending>();
  let last: string | undefined;

  return (req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://x');
    const p = url.pathname;
    if (!p.startsWith('/api/sbs/')) return next();

    if (p === '/api/sbs/next') {
      const pairs = buildPairs(listClips(opts.clipsRoot));
      const pair = pickPair(pairs, readVotes(opts.votesFile), rng, last);
      if (!pair) return json(res, 200, { pair: null, clips: listClips(opts.clipsRoot).length });
      last = pairKey(pair);
      const o = orient(pair, rng);
      const token = randomBytes(8).toString('hex');
      pending.set(token, { ...o, key: last });
      if (pending.size > 200) pending.delete(pending.keys().next().value as string);
      return json(res, 200, { pair: { token, promptId: pair.promptId, prompt: o.left.prompt || o.right.prompt, left: `/api/sbs/clip/${token}/left`, right: `/api/sbs/clip/${token}/right` }, total: pairs.length });
    }

    const clip = /^\/api\/sbs\/clip\/([0-9a-f]+)\/(left|right)$/.exec(p);
    if (clip) {
      const pe = pending.get(clip[1]!);
      const c = pe?.[clip[2] as 'left' | 'right'];
      const file = c ? safeClipPath(opts.clipsRoot, c.rel) : null;
      if (!file || !existsSync(file) || !statSync(file).isFile()) {
        res.statusCode = 404;
        return void res.end('not found');
      }
      return sendVideo(req, res, file);
    }

    if (p === '/api/sbs/totals') return json(res, 200, aggregate(readVotes(opts.votesFile)));

    if (p === '/api/sbs/vote' && req.method === 'POST') {
      readBody(req)
        .then((raw) => {
          let b: { token?: unknown; vote?: unknown; comment?: unknown };
          try {
            b = JSON.parse(raw) as typeof b;
          } catch {
            return json(res, 400, { error: 'bad json' });
          }
          const pe = typeof b.token === 'string' ? pending.get(b.token) : undefined;
          if (!pe) return json(res, 404, { error: 'unknown pair' });
          if (typeof b.vote !== 'string' || !VERDICTS.includes(b.vote as Verdict)) return json(res, 400, { error: 'bad vote' });
          const rec: Vote = {
            ts: new Date().toISOString(),
            prompt_id: pe.left.promptId,
            left: pe.left.generator,
            right: pe.right.generator,
            seeds: { left: pe.left.seed, right: pe.right.seed },
            vote: b.vote as Verdict,
            comment: typeof b.comment === 'string' ? b.comment.slice(0, 500) : '',
            style: pe.left.style ?? pe.right.style,
          };
          mkdirSync(dirname(opts.votesFile), { recursive: true });
          appendFileSync(opts.votesFile, JSON.stringify(rec) + '\n');
          pending.delete(b.token as string);
          json(res, 200, { left: rec.left, right: rec.right });
        })
        .catch(() => json(res, 400, { error: 'bad body' }));
      return;
    }
    res.statusCode = 404;
    res.end('not found');
  };
}
