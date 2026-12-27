import * as THREE from 'three';
import { zipSync, strToU8 } from 'three/addons/libs/fflate.module.js';
import { texturesReady } from '../../runtimes/web/src/textures';
import { createTrack, advanceTracks } from './engine';
import { endTime } from './mix.mjs';
import { straightPixels, gridInfo } from './atlas.mjs';

const animationFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const blobOf = (canvas) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error('PNG encoding failed'))), 'image/png'),
  );
const textBytes = async (path) => {
  const res = await fetch(path);
  if (!res.ok) throw Error('Missing notice');
  return new Uint8Array(await res.arrayBuffer());
};

// No models or textures need a second transfer. The editor has the scene's
// resources in memory. A private surface leaves the user's playhead intact.
export async function renderAtlas({ items, camera, grid, tile, signal, onTick }) {
  const seconds = endTime(items);
  const atlas = gridInfo(grid, tile, seconds),
    total = grid * grid;
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = grid * tile;
  const ctx = sheet.getContext('2d', { alpha: true });
  const tracks = [];
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(tile, tile, false);
  renderer.setClearColor(0, 0);
  const gl = renderer.getContext();
  const buffer = new Uint8Array(tile * tile * 4),
    pixels = ctx.createImageData(tile, tile);
  let visible = 0,
    edge = false;
  try {
    const scene = new THREE.Scene();
    camera.aspect = 1;
    camera.fov = 40;
    camera.updateProjectionMatrix();
    for (const l of items) {
      if (l.mute) continue;
      const track = createTrack(l);
      tracks.push(track);
      scene.add(track.player.object);
    }
    await texturesReady();
    for (let i = 0; i < total; i++) {
      signal.throwIfAborted();
      // Midpoint samples avoid duplicate endpoints and zero-work first frames.
      advanceTracks(tracks, (seconds * (i + 0.5)) / total);
      renderer.render(scene, camera);
      if (gl.isContextLost()) throw Error('Graphics context lost');
      gl.readPixels(0, 0, tile, tile, gl.RGBA, gl.UNSIGNED_BYTE, buffer);
      visible += straightPixels(buffer, pixels.data, tile);
      for (let k = 0; k < tile; k++) {
        const a = (n) => pixels.data[4 * n + 3] > 89;
        if (a(k) || a(tile * (tile - 1) + k) || a(k * tile) || a(k * tile + tile - 1)) {
          edge = true;
          break;
        }
      }
      ctx.putImageData(pixels, (i % grid) * tile, Math.floor(i / grid) * tile);
      onTick(i + 1);
      await animationFrame();
    }
    signal.throwIfAborted();
    if (!visible) throw Error('Nothing visible in the crop. Reset the camera and try again.');
    return { sheet, png: await blobOf(sheet), grid, tile, seconds, atlas, edge };
  } finally {
    for (const { player } of tracks) player.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
}
export async function bundleAtlas(result, layers, link) {
  const { png, atlas, grid, tile, seconds } = result;
  const fps = (grid * grid) / seconds;
  const [license, notices] = await Promise.all(['LICENSE.txt', 'DEPENDENCIES.txt'].map(textBytes));
  const credits = layers
    .filter((l) => !l.mute)
    .map((l) => '- ' + l.slug + ' (' + l.element + ')' + (l.pr ? ' · draft #' + l.pr : ''))
    .join('\n');
  const info = [
    '# Tavlei FX · Sprite sheet',
    '',
    'Use effect.png as an RGBA image. Each cell is ' +
      tile +
      ' × ' +
      tile +
      ' pixels. The rows run left to right, from the top left. There are ' +
      grid * grid +
      ' frames over ' +
      seconds.toFixed(3) +
      ' seconds, about ' +
      fps.toFixed(3) +
      ' fps.',
    '',
    'Load effect.json as a JSON hash atlas or cut the PNG into ' +
      grid +
      ' columns and ' +
      grid +
      ' rows. Frame names run from fx_000 to fx_' +
      String(grid * grid - 1).padStart(3, '0') +
      '. Use nearest or clamped sampling at tile edges.',
    '',
    'With PixiJS 8, copy effect.png and effect.json to your public sprites directory. Import createEffect from the included pixi.mjs file. After the app has initialized, use the following snippet.',
    '',
    '```js',
    "import { createEffect } from './pixi.mjs';",
    "const sprite = await createEffect('./sprites/effect.json');",
    'sprite.position.set(app.screen.width / 2, app.screen.height / 2);',
    'app.stage.addChild(sprite);',
    'sprite.play();',
    '```',
    '',
    'The rendered sprites have straight alpha. Light is baked for a dark background. The original additive blend and background-dependent refraction cannot always be reproduced in one RGBA layer.',
    '',
    '[Edit the mix](' + link + ')',
    '',
    credits,
    '',
    'Generated locally by the [Tavlei FX mixer](https://github.com/tavlei/tavlei-fx/tree/main/examples/mixer). See LICENSE.txt and DEPENDENCIES.txt.',
    '',
  ].join('\n');
  const preview =
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Tavlei FX · Sprites</title>' +
    '<style>body{margin:0;background:#111116;color:white;display:grid;place-content:center;min-height:100svh;gap:18px;font:15px system-ui}canvas{width:min(78vw,70svh,' +
    Math.max(tile, 320) +
    'px)}button{border:0;padding:12px;border-radius:9px;background:#ffdb9b;color:#211810;font:600 14px system-ui}div{display:flex;gap:10px;justify-content:center}</style>' +
    '<canvas aria-label="Sprite animation" width="' +
    tile +
    '" height="' +
    tile +
    '"></canvas><div><button id="play">Play</button><button id="next">Next frame</button></div><script>' +
    'const image=new Image(),n=' +
    grid +
    ',d=' +
    tile +
    ',duration=' +
    JSON.stringify(seconds * 1000) +
    ',ctx=document.querySelector("canvas").getContext("2d"),button=document.querySelector("#play");' +
    'let t=0,last=0,playing=!matchMedia("(prefers-reduced-motion:reduce)").matches;function show(){button.textContent=playing?"Pause":"Play";const i=Math.floor(t/duration*n*n)%(n*n);ctx.clearRect(0,0,d,d);ctx.drawImage(image,(i%n)*d,Math.floor(i/n)*d,d,d,0,0,d,d)}' +
    'function update(now){if(last&&playing)t=(t+now-last)%duration;last=now;show();requestAnimationFrame(update)}button.onclick=()=>{playing=!playing};document.querySelector("#next").onclick=()=>{playing=false;t=(t+duration/n/n)%duration};image.onload=()=>requestAnimationFrame(update);image.src="effect.png";</script></html>';
  const files = {
    'effect.png': [new Uint8Array(await png.arrayBuffer()), { level: 0 }],
    'effect.json': strToU8(JSON.stringify(atlas, null, 2) + '\n'),
    'README.md': strToU8(info),
    'Preview.html': strToU8(preview),
    'pixi.mjs': strToU8(`// Pass a URL that your game can serve alongside effect.png.
import { AnimatedSprite, Assets } from 'pixi.js';

export async function createEffect(url) {
  // Different exports share frame names such as fx_000.
  const sheet = await Assets.load({ src: url, data: { cachePrefix: url + '#' } });
  const frames = sheet.data.animations.effect.map(name => ({
    texture: sheet.textures[name],
    time: sheet.data.frames[name].duration
  }));
  const sprite = new AnimatedSprite(frames);
  sprite.anchor.set(0.5);
  return sprite;
}
`),
    'LICENSE.txt': license,
    'DEPENDENCIES.txt': notices,
  };
  return { filename: 'Tavlei-FX-Sprites.zip', bytes: zipSync(files, { level: 4 }) };
}
