import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { fellTree } from './fell.mjs';
import { heading, names, wrap, end, readState, shareUrl, cueTimes } from './timing.mjs';
const marker = { cut: 0.072, brush: 1.087, land: 1.223 };
const base = new THREE.Vector3(1.471, 2.14, 3.17);
function stand() {
  const scene = new THREE.Group();
  const trunk = new THREE.Mesh();
  trunk.name = 'trunk';
  scene.add(trunk);
  const track = new THREE.NumberKeyframeTrack('trunk.rotation[z]', [0, marker.land, end], [0, -1.337, -1.337]);
  const clip = new THREE.AnimationClip('Fell', end, [track]);
  clip.userData.events = marker;
  return { scene, animations: [clip] };
}
test('the last pose stays clamped and a long frame delivers both ground events in order', () => {
  const glass = stand();
  const tree = fellTree(THREE, glass, base, new THREE.Vector3(-3, 8, 5));
  const marks = [];
  const record = (...cue) => marks.push(cue);
  tree.update(0.322, record);
  assert.deepEqual(marks, [['cut', marker.cut]]);
  tree.update(1, record);
  const expected = Object.entries(marker);
  assert.deepEqual(marks, expected);
  tree.update(6, record);
  tree.update(6, record);
  assert.deepEqual(marks, expected);
  assert.equal(tree.heading.children[0], glass.scene);
  assert.ok(Math.abs(-1.337 - glass.scene.getObjectByName('trunk').rotation.z) < 1e-5);
});
test('reclaim a tree with a fresh pose and shared geometry', () => {
  const group = new THREE.Group();
  const data = stand();
  const trunk = data.scene.getObjectByName('trunk');
  const other = { ...data, scene: data.scene.clone(true) };
  const sibling = fellTree(THREE, other, base, base);
  sibling.update(0.8);
  const tree = fellTree(THREE, data, base, base);
  group.add(tree.heading, sibling.heading);
  tree.update(end);
  assert.ok(trunk.rotation.z < -1);
  tree.dispose();
  tree.dispose();
  assert.equal(trunk.rotation.z, 0);
  assert.equal(data.scene.parent, null);
  assert.ok(other.scene.getObjectByName('trunk').rotation.z < -0.4);
  assert.deepEqual(group.children, [sibling.heading]);
  const reused = fellTree(THREE, data, base, base);
  tree.update(1, () => assert.fail('Cannot play a removed tree'));
  assert.equal(trunk.rotation.z, 0);
  reused.update(0.6);
  assert.ok(trunk.rotation.z < -0.2);
});
test('parent yaw follows the horizontal target without moving the base', () => {
  for (let degrees = 0; degrees < 360; degrees += 5) {
    const angle = (Math.PI * degrees) / 180;
    const direction = new THREE.Vector3(Math.cos(angle), 0, -Math.sin(angle));
    const target = base.clone().add(direction);
    target.y += 42;
    const { heading: parent, update } = fellTree(THREE, stand(), base, target);
    assert.ok(parent.position.equals(base));
    update(0.44);
    update(0.32);
    update(3.0);
    assert.ok(direction.distanceTo(new THREE.Vector3(1, 0, 0).applyQuaternion(parent.quaternion)) < 1e-9);
    assert.equal(heading(direction.x, direction.z, 114), degrees);
  }
  assert.equal(fellTree(THREE, stand(), base, base).heading.rotation.y, 0);
  assert.equal(heading(0, 0, 73), 73);
});
test('links round-trip the tree, angle and time and reject unknown files', () => {
  for (const tree of names)
    for (const angle of [-180, 0, 180, 367])
      for (const time of [0, 0.072, 1.322, end]) {
        const state = readState(shareUrl({ tree, angle, time }));
        assert.deepEqual(state, { tree, angle: wrap(angle), time });
      }
  const invalid = readState('https://example.invalid/?tree=../../file&angle=Infinity&at=211');
  assert.deepEqual(invalid, { tree: 'apple', angle: 0, time: end });
});
test('a model must name the contact events in order', () => {
  const data = (events) => ({ animations: [{ name: 'Fell', extras: { events } }] });
  assert.deepEqual(cueTimes(data(marker)), marker);
  for (const bad of [null, { ...marker, land: 0.1 }, { ...marker, brush: NaN }, { ...marker, cut: -1 }]) {
    assert.throws(() => cueTimes(data(bad)), /contact/);
  }
});
