// Exercise a locally built release artifact with no dependency installation,
// from a different directory. Run with the same version as cli:bundle.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { strFromU8, unzipSync } from 'three/addons/libs/fflate.module.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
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
    combos.length,
    'scenes',
  );
} finally {
  await client.close();
  rmSync(root, { recursive: true, force: true });
}
