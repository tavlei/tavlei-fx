// `npm run factory -- video <role>/<variant>/<style> [--element <el>] [--seed N] --out <file.mp4> [--root <worktree>]`
// --root: take the effect file from another checkout's effects/ (a worktree that has the effect); rendering stays here.
// A smooth preview of one effect variant: the factory's deterministic web render (tools/render, WebGL) at 30 fps over the
// whole effect (loops: two cycles), 720x720 on the rig's dark background, encoded to H.264 yuv420p with faststart.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { repoRoot } from '../repo';

export const FPS = 30;
export const SIZE: [number, number] = [720, 720];

type Render = { createRunner: () => Promise<{ run(o: Record<string, unknown>): Promise<{ frames: Buffer[] }>; close(): Promise<void> }> };

/** ffmpeg arguments: PNG frames on stdin -> mp4 (even size, yuv420p, faststart). */
export function ffmpegArgs(out: string): string[] {
  return ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', out];
}

export async function run(args: string[]): Promise<number> {
  const opt = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
  const skip = new Set(['--element', '--seed', '--out', '--root']);
  const pos = args.filter((a, i) => !a.startsWith('--') && !skip.has(args[i - 1] ?? ''));
  const key = pos[0]?.split('/');
  const out = opt('--out');
  if (pos.length !== 1 || key?.length !== 3 || !out) {
    process.stderr.write('usage: npm run factory -- video <role>/<variant>/<style> --out <file.mp4> [--element <el>] [--seed N]\n');
    return 1;
  }
  const root = repoRoot();
  const fxPath = join(resolve(process.env.INIT_CWD ?? process.cwd(), opt('--root') ?? root), 'effects', ...key) + '.fx.json';
  if (!existsSync(fxPath)) {
    process.stderr.write(`no effect file ${fxPath}.\nWhat to do: run from the worktree that has the effect.\n`);
    return 1;
  }
  const seed = Number(opt('--seed') ?? 1);
  const file = resolve(process.env.INIT_CWD ?? process.cwd(), out);
  const { createRunner } = (await import(pathToFileURL(join(root, 'tools/render/src/render.ts')).href)) as Render;
  const runner = await createRunner();
  let frames: Buffer[];
  try {
    frames = (await runner.run({ fxPath, element: opt('--element'), seed, video: { fps: FPS }, size: SIZE })).frames;
  } finally {
    await runner.close();
  }
  mkdirSync(dirname(file), { recursive: true });
  execFileSync('ffmpeg', ffmpegArgs(file), { input: Buffer.concat(frames), stdio: ['pipe', 'ignore', 'inherit'], maxBuffer: 1 << 30 });
  process.stdout.write(`${key.join('/')}: ${frames.length} frames, ${(frames.length / FPS).toFixed(2)} s -> ${file}\n`);
  return 0;
}
