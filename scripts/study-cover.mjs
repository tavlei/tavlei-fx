// Assemble a link card from actual WebGL thumbnails produced by the gallery.
// node scripts/study-cover.mjs out/preview out/studies.jpg
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const dir = process.argv[2] ?? 'out/preview';
const to = process.argv[3] ?? 'out/studies.jpg';
const rows = JSON.parse(readFileSync(dir + '/index.json', 'utf8'));
const keys = [
  'ice_drill',
  'airship',
  'familiar',
  'moon_bat',
  'orbital_radar',
  'peony_shell',
  'cloud_keep',
  'copper_drake',
  'seraph_fan',
  'snow_globe',
  'heartline',
  'launch_bay',
  'charmed_moons',
  'dawn_stag',
  'star_market',
  'feather_crown',
];
const sources = keys.map((name) => {
  const entry = rows.find((r) => r.variant === name);
  if (!entry || !/^[a-z0-9_/]+$/.test(entry.slug)) throw Error('Missing ' + name);
  return 'data:image/png;base64,' + readFileSync(dir + '/thumbs/' + entry.slug + '.png').toString('base64');
});
const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, offline: true });
  await page.setContent(`<style>
 *{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 70% 45%,#3f2c62 0%,#191529 42%,#0d0e17 77%);color:#fbf7ef;font:600 26px system-ui;overflow:hidden}
 main{position:absolute;left:61px;top:58px;z-index:2}
 header{display:flex;align-items:center;font-size:33px;font-weight:730;letter-spacing:-1px;gap:14px}
 svg{width:46px;fill:#fac980}
 h1{font-size:155px;letter-spacing:-11px;margin:58px 0 0 -8px;line-height:1.07;font-weight:850;color:#ffcf82}
 h2{font-size:57px;letter-spacing:-2.9px;margin:0;font-weight:745}
 p{font-size:29px;line-height:1.34;font-weight:490;color:#dad4f3;margin:26px 0}
 aside{position:absolute;left:631px;top:-79px;display:grid;grid-template-columns:repeat(4,200px);gap:15px;transform:rotate(-10deg);transform-origin:310px 396px}
 img{width:200px;height:200px;object-fit:contain;background:#101014;border:1px solid #49425c;border-radius:20px;box-shadow:0 10px 28px #04031161}
 footer{position:absolute;left:61px;bottom:54px;color:#c4a4ff;font-size:24px;letter-spacing:.1px}
 </style><aside></aside><main>
 <header><svg viewBox="0 0 40 40"><path d="M20 1L26 14L20 36L14 14ZM2 10L11 14L16 32L3 19ZM38 10L37 19L24 32L29 14Z"/></svg>Tavlei FX</header><h1>${rows.length.toLocaleString('en-US')}</h1>
 <h2>playable VFX studies</h2><p>Open a spell in your browser.<br>Take the scene or a sprite sheet.</p>
 </main><footer>three.js  ·  MIT  ·  github.com/tavlei/tavlei-fx</footer>`);
  await page.evaluate(async (files) => {
    await Promise.all(
      files.map(async (src) => {
        const img = new Image();
        document.querySelector('aside').append(img);
        img.src = src;
        await img.decode();
      }),
    );
  }, sources);
  const card = await page.screenshot({ type: 'jpeg', quality: 94 });
  writeFileSync(to, card);
  console.log('Saved', to, card.length);
} finally {
  await browser.close();
}
