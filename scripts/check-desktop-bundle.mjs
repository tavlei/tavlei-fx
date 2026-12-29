// Exercise a locally built release artifact with no dependency installation,
// from a different directory. Run with the same version as cli:bundle.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { strFromU8, unzipSync } from 'three/addons/libs/fflate.module.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { addFrames } from './pack-frames.mjs';
import { chromium } from 'playwright';
import { addCatalog } from './cli-data.mjs';

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+-preview\.\d+$/.test(version ?? '')) throw Error('Supply a preview version');
const files = unzipSync(readFileSync('out/tavlei-fx-' + version + '.mcpb'));
const json = (f) => JSON.parse(strFromU8(files[f]));
const manifest = json('manifest.json');
const bin = 'tools/cli/bin/tavlei-fx.mjs';
assert.equal(manifest.version, version);
assert.equal(manifest.server.type, 'node');
assert.equal(manifest.server.entry_point, bin);
assert.deepEqual(manifest.server.mcp_config, { command: 'node', args: ['${__dirname}/' + bin] });
assert.ok(strFromU8(files['THIRD-PARTY-NOTICES.txt']).includes('@modelcontextprotocol/sdk'));
assert.equal(Buffer.from(files[manifest.icon]).readUInt32BE(16), 512);
const allow = [bin, 'icon.png', 'manifest.json', 'LICENSE', 'THIRD-PARTY-NOTICES.txt'];
const effects = new Set();
const count = addCatalog((name, data) => {
  allow.push(name);
  assert.equal(strFromU8(files[name]), data, name);
  if (name.startsWith('effects/')) effects.add(JSON.parse(data).id);
});
const frames = [];
const frameCount = addFrames((name, data) => {
  allow.push(name);
  assert.equal(strFromU8(files[name]), data, name);
  frames.push(JSON.parse(data));
});
const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const p = await browser.newPage({ offline: true });
  for (let i = 0; i < frames.length; i += 24) {
    const batch = frames.slice(i, i + 24);
    const issues = await p.evaluate(async (records) => {
      const problems = [];
      for (const { key, jpeg, steps } of records) {
        const image = new Image();
        image.src = 'data:image/jpeg;base64,' + jpeg;
        await image.decode();
        if (image.width !== steps.length * 195 - 3 || image.height !== 215) problems.push(key + ' size');
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(image, 0, 0);
        for (let n = 0; n < steps.length; n++) {
          const pixels = ctx.getImageData(n * 195, 0, 192, 192).data;
          let signal = 0;
          for (let j = 0; j < pixels.length; j += 4) {
            if (Math.abs(pixels[j] - 16) + Math.abs(pixels[j + 1] - 16) + Math.abs(pixels[j + 2] - 20) > 29)
              signal++;
          }
          if (signal < 3) problems.push(key + ' empty sample ' + n);
        }
      }
      return problems;
    }, batch);
    assert.deepEqual(issues, []);
  }
} finally {
  await browser.close();
}
assert.deepEqual(Object.keys(files).sort(), allow.sort());

const root = mkdtempSync(join(tmpdir(), 'Tavlei FX extension ')),
  client = new Client({ name: 'tavlei-bundle-check', version: '1.0.0' });
