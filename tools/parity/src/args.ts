export function parseArgs(args: string[]): { dirs: string[]; out: string | undefined } {
  const oi = args.indexOf("--out");
  const out = oi >= 0 ? args[oi + 1] : undefined;
  const dirs = oi >= 0 ? args.filter((_, i) => i !== oi && i !== oi + 1) : [...args];
  return { dirs, out };
}
