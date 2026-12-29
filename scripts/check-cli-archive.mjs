// Install the release tarball in an empty directory. Start the actual stdio
// process from a different working directory and exercise every advertised tool.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, globSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

function checkModuleExports({ run, base, file, dest, cwd }) {
  // Test the installed binary outside the repository. The runtime comes
  // from the package. Only the selected asset is read from the local root.
  const exportOne = (...args) => run('module', ...args);
  const landing = exportOne('nova/ring:ice', '--style', 'toon', '--event', 'landing');
  assert.equal(landing.filename, 'tavlei-nova-ring-toon-ice.mjs');
  assert.equal(landing.event, 'landing');
  assert.deepEqual(landing.assets, []);
  assert.match(landing.task, /landingPoint/);
  const original = readFileSync(join(cwd, landing.filename));
  assert.equal(original.length, landing.bytes);
  assert.match(original.toString('utf8').slice(0, 800), /at: landingPoint/);
  const args = ['nova/shard:ice', '--style', 'toon', '--event', 'landing'];
  const rejected = (expected, ...argv) => {
    const result = spawnSync(process.execPath, [file, ...argv], { cwd, encoding: 'utf8', timeout: 30000 });
    assert.ok(result.status > 0);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, expected);
  };
  rejected(/exists/, 'module', 'nova/ring:ice', '--style', 'toon');
  assert.ok(readFileSync(join(cwd, landing.filename)).equals(original));
  rejected(/--assets/, 'module', ...args);
  rejected(/--assets/, 'module', ...args, '--fetch', '--assets', cwd);
  rejected(/event/i, 'module', 'nova/ring:ice', '--style', 'toon', '--event', 'launch');
  rejected(/--style/, 'module', 'nova/ring:ice', '--style', 'missing');
  rejected(/exact effect/, 'module', '../unknown', '--fetch');
  rejected(/with module/, 'find', 'ice', '--fetch');
  rejected(/directory/, 'module', ...args, '--out', 'missing');
  assert.deepEqual(globSync('*.mjs', { cwd }), [landing.filename]);
  const output = join(cwd, 'export with spaces');
  mkdirSync(output);
  const item = exportOne(...args, '--out', output, '--assets', resolve('.'));
  assert.deepEqual(item.assets, ['assets/textures/toon/frost_flake.png']);
  const source = readFileSync(join(output, item.filename), 'utf8');
  assert.match(source, /landingPoint/);
  assert.ok(source.includes(readFileSync('textures/toon/frost_flake.png').toString('base64')));
  assert.ok(!source.includes('__TAVLEI_EFFECT__'));
  assert.ok(!source.includes(dest));
  assert.equal(globSync('**/*.png', { cwd: base }).length, 0);
  console.log('Module exports verified with and without textures. Existing file preserved.');
}

const input = process.argv[2];
if (!input) throw Error('Supply the path to the built tools archive');
const version =
  /^https:\/\/github\.com\/tavlei\/tavlei-fx\/releases\/download\/v(\d+\.\d+\.\d+-preview\.\d+)\/tavlei-fx-tools-\1\.tgz$/;
// Keep both entry points in sync without executing commands from Markdown.
function readSetup(path) {
  const markdown = readFileSync(path, 'utf8');
  const blocks = [...markdown.matchAll(/^```json\r?\n([\s\S]*?)^```/gm)];
  const setups = blocks.map(([, text]) => JSON.parse(text).mcpServers?.['tavlei-fx']).filter(Boolean);
  assert.equal(setups.length, 1, 'Expected one tavlei-fx MCP client example in ' + path);
  return setups[0];
}
const setup = readSetup('README.md');
assert.deepEqual(setup, readSetup('tools/cli/README.md'));
assert.equal(setup.command, 'npx');
const [yes, source, ...command] = setup.args;
assert.equal(yes, '--yes');
assert.ok(source.startsWith('--package=') && version.test(source.slice('--package='.length)));
assert.deepEqual(command, ['tavlei-fx', 'mcp']);
const pkg = version.test(input) ? input : resolve(input);
const dest = mkdtempSync(join(tmpdir(), 'tavlei cli '));
const cli = new Client({ name: 'tavlei-fx-check', version: '1.0.0' });
const npm = process.env.npm_execpath;
const check = (args, cwd) =>
  npm
    ? execFileSync(process.execPath, [npm, ...args], { cwd, encoding: 'utf8', timeout: 165000 })
    : execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, {
        cwd,
        encoding: 'utf8',
        timeout: 165000,
      });
