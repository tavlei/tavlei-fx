/** `--name value` from an argv list (undefined when absent). */
export function opt(args: string[], name: string): string | undefined {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
}

export function renderer(args: string[]): 'webgl' | 'webgpu' {
  const r = opt(args, 'renderer') ?? 'webgl';
  if (r !== 'webgl' && r !== 'webgpu') {
    console.error(`unknown --renderer "${r}". Use webgl (the parity reference) or webgpu.`);
    process.exit(2);
  }
  return r;
}