try {
  const bundle = join(root, 'bundle'),
    cwd = join(root, 'empty');
  mkdirSync(cwd);
  for (const key of allow) {
    const path = join(bundle, key);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, files[key], { flag: 'wx' });
  }
  const args = manifest.server.mcp_config.args.map((v) => v.replace('${__dirname}', bundle));
  const transport = new StdioClientTransport({ command: process.execPath, args, cwd, stderr: 'pipe' });
  const messages = [];
  transport.stderr?.on('data', (buf) => messages.push(String(buf)));
  await client.connect(transport);
  assert.equal(client.getServerVersion().version, version);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), manifest.tools.map((t) => t.name).sort());
  assert.ok(
    tools.every((t) => t.annotations?.readOnlyHint === true && t.annotations.openWorldHint === false),
  );
  async function ask(name, args = {}) {
    const r = await client.callTool({ name, arguments: args });
    assert.ok(!r.isError, JSON.stringify(r.content[0]).slice(0, 145));
    return JSON.parse(r.content[0].text);
  }
  const available = await ask('list_effects');
  assert.equal(available.effects.length, effects.size);
  const find = await ask('find_effect', { phrase: 'fireball', limit: 1 });
  assert.equal(find.hits[0].id, 'projectile/orb');
  assert.ok(find.example.unity.source.includes('Fx.Play("projectile/orb"'));
  assert.ok(find.example.source.includes("fx.play('projectile/orb:fire'"));
  assert.ok(files['effects/' + find.example.registryKey + '.fx.json']);
  const orb = await ask('show_effect', { id: 'projectile/orb:ice' });
  assert.ok(orb.examples.some((r) => r.preview.includes('element=ice') && r.source.includes('orb:ice')));
  assert.equal(
    find.example.poster,
    'https://tavlei.github.io/tavlei-fx/catalog/thumbs/projectile/orb/toon.png',
  );
  assert.equal(
    orb.examples[0].poster,
    'https://tavlei.github.io/tavlei-fx/catalog/thumbs/projectile/orb/toon.ice.png',
  );
  const launch = await ask('find_effect', { phrase: 'projectile/missile:fire', event: 'launch' });
  assert.match(launch.example.gameplay.three, /from: wand, to: target/);
  assert.match(launch.example.gameplay.unity, /from: wand, to: target/);
  const visual = tools.filter((t) => t.inputSchema.properties?.frames);
  assert.deepEqual(visual.map((t) => t.name).sort(), ['find_effect', 'show_effect']);
  for (const [name, args] of [
    ['find_effect', { phrase: 'ice nova', style: 'toon' }],
    ['find_effect', { phrase: 'огненные крылья в полёте', event: 'flight' }],
    ['show_effect', { id: 'aura/wings' }],
    ['show_effect', { id: 'slash/ground', event: 'swing' }],
    ['show_effect', { id: 'projectile/orb:ice' }],
    ['find_effect', { phrase: 'снегопад' }],
  ]) {
    const first = await client.callTool({ name, arguments: args });
    assert.equal(first.content.length, 1);
    const pictures = await client.callTool({ name, arguments: { ...args, frames: true } });
    assert.ok(!pictures.isError);
    assert.deepEqual(pictures.content[0], first.content[0]);
    const text = JSON.parse(first.content[0].text);
    const examples = text.examples ?? [text.example];
    assert.equal(pictures.content.length, 1 + 2 * examples.length);
    for (const [index, ex] of examples.entries()) {
      const record = json('frames/' + ex.registryKey + '.' + ex.element + '.json');
      const caption = pictures.content[index * 2 + 1],
        item = pictures.content[index * 2 + 2];
      assert.equal(caption.type, 'text');
      assert.ok(caption.text.includes(ex.registryKey + ' · ' + ex.element));
      for (const step of record.steps) assert.ok(caption.text.includes((step / 60).toFixed(2) + ' s'));
      assert.deepEqual(item, { type: 'image', mimeType: 'image/jpeg', data: record.jpeg });
    }
  }
  const { combos } = await ask('list_combos');
  assert.equal(combos.length, 8);
  for (const { key } of combos) {
    const demo = await ask('show_combo', { selection: key, language: 'ts' });
    assert.ok(demo.source.includes('playCombo'));
    for (const ref of demo.registryKeys) assert.ok(files['effects/' + ref + '.fx.json']);
  }
  const invalid = await client.callTool({ name: 'show_effect', arguments: { id: 'no/such_effect' } });
  assert.equal(invalid.isError, true);
  assert.deepEqual(messages, []);
  console.log(
    'Passed',
    tools.length,
    'read-only tools,',
    effects.size,
    'IDs,',
    count,
    'FXIR files,',
    frameCount,
    'decoded local previews,',
    combos.length,
    'scenes',
  );
} finally {
  await client.close();
  rmSync(root, { recursive: true, force: true });
}
