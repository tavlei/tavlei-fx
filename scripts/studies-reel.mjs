// Film the actual FXIR player at fixed simulation times. Optional --proof
// saves a frame from each scene. Only local gallery assets are served.
// FFMPEG=ffmpeg node scripts/studies-reel.mjs out/preview out/reel
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { resolve, sep } from 'node:path';
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root = resolve(process.argv[2] ?? 'out/preview');
const dist = resolve(process.argv[3] ?? 'out/reel');
const proof = process.argv.includes('--proof');
const rows = JSON.parse(readFileSync(root + '/index.json', 'utf8'));
const shots = [
  ['Play in WebGL', '#ffc47d', 'seraph_fan', 'hill_tram', 'snow_globe', 'copper_drake'],
  ['Summon a companion', '#8eeab5', 'lantern_mouse', 'snow_pup', 'red_squirrel', 'fan_peacock'],
  ['Leave a trail', '#f69ce5', 'comet_dive', 'glacier_slide', 'cartwheel', 'rolling_thunder'],
  ['Cast a spell', '#b39aff', 'celestial_knot', 'lunar_cup', 'prayer_beads', 'rose_window'],
  ['Cross the map', '#87e8ff', 'river_paddle', 'forest_express', 'cargo_drop', 'race_pit'],
  ['Build a town', '#ffba87', 'rose_chapel', 'ice_citadel', 'lunar_bridge', 'cloud_keep'],
  ['Land an impact', '#ff9168', 'solar_scar', 'acid_spit', 'ice_crush', 'ruby_spall'],
  ['Power up', '#ffe59c', 'knight_order', 'pearl_diver', 'master_baker', 'tournament_cup'],
  ['Open a portal', '#afadff', 'planetarium', 'sunset_strait', 'boreal_pass', 'petal_road'],
  ['Take the code', '#ffcc83', 'fair_wheel', 'ember_phoenix', 'charmed_moons', 'launch_bay'],
].map(([title, color, ...keys]) => ({
  title,
  color,
  items: keys.map((key) => rows.find((row) => row.variant === key)),
}));
const fps = 30,
  N = 81;
