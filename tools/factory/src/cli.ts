// `npm run factory -- <command> [args]` loads src/commands/<command>.ts (export async function run(args): Promise<number>).
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const defaultDir = resolve(import.meta.dirname, 'commands');

export function listCommands(dir: string = defaultDir): string[] {
  const files = existsSync(dir) ? readdirSync(dir) : [];
  return files.filter((f) => /\.ts$/.test(f)).map((f) => f.replace(/\.ts$/, '')).sort();
}

function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length]![b.length]!;
}

export function nearest(name: string, known: string[]): string | undefined {
  let best: string | undefined;
  let bestD = Infinity;
  for (const k of known) {
    const dist = distance(name, k);
    if (dist < bestD) [best, bestD] = [k, dist];
  }
  return best;
}

export async function runCli(argv: string[], dir: string = defaultDir): Promise<number> {
  const [name, ...rest] = argv;
  const known = listCommands(dir);
  if (!name || name === 'help') {
    process.stdout.write(`commands: ${known.join(', ') || '(none yet)'}\n`);
    return 0;
  }
  if (!known.includes(name)) {
    const guess = nearest(name, [...known, 'help']);
    process.stderr.write(`unknown command "${name}".${guess ? ` Did you mean "${guess}"?` : ''}\nList: npm run factory -- help\n`);
    return 1;
  }
  const mod = (await import(pathToFileURL(resolve(dir, `${name}.ts`)).href)) as { run: (a: string[]) => Promise<number> };
  return mod.run(rest);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  runCli(process.argv.slice(2)).then((c) => process.exit(c));
}
