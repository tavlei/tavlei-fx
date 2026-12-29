// Compile all generated C# catalog calls against the real Tavlei FX API.
// Requires .NET 10 and the managed Unity 6 assemblies. This checks signatures,
// not rendering. Usage: node --import tsx scripts/check-unity-calls.mjs <dir>
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { loadCore, showEffect } from '../tools/cli/src/core.ts';
import { buildSearchData } from './home-search.ts';
import { gameEvents } from './game-events.mjs';
import { unityExample } from './effect-call.mjs';
import { shots, snippet } from '../examples/impact/story.mjs';
import { looks, snippet as wings } from '../examples/flight/flight.mjs';
import { spells, spellExample } from '../examples/fiber/spells.mjs';

const managed = process.argv[2] || process.env.UNITY_MANAGED;
if (!managed || !existsSync(join(managed, 'UnityEngine.CoreModule.dll')))
  throw Error('Pass the Unity 6 directory containing UnityEngine.CoreModule.dll');
const core = loadCore();
const methods = [];
for (const [id, styles] of core.files) {
  for (const element of new Set([...styles.values()].flat())) {
    const result = showEffect(core, id + ':' + element);
    if (!result.ok || !result.examples.length) throw Error(id);
    for (const { unity } of result.examples) {
      methods.push(
        'void Sample' +
          methods.length +
          '(Transform target) { ' +
          unity.source +
          ' ' +
          (unity.cleanup ?? '') +
          ' }',
      );
    }
  }
}
if (!methods.length) throw Error('Empty catalog');
const baseCalls = methods.length;
for (const row of buildSearchData().variants) {
  for (const event of gameEvents(row)) {
    const type = event.live ? 'Transform' : 'Vector3';
    const args = [event.at, event.from, event.to].filter(Boolean).map((name) => type + ' ' + name);
    if (event.key === 'status') args.push('float durationSeconds');
    for (const element of row.elements) {
      const { source, cleanup } = unityExample(row, element, event.key);
      methods.push(
        'void Event' +
          methods.length +
          '(' +
          args.join(', ') +
          ') { ' +
          source +
          ' ' +
          (cleanup ?? '') +
          ' }',
      );
    }
  }
}
console.log('Checking', methods.length - baseCalls, 'event-specific calls');
methods.push(
  'void ShieldHit(Transform target) { var shield = Fx.Loop("shield/dome", target, element: "arcane"); shield.Proc(); shield.Stop(); }',
);
for (const [i] of spells.entries()) {
  methods.push(
    'void Cast' + i + '(Transform wand, Transform target) { ' + spellExample(i, 'unity').source + ' }',
  );
  methods.push(
    'void Volley' +
      i +
      '(Transform wand, Transform[] targets, System.Action onAllHits) { ' +
      spellExample(i, 'unity', true).source +
      ' }',
  );
}
for (const [i, shot] of shots.entries()) {
  methods.push('void Impact' + i + '(Transform muzzle, Transform target) { ' + snippet(shot, 'unity') + ' }');
}
for (const [i, look] of looks.entries()) {
  const source = wings(look, 'unity').replace(/^using [^;]+;\s*/gm, '');
  methods.push(source.replace('class FlightWings', 'class FlightWings' + i));
}
methods.push(readFileSync('examples/footfalls/FootContact.cs', 'utf8').replace(/^using [^;]+;\s*/gm, ''));
mkdirSync('out', { recursive: true });
const tmp = mkdtempSync(resolve('out', 'unity-api-'));
try {
  const body = [
    'using UnityEngine;',
    'using Tavlei.Fx;',
    'class Examples : MonoBehaviour {',
    ...methods,
    '}',
  ];
  writeFileSync(join(tmp, 'Examples.cs'), body.join('\n'));
  const proj = join(tmp, 'Examples.csproj');
  writeFileSync(
    proj,
    [
      '<Project Sdk="Microsoft.NET.Sdk">',
      '  <PropertyGroup><TargetFramework>net10.0</TargetFramework><LangVersion>9.0</LangVersion></PropertyGroup>',
      '  <ItemGroup>',
      '    <Compile Include="../../runtimes/unity/Runtime/Core/**/*.cs" />',
      '    <Compile Include="../../runtimes/unity/Runtime/Unity/**/*.cs" />',
      '    <PackageReference Include="Newtonsoft.Json" Version="13.0.3" />',
      '    <Reference Include="$(TavleiUnityManaged)/UnityEngine.*Module.dll"><Private>false</Private></Reference>',
      '  </ItemGroup>',
      '</Project>',
    ].join('\n'),
  );
  execFileSync('dotnet', ['build', proj, '--nologo', '-v:q'], {
    env: { ...process.env, TavleiUnityManaged: resolve(managed) },
    stdio: 'inherit',
  });
  console.log(
    'Compiled',
    methods.length,
    'examples for',
    core.files.size,
    'effects against Unity and the C# runtime',
  );
} finally {
  rmSync(tmp, { force: true, recursive: true });
}
