import { buildSync } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { unzipSync } from 'three/addons/libs/fflate.module.js';

const archive = unzipSync(readFileSync(process.argv[2] ?? 'out/Tavlei-FX-Switches.zip'), {
  filter: (f) => f.name.endsWith('.glb') && f.originalSize < 1500000,
});
const url = 'https://capture.invalid/';
const js = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
    import {temple,loadSwitches} from './examples/gate/stage.js';
    import {linkSwitches} from './examples/gate/link-switches.mjs';
    const models=await loadSwitches();
    const c=document.querySelector("canvas");
    const chain=linkSwitches(models);
    const draw=temple(c,models,chain);
    window.capture=(seconds)=>{
      chain.seek(seconds);
      draw();
      return c.toDataURL("image/jpeg",.949);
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
  await write(process.argv[3] ?? 'docs/media/owl-gate.jpg', 4.487);
  if (process.env.VISUAL) {
    for (const [width, height] of [
      [1170, 423],
      [660, 715],
    ]) {
      await p.setViewportSize({ width, height });
      for (const [i, t] of [0, 1.43, 3.87, 4.487].entries())
        await write('out/gate-' + width + '-' + i + '.jpg', t);
    }
  }
} finally {
  await browser.close();
}
