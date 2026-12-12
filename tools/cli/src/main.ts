import { parseArgs } from 'node:util';
import { findEffects, listEffects, loadCore, showEffect } from './core';
import { serveStdio } from './mcp';

const USAGE = `usage:
  tavlei-fx find "<phrase>" [--style toon] [--limit N] [--json]
  tavlei-fx show <id>        (projectile/orb or projectile/orb:fire)
  tavlei-fx list [--role R]
  tavlei-fx mcp              (stdio MCP server)`;

const out = (s: string) => process.stdout.write(s + '\n');
const err = (s: string) => process.stderr.write(s + '\n');

function fail(message: string, didYouMean: string[]): number {
  if (message) err(message);
  if (didYouMean.length) err(`Did you mean: ${didYouMean.join(', ')}`);
  return 1;
}

/** Returns the process exit code. */
export async function main(argv: string[]): Promise<number> {
  const [cmd, ...rest] = argv;
  const { values, positionals } = parseArgs({
    args: rest,
    allowPositionals: true,
    options: {
      style: { type: 'string' },
      limit: { type: 'string' },
      role: { type: 'string' },
      json: { type: 'boolean' },
    },
  });

  if (cmd === 'mcp') {
    await serveStdio();
    return new Promise<number>(() => {}); // runs until stdin closes
  }
  if (cmd !== 'find' && cmd !== 'show' && cmd !== 'list') {
    err(USAGE);
    return 2;
  }
  const core = loadCore();

  if (cmd === 'find') {
    const phrase = positionals.join(' ').trim();
    if (!phrase) return (err(USAGE), 2);
    const limit = values.limit === undefined ? undefined : Number(values.limit);
    if (limit !== undefined && !(limit > 0)) return (err('--limit must be a positive number'), 2);
    const r = findEffects(core, phrase, { style: values.style, limit });
    if (values.json) out(JSON.stringify(r, null, 2));
    else for (const h of r.hits) out(`${h.id}:${h.element}  ${h.style}/${h.intensity}  score ${h.score}  [${h.matched.join(' ')}]`);
    return r.hits.length ? 0 : fail(values.json ? '' : `No effect matches "${phrase}".`, r.didYouMean);
  }

  if (cmd === 'show') {
    const id = positionals[0];
    if (!id) return (err(USAGE), 2);
    const r = showEffect(core, id);
    if (!r.ok) return fail(r.error, r.didYouMean);
    if (values.json) out(JSON.stringify(r, null, 2));
    else {
      out(r.id);
      for (const c of r.cells) out(`  ${c.element} ${c.style}/${c.intensity}${c.status ? `  (${c.status})` : ''}`);
      for (const v of r.variants) {
        if (!r.cells.some(c => c.element === v.element && c.style === v.style)) out(`  ${v.element} ${v.style}`);
      }
      for (const f of r.authored) out(`  file: ${f}`);
    }
    return 0;
  }

  const r = listEffects(core, { role: values.role });
  if (!r.effects.length) return fail(`No effects for role "${values.role}".`, r.didYouMean);
  if (values.json) out(JSON.stringify(r, null, 2));
  else for (const e of r.effects) out(`${e.id}  (${e.cells})`);
  return 0;
}
