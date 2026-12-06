import { join } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { decideList, recordChoice } from './decide-core';
import type { DecisionDef } from './decide-data';
import { sendMedia } from './pick-server';

export type DecideOptions = { repo: string; outRoot: string; picker: string; defs: DecisionDef[] };

export const decideOutRoot = (repo: string): string => join(repo, 'out', 'decide');

const json = (res: ServerResponse, code: number, body: unknown): void => {
  res.statusCode = code;
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(body));
};

/** `/decide` (the page), `/api/decide/list`, `/api/decide/choice` (POST), `/api/decide/media/<rel>` (videos under outRoot). */
export function createDecideHandler(opts: DecideOptions): (req: IncomingMessage, res: ServerResponse, next: () => void) => void {
  return (req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://x');
    const p = url.pathname;
    if (/^\/decide\/?$/.test(p)) {
      req.url = '/decide.html';
      return next();
    }
    if (!p.startsWith('/api/decide/')) return next();
    if (p === '/api/decide/list') return json(res, 200, { picker: opts.picker, decisions: decideList(opts.repo, opts.outRoot, opts.defs) });
    const media = /^\/api\/decide\/media\/(.+)$/.exec(p);
    if (media) {
      try {
        return sendMedia(req, res, opts.outRoot, decodeURIComponent(media[1]!));
      } catch {
        return json(res, 400, { error: 'bad path' });
      }
    }
    if (p === '/api/decide/choice' && req.method === 'POST') {
      let s = '';
      req.on('data', (d: Buffer) => (s += d.toString('utf8')));
      req.on('end', () => {
        if (!opts.picker) return json(res, 400, { error: 'picker not set; what to do: start the page with PICKER=<name>' });
        let b: { decision?: unknown; choice?: unknown; note?: unknown };
        try {
          b = JSON.parse(s) as typeof b;
        } catch {
          return json(res, 400, { error: 'bad json' });
        }
        if (typeof b.decision !== 'string' || typeof b.choice !== 'string') return json(res, 400, { error: 'decision and choice are required' });
        const note = typeof b.note === 'string' ? b.note.trim().slice(0, 1000) : '';
        try {
          const c = recordChoice(opts.repo, opts.defs, opts.picker, b.decision, b.choice, note, new Date().toISOString());
          json(res, 200, { ok: true, choice: c });
        } catch (e) {
          json(res, 400, { error: (e as Error).message });
        }
      });
      return;
    }
    res.statusCode = 404;
    res.end('not found');
  };
}
