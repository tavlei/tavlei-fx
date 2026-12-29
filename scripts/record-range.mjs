import { buildSync } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { unzipSync } from 'three/addons/libs/fflate.module.js';

const archive = {};
for (const [i, id] of ['Sentries', 'Patrol'].entries()) {
  const path = process.argv[2 + i] ?? 'out/Tavlei-FX-' + id + '.zip';
  Object.assign(
    archive,
    unzipSync(readFileSync(path), {
      filter: (f) => f.name.endsWith('.glb') && f.originalSize < 1500000,
    }),
  );
}
const url = 'https://capture.invalid/';
const js = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
    import {range,pairFor} from './examples/range/stage.js';
    const c=document.querySelector('canvas');
    const scene=range(c);
    window.capture=async (args)=>{
      const [tower,target,lead,flight,progress,guides]=args;
      const config={tower,target,lead,flight};
      const plan=scene.play(await pairFor(config),config);
      plan.seek(progress<0?0:plan.release+progress*flight);
      scene.draw(guides);
      return c.toDataURL('image/jpeg',.949);
    };`,
  },
  bundle: true,
  format: 'esm',
  write: false,
}).outputFiles[0].contents;
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => console.error(e));
  await p.route('**/*', (r) => {
    const path = r.request().url();
    if (!path.startsWith(url)) return r.abort();
    const file = path.slice(url.length);
    if (!file)
      return r.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><style>*{margin:0}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script type="module" src="stage.js"></script>',
      });
    if (file === 'stage.js')
      return r.fulfill({ contentType: 'application/javascript', body: Buffer.from(js) });
    const glb = archive['Tavlei-FX-Studies/' + file.replace('models/', 'Models/')];
    return glb ? r.fulfill({ body: Buffer.from(glb) }) : r.abort();
  });
  await p.goto(url);
  await p.waitForFunction(() => typeof window.capture === 'function');
  const write = async (path, seconds) => {
    const uri = await p.evaluate((t) => window.capture(t), seconds);
    const bytes = Buffer.from(uri.split(',')[1], 'base64');
    if (bytes.length < 9000) throw Error('Empty image');
    writeFileSync(path, bytes);
    console.log(path, bytes.length);
  };
  await write(process.argv[4] ?? 'docs/media/lead-shot.jpg', [0, 0, true, 0.84, 0.566, true]);
  if (process.env.VISUAL) {
    for (const [width, height] of [
      [910, 462],
      [422, 275],
    ]) {
      await p.setViewportSize({ width, height });
      for (let i = 0; i < 4; i++) {
        for (const [key, time, lead] of [
          ['aim', -1, true],
          ['fly', 0.45, true],
          ['hit', 1.15, true],
          ['miss', 1.03, false],
        ]) {
          await write('out/range-' + width + '-' + i + '-' + key + '.jpg', [i, i, lead, 0.72, time, true]);
        }
      }
    }
  }
} finally {
  await browser.close();
}
