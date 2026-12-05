// Automated checks of one rendered variant dir (stage 2 plan, T5). All thresholds come from rules.json and are guesses.
import { readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import type { CheckReport, CheckResult } from '../records';
import { fxHash, repoRoot } from '../repo';
import { boundsExemption, checkBounds } from './bounds';
import { checkBudget } from './budget';
import { checkDeterminism } from './determinism';
import { checkPhases } from './phases';
import { checkSchema } from './schema';
import { checkSeam } from './seam';
import { checkSilhouette } from './silhouette';

export type ChecksRules = {
  seam: { gridIouMin: number; coverageRatioMin: number; histDistanceMax: number };
  boundsMarginPx: number;
  silhouetteLightRatio: number;
  nonBackgroundDelta: number;
};

export function loadChecksRules(root = repoRoot()): ChecksRules {
  return (JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8')) as { checks: ChecksRules }).checks;
}

type Fx = Record<string, any>;

/**
 * variantDir = one render dir `<out>/<role>/<variant>/<style>/<element>` (frames, events.json, metrics.json, light/, seam/);
 * fxPath = the effect's `.fx.json` (`.../effects/<role>/<variant>/<style>.fx.json`); rerunDir = the same render again, same seed.
 */
export function runChecks(variantDir: string, fxPath: string, opts: { rerunDir?: string; rules?: ChecksRules; root?: string } = {}): CheckReport {
  const root = opts.root ?? repoRoot();
  const rules = opts.rules ?? loadChecksRules(root);
  const rig = JSON.parse(readFileSync(join(root, 'spec/render-rig.json'), 'utf8')) as { background: string; lightBackground: string };
  const fx = JSON.parse(readFileSync(fxPath, 'utf8')) as Fx;
  const style = basename(fxPath).replace(/\.fx\.json$/, '');
  const id = `${basename(dirname(dirname(fxPath)))}/${basename(dirname(fxPath))}`;
  const results: CheckResult[] = [checkSchema(fx)];
  if (results[0]!.status === 'pass') {
    results.push(
      checkBudget(variantDir, fx.taxonomy.perf, `${id}/${style}`),
      checkPhases(variantDir, fx as any),
      checkDeterminism(variantDir, opts.rerunDir),
      checkSeam(variantDir, fx.taxonomy.lifecycle, rules.seam, rig.background),
      boundsExemption(fx) !== undefined
        ? ({ name: 'bounds', status: 'n/a', detail: `edge margin skipped: ${boundsExemption(fx)}` } as CheckResult)
        : checkBounds(variantDir, rig.background, rules.boundsMarginPx, rules.nonBackgroundDelta),
      checkSilhouette(variantDir, fx as any, { dark: rig.background, light: rig.lightBackground, ratio: rules.silhouetteLightRatio, delta: rules.nonBackgroundDelta }),
    );
  }
  return { v: 1, key: { id, style }, fxHash: fxHash(fxPath), element: basename(variantDir), results };
}
