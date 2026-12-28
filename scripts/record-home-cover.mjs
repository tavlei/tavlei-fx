// Render a WebGL frame from source and typeset the social preview at 1200 × 630.
// Run with node scripts/record-home-cover.mjs in the repository root.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { tsImport } from 'tsx/esm/api';
import { effectCount } from './home.mjs';

const { createRunner } = await tsImport('../tools/render/src/render.ts', import.meta.url);
const runner = await createRunner();
const fxPath = 'effects/vortex/black_hole/realistic.fx.json';
const { seed, defaultElement } = JSON.parse(readFileSync(fxPath));
let poster;
try {
  const { frames } = await runner.run({ fxPath, seed, element: defaultElement, size: [720, 720] });
  poster = frames[5].toString('base64');
} finally {
  await runner.close();
}
const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html>
    <style>
      *{margin:0}
      body{background:#101014;color:#f4f5f6;font:600 36px system-ui,sans-serif;letter-spacing:-1.2px;overflow:hidden}
      img{position:absolute;top:-45px;right:-74px;width:720px;height:720px}
      main{position:relative;margin:64px}
      header{display:flex;gap:16px;align-items:center}
      svg{height:44px;width:47px}
      h1{font-weight:675;letter-spacing:-3.8px;font-size:72px;line-height:1.06;margin:106px 0 98px}
      p{color:#cad6ff;font-weight:550;font-size:31px;letter-spacing:-.5px}
      small{color:#b5bbc7;display:block;margin-top:12px;font:25px monospace;letter-spacing:-.5px}
    </style>
    <img src="data:image/png;base64,${poster}" alt="">
    <main>
      <header>${readFileSync('examples/home/mark.svg', 'utf8').replace('#244dc9', '#87abff')} Tavlei FX</header>
      <h1>3D game effects<br>for coding agents</h1>
      <p>Unity 6 URP  ·  three.js  ·  MIT</p>
      <small>${effectCount()} effects · CLI · MCP</small>
    </main>`);
  await page.locator('img').evaluate((img) => img.decode());
  await page.screenshot({ path: 'docs/media/home/cover.jpg', quality: 93 });
} finally {
  await browser.close();
}
