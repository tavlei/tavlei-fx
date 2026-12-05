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

/** Closest shipped effect: same role and style, then same role, then same style. Never the job's own file. */
export function closestEffect(id: string, style: string, root: string): string | null {
  const role = id.split('/')[0];
  const own = `effects/${id}/${style}.fx.ts`;
  const all = shippedEffects(root).filter((p) => p !== own);
  const parts = (p: string) => p.split('/'); // effects, role, variant, style.fx.ts
  return (
    all.find((p) => parts(p)[1] === role && parts(p)[3] === `${style}.fx.ts`) ??
    all.find((p) => parts(p)[1] === role) ??
    all.find((p) => parts(p)[3] === `${style}.fx.ts`) ??
    null
  );
}

/** root: where shipped effects are listed; tools: where the template, taxonomy and budgets are read (both default to this repo). */
export type BriefCtx = { batch: string; worktree: string; style: string; branch?: string; root?: string; tools?: string };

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
    .map((c) => `### ${c.key}\n\n${String(c.brief ?? '(no brief in catalog.yaml)').trim()}`)
    .join('\n\n');
  const closest = closestEffect(job.key.id, ctx.style, root);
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
