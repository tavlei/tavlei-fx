import { test } from 'node:test';
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { Group, Object3D, Vector3 } from 'three';
import { gameplayRow } from '../../scripts/gameplay-row.ts';
import { gameEvents } from '../../scripts/game-events.mjs';
import { parseSelection } from '../embed/links.mjs';
import { inspectModel } from './model.mjs';
import { needsPair, pinAt, pinWorld, playAt, selection, socket } from './anchors.mjs';

const rig = JSON.parse(readFileSync('spec/render-rig.json'));
function hierarchy() {
  const root = new Group(),
    child = new Group(),
    part = new Group();
  root.add(new Group(), child);
  child.add(part);
  part.name = 'example: private metadata';
  root.position.set(1, -2, 5);
  root.rotation.z = -0.3;
  child.scale.set(0.8, 1.7, 3);
  child.rotation.y = 0.49;
  part.position.set(-0.2, 0.39, 0.31);
  return { root, child, part };
}
test('a picked point survives nested nonuniform scales and later parent movement', () => {
  const { root, child, part } = hierarchy();
  const local = new Vector3(0.131, -0.82, 0.079);
  const click = part.localToWorld(local.clone());
  const pin = pinAt(root, part, click);
  assert.deepEqual(pin.path, [1, 0]);
  assert.doesNotMatch(JSON.stringify(pin), /metadata/);
  assert(pinWorld(root, pin).distanceTo(click) < 1e-7);
  const owned = socket(root, pin);
  for (let i = 0; i < 96; i++) {
    root.rotation.y = i / 30;
    child.position.x = Math.sin(i * 0.13) * 5;
    part.scale.y = 1.25 + 0.75 * Math.cos(i);
    const expected = part.localToWorld(local.clone());
    assert(owned.getWorldPosition(new Vector3()).distanceTo(expected) < 1e-7);
    assert(pinWorld(root, pin).distanceTo(expected) < 1e-7);
  }
  assert.throws(() => pinAt(root, new Group(), click));
  child.scale.set(0, 0, 0);
  assert.throws(() => pinAt(root, part, click));
  for (const pin of [
    { path: ['name'], xyz: [0, 1, 2] },
    { path: [1], xyz: [NaN, 0, 0] },
    { path: [-1], xyz: [0, 0, 0] },
  ])
    assert.throws(() => pinWorld(root, pin));
});

function calls() {
  const log = [];
  const fx = {};
  for (const kind of ['play', 'status', 'loop']) {
    fx[kind] = (...args) => {
      const point = (p) => (Array.isArray(p) ? p : p.position.toArray());
      let shape;
      if (kind === 'play') {
        const { at, from, to, style } = args[1];
        shape = [args[0], style, ...(at ? [point(at)] : [point(from), point(to)])];
      } else if (kind === 'loop') shape = [args[0], args[2], point(args[1])];
      else shape = [args[1], args[2], point(args[0])];
      log.push([kind, ...shape]);
      return { done: false, remove() {}, stop() {} };
    };
  }
  return { fx, log };
}

test('all world effects emit the same calls in the viewer and the exported helper', () => {
  const { root, part } = hierarchy();
  const pins = [pinAt(root, root, new Vector3(-1, 1, 1)), pinAt(root, part, new Vector3(2, 1, 0))];
  const ids = new Set();
  let styles = 0,
    callsChecked = 0,
    withEvents = 0;
  for (const file of globSync('effects/*/*/*.fx.json')) {
    const row = gameplayRow(JSON.parse(readFileSync(file)), rig);
    if (row.id.startsWith('screen/')) continue;
    styles++;
    ids.add(row.id);
    for (const element of row.elements) {
      callsChecked++;
      const slug = row.id + '/' + row.style;
      const args = new URLSearchParams({ fx: slug, element });
      assert.equal(parseSelection(args).slug, slug);
      for (const event of [undefined, ...gameEvents(row)]) {
        if (event) withEvents++;
        const { code, task } = selection(row, element, pins, event);
        assert.doesNotMatch(task, /example: private|NaN|undefined\.children/);
        if (event) assert(task.includes(event.task));
        // Only local fixtures and built-in effect definitions supply these tokens.
        const attach = Function(
          'Object3D',
          'Vector3',
          code.replace(/^import .*\n/, '').replace('export function', 'function') + '\nreturn attachEffect',
        )(Object3D, Vector3);
        const { fx, log } = calls();
        const sockets = pins.map((pin) => socket(root, pin));
        playAt(fx, row, element, sockets[0], needsPair(row) ? sockets[1] : undefined, event);
        sockets.forEach((s) => s.removeFromParent());
        const before = root.children.length;
        const instance = attach(root, fx);
        instance.play();
        assert.deepEqual(log[0], log[1], row.id + ':' + element);
        instance.stop();
        instance.dispose();
        assert.equal(root.children.length, before);
        assert.equal(part.children.length, 0);
      }
    }
  }
  assert(ids.size > 0 && styles >= ids.size && callsChecked >= styles);
  console.log(ids.size, 'IDs,', styles, 'styles,', callsChecked, 'placements,', withEvents, 'event variants');
});

function triangle(edit) {
  const data = {
    asset: { version: '2.0' },
    nodes: [{ mesh: 0 }],
    scenes: [{ nodes: [0] }],
    buffers: [{ byteLength: 36 }],
    bufferViews: [{ buffer: 0, byteLength: 36 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    accessors: [{ bufferView: 0, count: 3, componentType: 5126, type: 'VEC3' }],
  };
  edit?.(data);
  const str = JSON.stringify(data);
  const json = Buffer.from(str.padEnd(Math.ceil(str.length / 4) * 4));
  const buffer = new ArrayBuffer(28 + json.length + 36);
  const bytes = Buffer.from(buffer);
  [0x46546c67, 2, buffer.byteLength, json.length, 0x4e4f534a].forEach((v, i) =>
    bytes.writeUInt32LE(v, i * 4),
  );
  json.copy(bytes, 20);
  bytes.writeUInt32LE(36, 20 + json.length);
  bytes.writeUInt32LE(0x004e4942, 24 + json.length);
  return buffer;
}

test('validate the embedded-only GLB subset before parsing', () => {
  inspectModel(triangle());
  assert.throws(() => inspectModel(triangle().slice(0, -1)));
  for (const change of [
    (d) => (d.images = [{ uri: 'texture.png' }]),
    (d) => (d.buffers[0].uri = 'mesh.bin'),
    (d) => (d.images = [{ mimeType: 'image/svg+xml', bufferView: 0 }]),
    (d) => (d.accessors[0].count = 6000000),
    (d) => (d.bufferViews[0].byteOffset = 12),
    (d) => (d.nodes[0].children = [0]),
    (d) => (d.extensionsUsed = ['KHR_draco_mesh_compression']),
  ])
    assert.throws(() => inspectModel(triangle(change)));
});