const clip = Boolean(process.env.REEL_TEST);
const film = shots.filter((row) => row.items.every(Boolean));
if (!clip) assert.equal(film.length, shots.length, 'Build the gallery with every featured set first');
mkdirSync(dist, { recursive: true });
const base = 'https://reel.test/';
const { outputFiles } = await build({
  bundle: true,
  alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
  format: 'esm',
  target: 'es2022',
  write: false,
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import * as T from 'three'
import {playFx} from './runtimes/web/src/effect'
import {preloadMeshes} from './runtimes/web/src/modules/mesh'
import {texturesReady} from './runtimes/web/src/textures'
import {placementFor,cameraFor,viewFor} from './tools/render/src/view'
import rig from './spec/render-rig.json'
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(504,504)
renderer.setClearColor(0,0)
const board=document.createElement('canvas')
board.width=board.height=1080
const ctx=board.getContext('2d',{alpha:false})
const mark=new Path2D('M20 1L26 14L20 36L14 14ZM2 10L11 14L16 32L3 19ZM38 10L37 19L24 32L29 14Z')
let tiles=[],shot
window.loadShot=async function(s){
 shot=s
 for(const row of tiles){row.instance.dispose();row.scene.clear()}
 tiles=[]
 for(const item of s.items){
 const response=await fetch('data/'+item.slug+'.json')
 const fx=await response.json()
 await preloadMeshes(fx)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(rig.fovDegrees,1,.01,100)
 const {from,to}=placementFor(fx,rig)
 const instance=playFx(fx,{from,to,seed:fx.seed,element:item.element})
 scene.add(instance.object)
 const {position,lookAt}=cameraFor(rig,viewFor(fx))
 const location=new T.Vector3(...position)
 const at=new T.Vector3(...lookAt)
 const delta=location.sub(at)
 at.y+=({dash:.541,impact:-.526,cast:-.358,environment_loop:.294,aura:.164,summon:.109,level_up:.221})[item.role]??0
 tiles.push({item,fx,camera,scene,instance,from,to,at,delta,time:0})
 }
 await texturesReady()
}
function txt(value,x,y,size,weight,color,align='left'){
ctx.font=weight+' '+size+'px system-ui'
ctx.textAlign=align
ctx.fillStyle=color
ctx.fillText(value,x,y)
}
window.frame=function(frame,sequence,total,n,count){
 const {color,title}=shot
 const t=frame/n
 ctx.fillStyle='#101014';ctx.fillRect(0,0,1080,1080)
 ctx.save();ctx.translate(47,41);ctx.fillStyle=color;ctx.scale(1.24,1.24);ctx.fill(mark);ctx.restore()
 txt('Tavlei FX',112,81,43,745,'#fbf7ee')
 txt(count+' playable studies',1033,78,34,620,color,'right')
 txt(title,48,167,66,735,'#fcf8ee')
 txt(String(sequence+1).padStart(2,'0')+'  /  '+total,1033,160,28,485,'#d6cdea','right')
 for(const [i,view] of tiles.entries()){
 const {item,fx,camera,scene,instance,from,to,at,delta}=view
 const loop=fx.phases.find(q=>q.name==='loop')
 const progress=(t+(loop?.154:.23)+i*.083)%1
 const step=Math.max(1, Math.round(60*(loop ? loop.start+progress*(loop.end-loop.start):(.072+progress*.727)*fx.duration)))
 if(step<view.time){instance.reset(from,to);view.time=0}
 while(view.time<step){instance.step(1/60);view.time++}
 const x=49+498*(i%2), y=199+394*Math.floor(i/2)
 const theta=(i%2?1:-1)*.31*Math.sin(t*2*Math.PI+.193*i)
 camera.position.copy(delta).applyAxisAngle(new T.Vector3(0,1,0),theta).multiplyScalar(item.role==='dash'?.84:.967).add(at)
 camera.lookAt(at)
 renderer.render(scene,camera)
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,481,376,25);ctx.clip()
 const shade=ctx.createRadialGradient(x+238,y+134,4,x+233,y+186,349)
 shade.addColorStop(0,'#292438');shade.addColorStop(1,'#15141e')
 ctx.fillStyle=shade;ctx.fillRect(x,y,481,376)
 ctx.drawImage(renderer.domElement,x+63,y-13,356,356)
 ctx.restore()
 txt(item.variant.replaceAll('_',' ').replace(/^./,s=>s.toUpperCase()),x+240,y+353,26,597,'#f7f4ff','center')
 }
 txt('github.com/tavlei/tavlei-fx',50,1039,30,603,color)
 txt('three.js   /   MIT',1034,1039,26,578,'#e3dded','right')
 ctx.fillStyle=color;ctx.fillRect(0,1072,1080*(sequence+t)/total,8)
 return board.toDataURL('image/jpeg',.951).split(',')[1]
}
`,
  },
});
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text());
  });
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    assert.equal(url.origin + '/', base);
    if (url.pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<script type="module" src="/assets/reel.js"></script>',
      });
    if (url.pathname === '/assets/reel.js')
      return route.fulfill({ contentType: 'text/javascript', body: outputFiles[0].text });
    const path = resolve(root, '.' + decodeURIComponent(url.pathname));
    assert.ok(path.startsWith(root + sep) && existsSync(path), url.href);
    return route.fulfill({ path });
  });
  await page.goto(base);
  assert.deepEqual(errors, []);
  for (const [k, shot] of film.entries()) {
    await page.evaluate((s) => window.loadShot(s), shot);
    for (let i = 0; i < N; i++) {
      if (proof && i !== 15) continue;
      const data = await page.evaluate(
        (args) => window.frame(...args),
        [i, k, film.length, N, rows.length.toLocaleString('en-US')],
      );
      writeFileSync(dist + '/' + String(k * N + i).padStart(4, '0') + '.jpg', Buffer.from(data, 'base64'));
    }
    assert.deepEqual(errors, []);
    console.log(k + 1, shot.title);
  }
} finally {
  await browser.close();
}
if (!proof) {
  const proc = spawnSync(
    process.env.FFMPEG ?? 'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-framerate',
      String(fps),
      '-i',
      dist + '/%04d.jpg',
      '-frames:v',
      String(N * film.length),
      '-c:v',
      'libx264',
      '-crf',
      '17',
      '-preset',
      'fast',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-an',
      dist + '.mp4',
    ],
    { stdio: 'inherit' },
  );
  if (proc.error) throw proc.error;
  assert.equal(proc.status, 0);
}
