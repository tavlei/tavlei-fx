// `/api/tiers`: quality tier per effect of the main checkout (`role/variant/style` -> tier, mean, escalated),
// computed live from the factory records (the same code as `npm run factory -- tiers`), cached for a few seconds.
import type { IncomingMessage, ServerResponse } from 'node:http';
import { computeTiers } from '../../factory/src/tiers';
import type { TierName } from './tier-filter';

export type TierInfo = { tier: TierName; mean: number | null; escalated: boolean };
export type TierMap = Record<string, TierInfo>;

export function tierMap(root: string): TierMap {
  const out: TierMap = {};
  for (const e of computeTiers(root).entries) out[`${e.id}/${e.style}`] = { tier: e.tier, mean: e.mean, escalated: e.escalated };
  return out;
}

export function createTiersHandler(root: string, ttlMs = 5000): (req: IncomingMessage, res: ServerResponse, next: () => void) => void {
  let cache: { at: number; map: TierMap } | null = null;
  return (req, res, next) => {
    if (new URL(req.url ?? '/', 'http://x').pathname !== '/api/tiers') return next();
    try {
      if (!cache || Date.now() - cache.at > ttlMs) cache = { at: Date.now(), map: tierMap(root) };
      res.setHeader('content-type', 'application/json');
      res.setHeader('cache-control', 'no-store');
      res.end(JSON.stringify(cache.map));
    } catch (e) {
      res.statusCode = 500;
      res.end(JSON.stringify({ error: (e as Error).message }));
    }
  };
}
