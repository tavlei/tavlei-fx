// Render the same paused frame and two pins as the live example.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const base = 'https://camera.invalid/tavlei-fx/';
const types = {
  js: 'text/javascript',
  html: 'text/html',
  css: 'text/css',
  svg: 'image/svg+xml',
  glb: 'model/gltf-binary',
  json: 'application/json',
  txt: 'text/plain',
  png: 'image/png',
};
const stageCSS = `
  #view{position:fixed;inset:0;width:1200px;height:630px;z-index:200}
  #view .overlay{display:none}
  .marker{transform:translate(-50%,-50%) scale(1.34)}
`;
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  p.setDefaultTimeout(15000);
  await p.route('https://**/*', (r) => {
    const url = r.request().url();
    const file = url.slice(base.length);
    if (!url.startsWith(base) || !/^[a-zA-Z0-9_./-]+$/.test(file) || file.includes('..')) return r.abort();
    const path = file === 'place/' ? file + 'index.html' : file;
    const bytes = readFileSync(join('out', path));
    const body = path === 'place/place.css' ? bytes.toString() + '\n' + stageCSS : bytes;
    return r.fulfill({ body, contentType: types[path.split('.').at(-1)] });
  });
  await p.goto(base + 'place/');
  await p.locator('#pin-b').waitFor({ state: 'visible' });
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  const result = await p.screenshot({ path: process.argv[2] ?? 'docs/media/place.jpg', quality: 94 });
  console.log('Placement cover', result.length, 'bytes');
} finally {
  await browser.close();
}
