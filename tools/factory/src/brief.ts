// Author brief (stage 2 plan, T6): one markdown brief per job, rendered from templates/author-brief.md.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { batchRoot, engineRoot } from './layout';
import type { Job } from './queue';
import { repoRoot } from './repo';

type ElementDef = { id: string; ramp?: string[]; flavor?: string };

const dirs = (p: string): string[] =>
  existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : [];

/** Shipped effects as `effects/<role>/<variant>/<style>.fx.ts`, sorted. */
export function shippedEffects(root: string): string[] {
  const out: string[] = [];
  for (const role of dirs(join(root, 'effects')))
    for (const variant of dirs(join(root, 'effects', role)))
      for (const f of readdirSync(join(root, 'effects', role, variant)).filter((n) => n.endsWith('.fx.ts')).sort())
        out.push(`effects/${role}/${variant}/${f}`);
  return out;
}

type RoleDef = { id: string; group?: string; anatomy?: string[] };
function roleDefs(tools: string): Map<string, RoleDef> {
  try {
    const doc = parseYaml(readFileSync(join(tools, 'taxonomy/role.yaml'), 'utf8')) as { values?: RoleDef[] };
    return new Map((doc.values ?? []).map((r) => [r.id, r]));
  } catch {
    return new Map();
  }
}

/**
 * Closest shipped effect, by score: same role and style first, then same role, then same style; inside those the
 * role's group (taxonomy/role.yaml), shared anatomy layers and a same variant name break ties. Never the job's own
 * file. Ties keep path order. (Before: the first path in sort order, so every brief named beam/pillar.)
 * root: where shipped effects are listed; tools: where taxonomy/ is read.
 */
export function closestEffect(id: string, style: string, root: string, tools: string = repoRoot()): string | null {
  const [role, variant] = id.split('/');
  const own = `effects/${id}/${style}.fx.ts`;
  const defs = roleDefs(tools);
  const me = defs.get(role!);
  const score = (p: string): number => {
    const [, r, v, f] = p.split('/');
    const other = defs.get(r!);
    let s = 0;
    if (r === role) s += 1000;
    if (f === `${style}.fx.ts`) s += 500;
    if (me?.group && other?.group === me.group) s += 100;
    s += 10 * (me?.anatomy ?? []).filter((a) => (other?.anatomy ?? []).includes(a)).length;
    if (v === variant) s += 5;
    return s;
  };
  let best: string | null = null;
  let bestScore = -1;
  for (const p of shippedEffects(root)) {
    if (p === own) continue;
    const [, r, , f] = p.split('/');
    if (r !== role && f !== `${style}.fx.ts`) continue; // nothing in common: not "closest"
    const sc = score(p);
    if (sc > bestScore) [best, bestScore] = [p, sc];
  }
  return best;
}

/** root: where shipped effects are listed; tools: where the template, taxonomy and budgets are read (both default to this repo). */
export type BriefCtx = { batch: string; worktree: string; style: string; branch?: string; root?: string; tools?: string };

/** The catalog says "In play it a thing leaves ..." for roles whose read starts with a noun (generated text, build_catalog.py READS). */
export const fixGrammar = (t: string): string => t.replace(/In play it (an? )/g, 'In play, $1');

export function renderAuthorBrief(job: Job, ctx: BriefCtx): string {
  const root = ctx.root ?? repoRoot();
  const tools = ctx.tools ?? repoRoot();
  const tpl = readFileSync(join(tools, 'tools/factory/templates/author-brief.md'), 'utf8');
  const elements = (parseYaml(readFileSync(join(tools, 'taxonomy/element.yaml'), 'utf8')) as { values: ElementDef[] }).values;
  const budgets = JSON.parse(readFileSync(join(tools, 'tools/budget/budgets.json'), 'utf8')) as Record<string, unknown>;
  const used = [...new Set(job.cells.map((c) => c.element))];
  const ramps = used
    .map((e) => {
      const d = elements.find((x) => x.id === e);
      return d ? `- ${e}: ${(d.ramp ?? []).join(' ')}${d.flavor ? ` (flavor: ${d.flavor})` : ''}` : `- ${e}: not in taxonomy/element.yaml`;
    })
    .join('\n');
  const tiers = Object.entries(budgets)
    .filter(([k, v]) => k !== 'status' && v && typeof v === 'object')
    .map(([k, v]) => {
      const m = v as Record<string, number>;
      return `- ${k} (guess): peak particles ${m.peakParticles}, draw calls ${m.drawCalls}, overdraw ${m.overdraw}`;
    })
    .join('\n');
  const cells = job.cells
    .map((c) => `### ${c.key}\n\n${fixGrammar(String(c.brief ?? '(no brief in catalog.yaml)').trim())}`)
    .join('\n\n');
  const closest = closestEffect(job.key.id, ctx.style, root, tools);
  const out = batchRoot(ctx.batch);
  const vars: Record<string, string> = {
    effect_id: job.key.id,
    style: ctx.style,
    batch: ctx.batch,
    worktree: ctx.worktree,
    branch: ctx.branch ?? `fx/${ctx.batch}`,
    cells,
    closest: closest ? `\`${closest}\`` : 'none shipped yet; start from the style guide',
    ramps,
    budgets: tiers,
    render_root: engineRoot(out, 'web'),
    rerun_root: engineRoot(out, 'web-rerun'),
  };
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, n: string) => vars[n] ?? `{{${n}}}`);
}
