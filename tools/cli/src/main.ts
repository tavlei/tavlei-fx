import { parseArgs } from 'node:util';
import { lookup, listEffects, loadCore, showEffect } from './core';
import { serveStdio } from './mcp';

const USAGE = `usage:
  tavlei-fx find "<phrase or role/variant[:element]>" [--style toon] [--event landing] [--limit N] [--json | --code three|unity]
  tavlei-fx show <id> [--event launch] [--json] (projectile/orb or projectile/orb:fire)
  tavlei-fx module <role/variant[:element]> [--style toon] [--event landing] [--out DIR] [--assets DIR | --fetch] [--json]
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
  let values, positionals;
  try {
    ({ values, positionals } = parseArgs({
      args: rest,
      allowPositionals: true,
      options: {
        style: { type: 'string' },
        event: { type: 'string' },
        code: { type: 'string' },
        limit: { type: 'string' },
        role: { type: 'string' },
        out: { type: 'string' },
        fetch: { type: 'boolean' },
        assets: { type: 'string' },
        json: { type: 'boolean' },
      },
    }));
  } catch (error) {
    // parseArgs rejects a separate negative argument such as "--limit -1" before numeric validation.
    if (!(error instanceof Error) || !('code' in error) || !String(error.code).startsWith('ERR_PARSE_ARGS_')) throw error;
    err(error.message);
    return 2;
  }
  if (cmd === 'module') {
    const [ref] = positionals;
    if (
      positionals.length !== 1 ||
      !ref ||
      !/^[a-z0-9_]+\/[a-z0-9_]+(?::[a-z0-9_]+)?$/.test(ref) ||
      values.role !== undefined ||
      values.limit !== undefined ||
      values.code !== undefined
    ) {
      err('Use module with one exact effect ID. Run tavlei-fx find to look up a phrase.');
      return 2;
    }
    const core = loadCore();
    const match = showEffect(core, ref, values.event);
    if (!match.ok) return fail(match.error, match.didYouMean);
    const choices = match.examples.filter((e) => values.style === undefined || e.style === values.style);
    const example = choices[0];
    if (!example || choices.length !== 1) {
      return fail('Select --style from: ' + match.examples.map((e) => e.style).join(', '), []);
    }
    try {
      const { saveModule } = await import('./module.mjs');
      const result = await saveModule(core.root, example, values);
      out(
        values.json
          ? JSON.stringify(result, null, 2)
          : 'Created ' + result.filename + ' (' + result.bytes + ' bytes).\n' + result.task,
      );
      return 0;
    } catch (error) {
      return fail(error instanceof Error ? error.message : 'Could not export module.', []);
    }
  }
  if (values.out !== undefined || values.fetch !== undefined || values.assets !== undefined) {
    err('Use --out, --fetch and --assets with module.');
    return 2;
  }
  if (values.event !== undefined && cmd !== 'find' && cmd !== 'show') {
    err('Use --event with find, show or module.');
    return 2;
  }
  if (values.code !== undefined && (cmd !== 'find' || !['three', 'unity'].includes(values.code) || values.json)) {
    err('Use find with --code three or --code unity, separately from --json.');
    return 2;
  }
  if (cmd === 'mcp') {
    await serveStdio();
    return 0; // The transport keeps stdin active until EOF. Leave shutdown to the event loop.
  }
  if (cmd !== 'find' && cmd !== 'show' && cmd !== 'list') {
    err(USAGE);
    return 2;
  }
  if (cmd === 'find') {
    const phrase = positionals.join(' ').trim();
    if (!phrase) return (err(USAGE), 2);
    const limit = values.limit === undefined ? undefined : Number(values.limit);
    if (limit !== undefined && (!Number.isSafeInteger(limit) || limit <= 0)) {
      err('--limit must be a positive safe integer');
      return 2;
    }
    const r = lookup(loadCore(), phrase, { style: values.style, limit, event: values.event });
    if (r.eventError) {
      if (values.json) out(JSON.stringify(r, null, 2));
      return fail(values.json ? '' : r.eventError, []);
    }
    const gameplay = r.example?.gameplay;
    if (values.code) {
      if (!r.example) return fail('No playable example for "' + phrase + '".', r.didYouMean);
      const unity = values.code === 'unity';
      const ex = unity ? r.example.unity : r.example;
      if (unity) out('// Unity 6 URP. Import Tavlei.Fx in a MonoBehaviour. Any target is a Transform.');
      else out('// Use a configured fx instance. Advance fx.update(dt) once per frame in seconds. Any target is an Object3D.');
      if (gameplay) {
        out('// ' + gameplay.task);
        out(unity ? gameplay.unity : gameplay.three);
      } else {
        out(ex.source);
        if (ex.cleanup) out('// On teardown: ' + ex.cleanup);
      }
      return 0;
    }
    if (values.json) out(JSON.stringify(r, null, 2));
    else for (const h of r.hits) out(`${h.id}:${h.element}  ${h.style}/${h.intensity}  score ${h.score}  [${h.matched.join(' ')}]`);
    if (!values.json && gameplay) out('  ' + gameplay.link);
    return r.hits.length ? 0 : fail(values.json ? '' : `No effect matches "${phrase}".`, r.didYouMean);
  }

  const core = loadCore();
  if (cmd === 'show') {
    const id = positionals[0];
    if (!id) return (err(USAGE), 2);
    const r = showEffect(core, id, values.event);
    if (!r.ok) {
      if (values.json && values.event !== undefined) {
        out(JSON.stringify(r, null, 2));
        return 1;
      }
      return fail(r.error, r.didYouMean);
    }
    if (values.json) out(JSON.stringify(r, null, 2));
    else {
      out(r.id);
      for (const c of r.cells) out(`  ${c.element} ${c.style}/${c.intensity}${c.status ? `  (${c.status})` : ''}`);
      for (const v of r.variants) {
        if (!r.cells.some(c => c.element === v.element && c.style === v.style)) out(`  ${v.element} ${v.style}`);
      }
      for (const f of r.authored) out(`  file: ${f}`);
      for (const ex of r.examples) {
        if (ex.gameplay) {
          out('  ' + ex.gameplay.task);
          out(ex.gameplay.three);
          out(ex.gameplay.unity);
          out('  ' + ex.gameplay.link);
          continue;
        }
        out('  ' + ex.source);
        if (ex.cleanup) out('  // Stop later with ' + ex.cleanup);
        out('  ' + ex.unity.source);
        if (ex.unity.cleanup) out('  // Stop later with ' + ex.unity.cleanup);
        if (ex.events.length) out('  events: ' + ex.events.join(', '));
        out('  ' + ex.preview);
      }
    }
    return 0;
  }

  const r = listEffects(core, { role: values.role });
  if (!r.effects.length) return fail(`No effects for role "${values.role}".`, r.didYouMean);
  if (values.json) out(JSON.stringify(r, null, 2));
  else for (const e of r.effects) out(`${e.id}  (${e.cells})`);
  return 0;
}
