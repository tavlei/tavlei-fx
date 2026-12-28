// Run after the guide build. Only texture decoding is stubbed in Node.
// The browser check loads the full GLB including the embedded PNGs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { models, samplePlayer, seconds, phase, length } from './pose.mjs';
import { shatter } from './shatter.mjs';

const loader = new GLTFLoader().register(() => ({
  name: 'skipImageDecode',
  loadTexture() {
    return Promise.resolve(new Texture());
  },
}));
let tests = 0;
function poses(model) {
  return model.scene.children
    .map((node) => {
      node.updateMatrix();
      return [...node.matrix.elements];
    })
    .flat();
}
function same(a, b, what) {
  const difference = Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  assert.ok(difference < 0.00001, what + ' maximum matrix difference ' + difference);
}
for (const info of models) {
  const bytes = readFileSync('out/guides/model-break/Models/' + info.id + '.glb');
  const data = await loader.parseAsync(new Uint8Array(bytes).buffer, '');
  const copy = () => ({ scene: data.scene.clone(), animations: data.animations });
  const original = data.animations.find((a) => a.name === 'Break');
  const saved = original.tracks.map((t) => t.values.slice());
  const side = copy(),
    moving = copy(),
    game = copy();
  const cut = samplePlayer(side, false, info);
  const demo = samplePlayer(moving, true, info);
  const fx = shatter(game);
  for (const clip of data.animations)
    assert.ok(Math.abs(clip.duration - seconds[clip.name.toLowerCase()]) < 0.000001);
  let worstCut = 0;
  for (let i = 0; i <= 128; i++) {
    const t = i / 32;
    fx.reset();
    fx.update(t);
    const start = poses(game);
    fx.hit();
    same(start, poses(game), info.id + ' at ' + t);
    cut.show('hit', 0, t);
    const plain = poses(side);
    worstCut = Math.max(worstCut, ...plain.map((v, j) => Math.abs(v - start[j])));
    demo.show('hit', 0, t);
    same(start, poses(moving), 'first frame');
    fx.update(0.42);
    const piece = poses(game);
    fx.hit();
    same(piece, poses(game), 'repeated hit');
    demo.show('break', 0.42, t);
    same(piece, poses(moving), 'during playback');
    fx.update(4);
    for (const node of game.scene.children) assert.ok(node.scale.length() < 0.00001);
    demo.show('build', 2.09, t);
    demo.show('idle', t, t);
    same(start, poses(moving), 'recycle with build');
    tests++;
  }
  assert.ok(worstCut > 0.05);
  assert.deepEqual(
    saved,
    original.tracks.map((t) => t.values),
  );
  const measurement = cut.measure(info.time);
  assert.ok(parseFloat(measurement) > 0.1);
  assert.equal(parseFloat(demo.measure(info.time)), 0);
  // Rewind, replay, compare both sides after a rebuild.
  for (const t of [
    0,
    0.03,
    0.5,
    0.499,
    1.499,
    1.5,
    1.8,
    2.3,
    4.2,
    4.6,
    0.25,
    0.375,
    2.75,
    0.25,
    4.93,
    5.1,
    5.91,
    length(1.5),
  ]) {
    const [part, sample] = phase(t, 1.5);
    demo.show(part, sample, 1.5);
    const check = copy();
    samplePlayer(check, true, info).show(part, sample, 1.5);
    same(poses(check), poses(moving), 'seek ' + t);
  }
  console.log(info.name, info.label, 'direct switch', measurement, 'additive', demo.measure(info.time));
}
console.log(tests, 'idle phases preserved on real GLBs');
