// npm run factory -- texture order|pending|brief|done
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { completeOrder, orderTexture, pendingOrders, readOrder, renderTextureBrief, type OrderInput } from '../textures';
import { repoRoot } from '../repo';

const USAGE = `Use:
  npm run factory -- texture order <name> --kind flipbook|sprite|mask --for <id>/<style>[,...] --prompt "..." --size WxH [--grid CxR] [--loop] [--generator <name>]
  npm run factory -- texture pending
  npm run factory -- texture brief <name>
  npm run factory -- texture done <name> <file>`;

function flags(args: string[]): Record<string, string> {
  const o: Record<string, string> = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (!a.startsWith('--')) continue;
    const next = args[i + 1];
    if (next === undefined || next.startsWith('--')) o[a.slice(2)] = 'true';
    else (o[a.slice(2)] = next, i++);
  }
  return o;
}
const pair = (s: string): [number, number] => {
  const m = /^(\d+)x(\d+)$/.exec(s);
  if (!m) throw new Error(`bad size "${s}". What to do: write it as WIDTHxHEIGHT, for example 1024x1024.`);
  return [Number(m[1]), Number(m[2])];
};

export async function run(args: string[]): Promise<number> {
  const [sub, ...rest] = args;
  const repo = repoRoot();
  try {
    if (sub === 'order') {
      const name = rest[0];
      const f = flags(rest.slice(1));
      if (!name || !f.kind || !f.for || !f.prompt || !f.size) throw new Error(`missing argument. ${USAGE}`);
      const o: OrderInput = {
        name,
        kind: f.kind as OrderInput['kind'],
        for: f.for.split(',').map((s) => {
          const i = s.lastIndexOf('/');
          return { id: s.slice(0, i), style: s.slice(i + 1) };
        }),
        prompt: f.prompt,
        size: pair(f.size),
        ...(f.grid ? { grid: pair(f.grid) } : {}),
        loop: f.loop === 'true',
        generator: f.generator ?? null,
      };
      process.stdout.write(`${orderTexture(o)}\n`);
      return 0;
    }
    if (sub === 'pending') {
      const list = pendingOrders();
      for (const o of list) process.stdout.write(`${o.name} (${o.kind}) for ${o.for.map((k) => `${k.id}/${k.style}`).join(', ')}\n`);
      process.stdout.write(`${list.length} open order(s)\n`);
      return 0;
    }
    if (sub === 'brief') {
      if (!rest[0]) throw new Error(`missing order name. ${USAGE}`);
      const path = `out/factory/texture-briefs/${rest[0]}.md`;
      mkdirSync(dirname(join(repo, path)), { recursive: true });
      writeFileSync(join(repo, path), renderTextureBrief(readOrder(rest[0])));
      process.stdout.write(`${path}\n`);
      return 0;
    }
    if (sub === 'done') {
      if (!rest[0] || !rest[1]) throw new Error(`missing argument. ${USAGE}`);
      completeOrder(rest[0], rest[1]);
      process.stdout.write(`order ${rest[0]} done\n`);
      return 0;
    }
    throw new Error(`unknown texture command "${sub ?? ''}". ${USAGE}`);
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
}
