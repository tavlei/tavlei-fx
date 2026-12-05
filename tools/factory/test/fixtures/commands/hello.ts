export async function run(args: string[]): Promise<number> {
  process.stdout.write(`hello ${args.join(' ')}\n`);
  return 0;
}
