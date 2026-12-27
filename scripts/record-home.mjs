// Rebuild the silent scene clips from the offline WebGL arena.
// Run npm run arena:offline, then FFMPEG=/path/to/ffmpeg node scripts/record-home.mjs
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, mkdtempSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const shots = [
  ['wings', 40, 108],
  ['void', 42, 92],
  ['frost', 33, 54],
  ['inferno', 46, 91],
  ['gate', 33, 89],
  ['bloom', 29, 62],
  ['meteor', 50, 89],
  ['tempest', 3, 92],
];
const ff = (...args) =>
  execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-nostdin',
    '-y',
    ...args,
  ]);
const width = 896;
const dest = 'docs/media/home',
  source = 'out/Tavlei-Arena.html';
if (!existsSync(source)) throw Error('Build the offline arena first');
ff('-version');
mkdirSync(dest, { recursive: true });
const browser = await chromium.launch({
  args: ['--mute-audio', '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});
const staging = mkdtempSync(join(tmpdir(), 'tavlei-home-'));
try {
  const selected = process.argv.slice(2);
  for (const [shot, poster, end] of shots) {
    if (selected.length && !selected.includes(shot)) continue;
    const page = await browser.newPage({ viewport: { width, height: width }, deviceScaleFactor: 1 });
    await page.goto(
      pathToFileURL(source).href + '?w=' + width + '&h=' + width + '&capture=none&show=' + shot,
    );
    await page.waitForFunction(() => window.__ready === true);
    const folder = join(staging, shot);
    mkdirSync(folder);
    for (let i = 0; i < end; i++) {
      const data = await page.evaluate(() => {
        window.__step(1 / 60);
        window.__step(1 / 60);
        return document.querySelector('canvas').toDataURL('image/jpeg', 0.966).split(',')[1];
      });
      writeFileSync(join(folder, String(i).padStart(3, '0') + '.jpg'), Buffer.from(data, 'base64'));
    }
    await page.close();
    const path = join(dest, shot);
    ff(
      '-i',
      join(folder, String(poster).padStart(3, '0') + '.jpg'),
      '-c:v',
      'libwebp',
      '-quality',
      '86',
      '-frames:v',
      '1',
      path + '.webp',
    );
    ff(
      '-i',
      join(folder, String(poster).padStart(3, '0') + '.jpg'),
      '-vf',
      'scale=256:256,crop=256:159',
      '-c:v',
      'libwebp',
      '-quality',
      '81',
      '-frames:v',
      '1',
      path + '-tile.webp',
    );
    // Sustain the idle scenes by overlapping the end with the next beginning.
    // Bursts replay every few seconds and have a short rest at the end.
    const linger = ['wings', 'void', 'gate', 'inferno'].includes(shot);
    const blend = 12;
    const chain = linger
      ? '[0:v]split[a][b];[a]trim=start_frame=' +
        blend +
        ',setpts=PTS-STARTPTS,format=yuv420p[body];[b]trim=end_frame=' +
        blend +
        ',setpts=PTS-STARTPTS,format=yuv420p[intro];[body][intro]xfade=transition=fade:duration=' +
        blend / 30 +
        ':offset=' +
        (end - 2 * blend) / 30 +
        '[clip]'
      : '[0:v]tpad=stop_mode=clone:stop_duration=0.28[clip]';
    ff(
      '-framerate',
      '30',
      '-i',
      join(folder, '%03d.jpg'),
      '-filter_complex',
      chain,
      '-map',
      '[clip]',
      '-an',
      '-c:v',
      'libx264',
      '-crf',
      '26',
      '-preset',
      'slow',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      path + '.mp4',
    );
    console.log('Recorded', shot);
  }
} finally {
  await browser.close();
  rmSync(staging, { recursive: true, force: true });
}
