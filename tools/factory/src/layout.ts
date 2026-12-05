// The factory's render layout (stage 2 plan, T6 owns it). One shape everywhere, repo-relative, under gitignored out/:
//
//   <root>/web/<role>/<variant>/<style>/<element>/       render:all --checks output (frame_NN.png, sheet.png, anim.gif,
//                                                        events.json, counts.json, metrics.json, light/sheet.png, seam/)
//                                                        + check.json written by `factory check`
//   <root>/web-rerun/<role>/<variant>/<style>/<element>/ the same render again, same seed (determinism check)
//   <root>/unity/<role>/<variant>/<style>/<element>/     Unity renders (parity lane)
//
// <root> = out/factory/<batch> for a batch (author, checks, critics) and out/factory/parity for the parity lane, which
// is also the pick page's default root (it needs both web and unity renders).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { VariantKey } from './records';
import { repoRoot, variantPath } from './repo';

export type Engine = 'web' | 'web-rerun' | 'unity';

export const batchRoot = (batch: string): string => `out/factory/${batch}`;
export const PARITY_ROOT = 'out/factory/parity';
export const engineRoot = (root: string, engine: Engine): string => `${root}/${engine}`;
export const renderDir = (root: string, engine: Engine, k: VariantKey, element: string): string =>
  `${engineRoot(root, engine)}/${k.id}/${k.style}/${element}`;
/** Author briefs of a batch: out/factory/<batch>/briefs/<role>_<variant>.md (a batch holds one style). */
export const authorBriefPath = (batch: string, k: VariantKey): string => `${batchRoot(batch)}/briefs/${k.id.replace(/\//g, '_')}.md`;

/** The element a critic looks at: the effect's defaultElement; `neutral` (the tint-fallback render) when unknown. */
export function defaultElement(k: VariantKey, root: string = repoRoot()): string {
  const p = join(root, variantPath(k));
  if (!existsSync(p)) return 'neutral';
  try {
    return (JSON.parse(readFileSync(p, 'utf8')) as { defaultElement?: string }).defaultElement ?? 'neutral';
  } catch {
    return 'neutral';
  }
}
