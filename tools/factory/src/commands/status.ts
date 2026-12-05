// npm run factory -- status <id>[/<style>]   derived status of a variant (all styles in the catalog when no style)
import { repoRoot } from '../repo';
import { jobsFromCatalog, loadCatalogCells, readClaims, variantStatus } from '../queue';
import { join } from 'node:path';

export async function run(args: string[]): Promise<number> {
  const arg = args[0];
  if (!arg || !/^[a-z0-9_]+\/[a-z0-9_]+(\/[a-z0-9_]+)?$/.test(arg)) {
    process.stderr.write(`expected <role>/<variant>[/<style>], got "${arg ?? ''}".\nExample: npm run factory -- status impact/spark/toon\n`);
    return 1;
  }
  const [role, variant, style] = arg.split('/');
  const id = `${role}/${variant}`;
  const repo = repoRoot();
  const jobs = jobsFromCatalog(loadCatalogCells(join(repo, 'catalog.yaml'))).filter((j) => j.key.id === id && (!style || j.key.style === style));
  if (!jobs.length) {
    process.stderr.write(`no catalog job for "${arg}".\nList the queue: npm run factory -- queue\n`);
    return 1;
  }
  const claims = readClaims(repo);
  for (const j of jobs) process.stdout.write(`${id}/${j.key.style}: ${variantStatus(j.key, repo, claims)}\n`);
  return 0;
}