try {
  writeFileSync(join(dest, 'package.json'), '{"private":true}\n');
  check(
    ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline', '--no-save', pkg],
    dest,
  );
  const base = join(dest, 'node_modules/tavlei-fx-tools');
  const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
  const spec = read(join(base, 'package.json'));
  const file = join(base, spec.bin['tavlei-fx']);
  const cwd = join(dest, 'another directory');
  mkdirSync(cwd);
  const defs = globSync('effects/*/*/*.fx.json', { cwd: base });
  const local = globSync('effects/*/*/*.fx.json');
  assert.equal(defs.length, local.length);
  for (const path of local) assert.deepEqual(read(join(base, path)), read(path));
  const expected = new Set(local.map((x) => x.replaceAll('\\', '/').split('/').slice(1, 3).join('/')));
  assert.ok(!spec.scripts);
  const run = (...args) =>
    JSON.parse(
      execFileSync(process.execPath, [file, ...args, '--json'], { cwd, encoding: 'utf8', timeout: 30000 }),
    );
  checkModuleExports({ run, base, file, dest, cwd });
  const list = run('list');
  assert.equal(list.effects.length, expected.size);
  const best = run('find', 'fireball', '--limit', '1');
  assert.equal(best.hits[0].id, 'projectile/orb');
  assert.equal(
    best.example.poster,
    'https://tavlei.github.io/tavlei-fx/catalog/thumbs/projectile/orb/toon.png',
  );
  assert.equal(globSync('frames/**/*', { cwd: base }).length, 0);
  assert.match(best.example.unity.source, /Fx\.Play\("projectile\/orb"/);
  assert.match(best.example.source, /fx\.play\('projectile\/orb:fire'/);
  const show = run('show', 'projectile/orb:ice');
  assert.ok(show.examples.some((x) => x.source.includes('orb:ice') && x.preview.includes('element=ice')));
  const diagnostics = [];
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [file, 'mcp'],
    cwd,
    stderr: 'pipe',
  });
  transport.stderr?.on('data', (chunk) => diagnostics.push(chunk.toString()));
  await cli.connect(transport);
  assert.equal(cli.getServerVersion()?.version, spec.version);
  const tools = await cli.listTools();
  assert.ok(
    tools.tools.every(
      (item) => item.annotations?.readOnlyHint === true && item.annotations.openWorldHint === false,
    ),
  );
  const request = async (name, args = {}) => {
    const response = await cli.callTool({ name, arguments: args });
    assert.ok(!response.isError, name + JSON.stringify(response.content).slice(0, 160));
    return JSON.parse(response.content[0].text);
  };
  assert.deepEqual(await request('find_effect', { phrase: 'fireball', limit: 1 }), best);
  assert.deepEqual(await request('show_effect', { id: 'projectile/orb:ice' }), show);
  const landing = run('find', 'ice ring on landing', '--limit', '1');
  assert.equal(landing.example.gameplay.event, 'landing');
  assert.match(landing.example.gameplay.three, /at: landingPoint/);
  assert.deepEqual(await request('find_effect', { phrase: 'ice ring on landing', limit: 1 }), landing);
  const launch = run('find', 'projectile/missile:fire', '--event', 'launch');
  assert.match(launch.example.gameplay.unity, /from: wand, to: target/);
  assert.deepEqual(
    await request('find_effect', { phrase: 'projectile/missile:fire', event: 'launch' }),
    launch,
  );
  const impact = run('show', 'impact/magic:neutral', '--event', 'hit');
  assert.match(impact.examples[0].gameplay.unity, /hitPoint/);
  assert.deepEqual(await request('show_effect', { id: 'impact/magic:neutral', event: 'hit' }), impact);
  const wings = await request('show_effect', { id: 'aura/wings:fire' });
  assert.deepEqual(wings, run('show', 'aura/wings:fire'));
  assert.ok(wings.examples.some((e) => e.style === 'realistic'));
  for (const e of wings.examples) {
    assert.ok(e.source.includes("fx.loop('aura/wings:fire', target,"));
    assert.equal(e.cleanup, 'handle.stop()');
  }
  assert.deepEqual(await request('list_effects', { role: 'nova' }), run('list', '--role', 'nova'));
  const { combos } = await request('list_combos');
  assert.equal(combos.length, 8);
  for (const combo of combos) {
    const result = await request('show_combo', { selection: combo.key, language: 'ts' });
    assert.ok(result.source.includes('playCombo'));
    for (const key of result.registryKeys)
      assert.ok(defs.map((p) => p.replaceAll('\\', '/')).includes('effects/' + key + '.fx.json'));
  }
  assert.equal(
    (await cli.callTool({ name: 'show_effect', arguments: { id: 'missing/not_an_effect' } })).isError,
    true,
  );
  assert.deepEqual(diagnostics, []);
  console.log(
    'Installed and tested',
    spec.name,
    spec.version,
    expected.size,
    'IDs,',
    defs.length,
    'definitions,',
    tools.tools.length,
    'stdio tools,',
    combos.length,
    'combos',
  );
} finally {
  await cli.close();
  rmSync(dest, { recursive: true, force: true });
}
