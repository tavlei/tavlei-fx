// npm run factory -- batch new --style toon [--size 10] [--name <slug>] [--no-install]   (orchestrator, main checkout)
// npm run factory -- batch run <batch> [--filter jev|local|off]          (in the batch worktree)
// npm run factory -- batch status <batch>
import { batchStatus, newBatch, runBatch } from '../batch';
import { repoRoot } from '../repo';

const USAGE = `Use:
  npm run factory -- batch new --style toon [--size 10] [--name <slug>] [--no-install]
  npm run factory -- batch run <batch> [--filter jev|local|off]
  npm run factory -- batch status <batch>`;

const opt = (args: string[], n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);

export async function run(args: string[]): Promise<number> {
  const [sub, ...rest] = args;
  try {
    if (sub === 'new') {
      const style = opt(rest, '--style');
      const size = opt(rest, '--size');
      if (!style || (size !== undefined && !(Number.isInteger(Number(size)) && Number(size) > 0))) {
        process.stderr.write(`batch new needs --style and an optional positive --size.\n${USAGE}\n`);
        return 1;
      }
      newBatch({ style, name: opt(rest, '--name'), size: size === undefined ? undefined : Number(size), install: !rest.includes('--no-install') });
      return 0;
    }
    const batch = rest.find((a, i) => !a.startsWith('--') && rest[i - 1] !== '--filter');
    if (sub === 'run' && batch) {
      const filter = opt(rest, '--filter');
      if (filter !== undefined && !['jev', 'local', 'off'].includes(filter)) {
        process.stderr.write(`--filter must be jev, local or off.\n${USAGE}\n`);
        return 1;
      }
      const { actions } = await runBatch(batch, { filter: filter as 'jev' | 'local' | 'off' | undefined });
      for (const a of actions) process.stdout.write(`${a}\n`);
      return 0;
    }
    if (sub === 'status' && batch) {
      for (const l of batchStatus(repoRoot(), batch)) process.stdout.write(`${l}\n`);
      return 0;
    }
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
  process.stderr.write(`unknown or incomplete batch command.\n${USAGE}\n`);
  return 1;
}
