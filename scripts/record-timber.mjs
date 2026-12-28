// Render the cover and four transparent thumbnails from the released
// study archive. A second pass is optional when testing a revised scene.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { buildSync } from 'esbuild';
import { chromium } from 'playwright';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import { names, initial } from '../examples/timber/timing.mjs';

const zip = unzipSync(readFileSync(process.argv[2] ?? 'out/Tavlei-FX-Woodcut.zip'), {
  filter: (e) => /^Tavlei-FX-Studies\/Models\/[a-z]+\.glb$/.test(e.name) && e.originalSize < 1500000,
});
const dir = 'docs/media/timber';
const base = 'https://capture.invalid/';
const program = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import {createGlade,loadBody} from './examples/timber/stage.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const scene=new T.Scene();
const stage=document.querySelector('canvas');
const glade=createGlade(stage);
const icon=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
icon.setSize(160,144,false);
window.capture=async(name,angle,hero)=>{
 const bytes=await(await fetch(name+'.glb')).arrayBuffer();
 if(hero){
   const a=await glade.load(bytes.slice(0));
   glade.install(name,a);
   glade.frame(angle,0);
 }
 const parsed=await new GLTFLoader().parseAsync(bytes,'');
 const body=loadBody(parsed);
 scene.add(body.model);
 const b=new T.Box3().setFromObject(body.model,true);
 const s=b.getSize(new T.Vector3());
 const scale=Math.max(s.y,s.x*.91)*.586;
 const cam=new T.OrthographicCamera(-scale*10/9,scale*10/9,scale,-scale,.01,30);
 const center=b.getCenter(new T.Vector3());
 cam.position.copy(center).add(new T.Vector3(.88,1.01,5));
 cam.lookAt(center);
 icon.render(scene,cam);
 scene.remove(body.model);body.close();
 return {thumb:icon.domElement.toDataURL(),cover:hero?stage.toDataURL('image/jpeg',.951):null};
};
`,
  },
  bundle: true,
  write: false,
  format: 'esm',
}).outputFiles[0].contents;
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  p.setDefaultTimeout(12000);
  await p.route('**/*', (r) => {
    const u = r.request().url();
    if (!u.startsWith(base)) return r.abort();
    const name = u.slice(base.length);
    if (!name)
      return r.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><style>*{margin:0}canvas{width:1200px;height:630px;display:block}</style><canvas></canvas><script type="module" src="main.js"></script>',
      });
    if (name === 'main.js')
      return r.fulfill({ contentType: 'application/javascript', body: Buffer.from(program) });
    const file = zip['Tavlei-FX-Studies/Models/' + name];
    return file ? r.fulfill({ body: Buffer.from(file) }) : r.abort();
  });
  await p.goto(base);
  await p.waitForFunction(() => typeof window.capture === 'function');
  mkdirSync(dir, { recursive: true });
  function save(file, uri) {
    const data = Buffer.from(uri.split(',')[1], 'base64');
    if (data.length < 1300) throw Error('Empty render ' + file);
    writeFileSync(dir + '/' + file, data);
    console.log(file, data.length);
  }
  for (const name of names) {
    const { thumb, cover } = await p.evaluate(
      (params) => window.capture(...params),
      [name, initial.angle, name === initial.tree],
    );
    save(name + '.png', thumb);
    if (cover) save('cover.jpg', cover);
  }
} finally {
  await browser.close();
}
