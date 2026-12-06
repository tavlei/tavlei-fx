// `npm run pick:escalated [-- --no-render] [--port N]`: the owner's decision page for escalated effects.
// 1. Renders the missing previews (out/escalated/<id>/<style>/<hash12>-{dark,light}.mp4) with the factory video
//    settings (tools/factory/src/commands/video.ts: deterministic web render, 30 fps, 720x720, H.264), one Chromium for all.
// 2. Serves the gallery on 0.0.0.0:<port> (default 4801) so a phone on the LAN opens it; verdicts go to picks/escalated.yaml.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { BGS, escalatedList, videoRel } from './escalated-core';
import { variantPath } from '../../factory/src/repo';

const repo = resolve(import.meta.dirname, '../../..');
const outRoot = join(repo, 'out', 'escalated');
const args = process.argv.slice(2);
const port = Number(args.includes('--port') ? args[args.indexOf('--port') + 1] : 4801);

type Runner = { run(o: Record<string, unknown>): Promise<{ frames: Buffer[] }>; close(): Promise<void> };
type RenderMod = { createRunner: () => Promise<Runner>; loadRig: () => { lightBackground: string; background?: unknown } };
type VideoMod = { ffmpegArgs: (out: string) => string[]; FPS: number; SIZE: [number, number] };

async function renderMissing(): Promise<void> {
  const todo = escalatedList(repo, outRoot, 'escalated').flatMap((it) => BGS.filter((bg) => !it.videos[bg]).map((bg) => ({ it, bg })));
  if (!todo.length) return void process.stdout.write('previews: all rendered\n');
  const render = (await import(pathToFileURL(join(repo, 'tools/render/src/render.ts')).href)) as RenderMod;
  const video = (await import(pathToFileURL(join(repo, 'tools/factory/src/commands/video.ts')).href)) as VideoMod;
  const rig = render.loadRig();
  const runner = await render.createRunner();
  try {
    let n = 0;
    for (const { it, bg } of todo) {
      const file = join(outRoot, videoRel(it.key, it.fxHash, bg));
      const background = bg === 'light' ? rig.lightBackground : undefined; // undefined = the rig's dark background
      try {
        const { frames } = await runner.run({ fxPath: join(repo, variantPath(it.key)), seed: 1, video: { fps: video.FPS }, size: video.SIZE, background });
        mkdirSync(dirname(file), { recursive: true });
        execFileSync('ffmpeg', video.ffmpegArgs(file), { input: Buffer.concat(frames), stdio: ['pipe', 'ignore', 'inherit'], maxBuffer: 1 << 30 });
        process.stdout.write(`previews: ${++n}/${todo.length} ${it.key.id}/${it.key.style} ${bg}\n`);
      } catch (e) {
        process.stderr.write(`previews: ${it.key.id}/${it.key.style} ${bg} failed: ${(e as Error).message.split('\n')[0]}\n`);
      }
    }
  } finally {
    await runner.close();
  }
}

async function serve(): Promise<void> {
  Object.assign(process.env, { PICK_SOURCE: 'escalated', PICK_BATCH: 'escalated', PICK_OUT_ROOT: outRoot, PICKER: process.env.PICKER || 'owner' });
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: join(repo, 'tools/gallery/vite.config.ts'), configLoader: 'runner', server: { host: '0.0.0.0', port, strictPort: true } });
  await server.listen();
  const ips = Object.values(networkInterfaces()).flat().filter((a) => a && a.family === 'IPv4' && !a.internal).map((a) => a!.address);
  process.stdout.write(`escalated page: http://localhost:${port}/escalated${ips.map((ip) => `  http://${ip}:${port}/escalated`).join('')}\n`);
}

if (!args.includes('--no-render')) await renderMissing();
await serve();
