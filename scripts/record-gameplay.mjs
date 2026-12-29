// node --import tsx scripts/record-gameplay.mjs out/gameplay [--stills]
import fs from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { callFor } from './effect-call.mjs';
import { isSingleAnchor } from '../tools/render/src/view.ts';
import { assetsFor } from './fx-assets.mjs';
import { join } from 'node:path';

const folder = process.argv[2];
if (!folder || folder.startsWith('-') || fs.existsSync(folder))
  throw Error('Choose a fresh directory for this capture.');

const root = 'https://studio.invalid/';
const ids = ['nova/ring/toon', 'aura/wings/realistic', 'projectile/missile/toon', 'impact/finisher/toon'];
const defs = Object.fromEntries(
  ids.map((id) => [id, JSON.parse(fs.readFileSync('effects/' + id + '.fx.json'))]),
);
const film = !process.argv.includes('--stills');
const textures = new Set(Object.values(defs).flatMap((d) => [...assetsFor(d)]));
const entry = await build({
  entryPoints: ['examples/press/reel.js'],
  format: 'esm',
  bundle: true,
  write: false,
  target: 'es2022',
  alias: {
    '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts'),
    'tavlei-fx/game': resolve('runtimes/web/src/game.ts'),
  },
  plugins: [
    {
      name: 'reel',
      setup(b) {
        b.onResolve({ filter: /^reel:effects$/ }, () => ({ path: 'defs', namespace: 'reel' }));
        b.onLoad({ filter: /.*/, namespace: 'reel' }, () => ({
          contents: JSON.stringify(defs),
          loader: 'json',
        }));
      },
    },
  ],
});
const js = entry.outputFiles[0].contents;
const html = `<!doctype html><meta charset="utf-8">
<style>
body{padding:0;margin:0;background:#0a121f;color:#fff;font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif;overflow:hidden}
canvas{width:1080px;height:712px;display:block}
header{display:flex;align-items:center;padding:0 49px;height:94px;gap:14px;box-sizing:border-box}
header svg{width:46px;fill:#76b7ff}
header strong{font-size:42px;letter-spacing:-1.7px;font-weight:700}
header span{margin-left:auto;font-size:28px;color:#d6e3f6;letter-spacing:-.2px}
footer{padding:25px 49px 0}
h1{font-size:47px;line-height:1.16;margin:0;font-weight:610;letter-spacing:-1.6px}
pre{font:28px/1.4 ui-monospace,monospace;margin:17px 0 22px;letter-spacing:-.33px;color:#d3e4f9;height:78px;white-space:pre}
pre b{color:var(--ink);font-weight:600}pre i{color:#88befe;font-style:normal}
nav{display:flex;justify-content:space-between;align-items:center;font-size:26px;color:#bfcee2}
nav strong{font-weight:550;color:var(--ink)}
</style>
<header>${fs.readFileSync('examples/home/mark.svg', 'utf8').replace(' fill="#244dc9"', '')}<strong>Tavlei FX</strong><span>3D game effects for coding agents</span></header><canvas></canvas>
<footer><h1></h1><pre></pre><nav><strong>three.js · WebGL</strong>github.com/tavlei/tavlei-fx</nav></footer>
<script src="/js/entry.js" type="module"></script>`;
function caption(key, element, trigger) {
  const fx = defs[key];
  const row = {
    id: fx.id,
    style: fx.style,
    lifecycle: fx.taxonomy.lifecycle,
    attach: fx.taxonomy.attach,
    single: isSingleAnchor(fx),
    homing: fx.motion.kind === 'homing',
  };
  const js = callFor(row, element, trigger);
  assert.ok(!js.includes('undefined') && !js.includes('aimPoint'));
  return js
    .replace('const handle =', 'const wings =')
    .replace(', target,', ', back,')
    .replace(', {', ',\n  {');
}
const scenes = [
  ['An ice ring on landing', caption(ids[0], 'ice', 'landing'), '#88edff', 55, 'landing'],
  ['Fire wings during flight', caption(ids[1], 'fire', 'flight'), '#ffbe72', 52, 'wings'],
  ['A missile that follows its target', caption(ids[2], 'fire', 'launch'), '#ffcc85', 21, 'missile'],
];
fs.mkdirSync(folder, { recursive: true });
let cp, done;
const errors = [];
const b = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 135));
  });
  await p.route('**/*', (r) => {
    const u = r.request().url();
    if (u === root) return r.fulfill({ contentType: 'text/html', body: html });
    if (u === root + 'js/entry.js')
      return r.fulfill({ contentType: 'application/javascript', body: Buffer.from(js) });
    const name = u.slice((root + 'assets/').length);
    if (u.startsWith(root + 'assets/') && textures.has(name)) return r.fulfill({ path: name });
    errors.push('Unknown asset ' + u.slice(0, 142));
    return r.abort();
  });
  await p.goto(root);
  assert.deepEqual(errors, []);
  await p.waitForFunction(() => typeof window.frame === 'function', null, { timeout: 10000 });
  if (film) {
    const out = folder + '/Tavlei-FX-Gameplay.mp4';
    assert(!fs.existsSync(out));
    cp = spawn(
      process.env.FFMPEG || 'ffmpeg',
      [
        '-hide_banner',
        '-n',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-framerate',
        '30',
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-an',
        '-map_metadata',
        '-1',
        '-vcodec',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-threads',
        '3',
        '-preset',
        'slow',
        '-crf',
        '21',
        '-movflags',
        '+faststart',
        '-metadata',
        'title=Tavlei FX - 3D game effects for coding agents',
        out,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    );
    done = once(cp, 'close');
  }
  for (const [i, [label, code, color, pick, name]] of scenes.entries()) {
    await p.evaluate(
      async ([i, label, code, color]) => {
        document.querySelector('h1').textContent = label;
        document.body.style.setProperty('--ink', color);
        document.querySelector('pre').innerHTML = code
          .replace(/'[^']*'/g, '<b>$&</b>')
          .replace(/\b(fx\.play|fx\.loop)\b/g, '<i>$1</i>');
        await window.startScene(i);
      },
      [i, label, code, color],
    );
    assert.ok(
      await p
        .locator('pre')
        .evaluate((e) => e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight + 3),
    );
    let events;
    for (let n = 0; n < 150; n++) {
      if (!film && n !== pick && n !== 149) continue;
      const previous = events?.length ?? 0;
      events = await p.evaluate((n) => window.frame(n), n);
      if (events.length > previous && events.at(-1).type === 'touchdown')
        await p.evaluate(
          () => (document.querySelector('pre').innerHTML = '<i>// On landing</i>\nwings.stop()'),
        );
      assert.deepEqual(errors, []);
      if (n === pick) {
        const raw = await p.evaluate(() => window.still(1620, 1068));
        fs.writeFileSync(join(folder, name + '.jpg'), Buffer.from(raw.split(',')[1], 'base64'));
        if (i === 1) await p.screenshot({ path: join(folder, 'poster.jpg'), type: 'jpeg', quality: 93 });
      }
      if (film) {
        const buffer = await p.screenshot({ type: 'jpeg', quality: 96 });
        if (!cp.stdin.write(buffer)) await once(cp.stdin, 'drain');
      }
    }
    console.log(label, events.length, 'events');
    assert.equal(events.length, [2, 2, 6][i]);
    if (i === 2) assert.ok(events.filter((e) => e.type === 'hit').every((e) => e.error < 0.00001));
  }
  if (film) {
    cp.stdin.end();
    assert.equal((await done)[0], 0);
  }
} finally {
  if (cp && !cp.stdin.writableEnded) cp.stdin.end();
  await b.close();
}
