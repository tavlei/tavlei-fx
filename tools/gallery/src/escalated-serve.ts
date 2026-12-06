// `npm run pick:escalated [-- --no-render] [--port N]`: the owner's decision page for escalated effects.
// 1. Renders the missing previews (out/escalated/<id>/<style>/<hash12>-{dark,light}.mp4) with the factory video
//    settings (tools/factory/src/commands/video.ts: deterministic web render, 30 fps, 720x720, H.264), one Chromium for all.
//    Also the videos of the look decisions (/decide, tools/gallery/src/decide-data.ts) into out/decide/.
// 2. Serves the gallery on 0.0.0.0:<port> (default 4801) so a phone on the LAN opens it; verdicts go to picks/escalated.yaml,
//    decision choices to picks/decisions.yaml.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { BGS, escalatedList, videoRel } from './escalated-core';
import { variantPath } from '../../factory/src/repo';
import { decideTodo } from './decide-core';
import { DECISIONS } from './decide-data';
import { decideOutRoot } from './decide-server';

const repo = resolve(import.meta.dirname, '../../..');
const outRoot = join(repo, 'out', 'escalated');
const args = process.argv.slice(2);
const port = Number(args.includes('--port') ? args[args.indexOf('--port') + 1] : 4801);

type Runner = { run(o: Record<string, unknown>): Promise<{ frames: Buffer[] }>; close(): Promise<void> };
type RenderMod = { createRunner: () => Promise<Runner>; loadRig: () => { lightBackground: string; background?: unknown } };
type VideoMod = { ffmpegArgs: (out: string) => string[]; FPS: number; SIZE: [number, number] };

type Job = { label: string; file: string; bg: 'dark' | 'light'; fxPath: () => string; element?: string; assetRoot?: string };

async function renderMissing(): Promise<void> {
  const esc: Job[] = escalatedList(repo, outRoot, 'escalated').flatMap((it) =>
    BGS.filter((bg) => !it.videos[bg]).map((bg) => ({ label: `${it.key.id}/${it.key.style}`, file: join(outRoot, videoRel(it.key, it.fxHash, bg)), bg, fxPath: () => join(repo, variantPath(it.key)) })),
  );
  const decRoot = decideOutRoot(repo);
  const dec: Job[] = decideTodo(repo, decRoot, DECISIONS).map((j) => ({
    label: `decide ${j.label}`,
    file: join(decRoot, j.rel),
    bg: j.bg,
    // The changed effect JSON goes next to the videos, named by its hash.
    fxPath: () => {
      const f = join(decRoot, 'fx', `${j.shot.hash}.fx.json`);
      mkdirSync(dirname(f), { recursive: true });
      writeFileSync(f, j.shot.text);
      return f;
    },
    element: j.shot.element,
    assetRoot: j.shot.assetRoot,
  }));
  const todo = [...esc, ...dec];
  if (!todo.length) return void process.stdout.write('previews: all rendered\n');
  const render = (await import(pathToFileURL(join(repo, 'tools/render/src/render.ts')).href)) as RenderMod;
  const video = (await import(pathToFileURL(join(repo, 'tools/factory/src/commands/video.ts')).href)) as VideoMod;
  const rig = render.loadRig();
  const runner = await render.createRunner();
  try {
    let n = 0;
    for (const j of todo) {
      const background = j.bg === 'light' ? rig.lightBackground : undefined; // undefined = the rig's dark background
      try {
        const { frames } = await runner.run({ fxPath: j.fxPath(), element: j.element, assetRoot: j.assetRoot, seed: 1, video: { fps: video.FPS }, size: video.SIZE, background });
        mkdirSync(dirname(j.file), { recursive: true });
        execFileSync('ffmpeg', video.ffmpegArgs(j.file), { input: Buffer.concat(frames), stdio: ['pipe', 'ignore', 'inherit'], maxBuffer: 1 << 30 });
        process.stdout.write(`previews: ${++n}/${todo.length} ${j.label} ${j.bg}\n`);
      } catch (e) {
        process.stderr.write(`previews: ${j.label} ${j.bg} failed: ${(e as Error).message.split('\n')[0]}\n`);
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
  for (const page of ['escalated', 'decide']) process.stdout.write(`${page} page: http://localhost:${port}/${page}${ips.map((ip) => `  http://${ip}:${port}/${page}`).join('')}\n`);
}

if (!args.includes('--no-render')) await renderMissing();
await serve();
