// npm run factory -- queue [--style toon] [-n 20]   next jobs from the catalog (todo or rework, unclaimed, by rank)
import { repoRoot } from '../repo';
import { nextJobs } from '../queue';

export async function run(args: string[]): Promise<number> {
  let style: string | undefined;
  let n = 20;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--style') style = args[++i];
    else if (args[i] === '-n') n = Number(args[++i]);
    else {
      process.stderr.write(`unknown argument "${args[i]}".\nUsage: npm run factory -- queue [--style toon] [-n 20]\n`);
      return 1;
    }
  }
  if (!Number.isInteger(n) || n < 1) {
    process.stderr.write(`-n must be a positive integer.\nUsage: npm run factory -- queue [--style toon] [-n 20]\n`);
    return 1;
  }
  for (const j of nextJobs(n, { style, repo: repoRoot() })) {
    process.stdout.write(`${String(j.rank).padStart(4)}  ${j.key.id}/${j.key.style}  cells:${j.cells.length}${j.needs.length ? `  needs:${j.needs.join(',')}` : ''}\n`);
  }
  return 0;
}
