import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  stage,
  highlands,
  bastions,
  treasury,
  familiars,
  crossings,
  traces,
  honors,
  nozzles,
  outpost,
  regalia,
  wonders,
  guardians,
  procession,
  guilds,
  eddies,
  upheaval,
  keepsakes,
  docklands,
  artillery,
  gateways,
  dungeon,
  bestiary,
  midway,
  hamlets,
  springs,
  currents,
  beacons,
  battlewear,
  apothecary,
  coats,
  solidify,
  figure,
  vortexTrail,
} from '../src/summoning';
import { fade } from '../src/layers';
import { carried } from '../src/bands';

const sources = [
  [highlands, 'highlands'],
  [bastions, 'bastions'],
  [treasury, 'treasury'],
  [familiars, 'familiars'],
  [crossings, 'crossings'],
  [traces, 'traces'],
  [honors, 'honors'],
  [nozzles, 'nozzles'],
  [outpost, 'outpost'],
  [regalia, 'regalia'],
  [wonders, 'wonders'],
  [guardians, 'guardians'],
  [procession, 'procession'],
  [guilds, 'guilds'],
  [eddies, 'eddies'],
  [upheaval, 'upheaval'],
  [keepsakes, 'keepsakes'],
  [docklands, 'docklands'],
  [artillery, 'artillery'],
  [gateways, 'gateways'],
  [dungeon, 'dungeon'],
  [bestiary, 'bestiary'],
  [midway, 'midway'],
  [hamlets, 'hamlets'],
  [springs, 'springs'],
  [currents, 'currents'],
  [beacons, 'beacons'],
  [battlewear, 'battlewear'],
  [apothecary, 'apothecary'],
] as const;

it('assigns each procedural mesh to exactly one generator', () => {
  const names = sources.flatMap(([entries]) => Object.keys(entries));
  expect(new Set(names).size).toBe(names.length);
});

it('keeps source and material information next to each shape', () => {
  for (const name of Object.keys(coats) as Array<keyof typeof coats>) {
    const model = figure(name);
    expect(model.texture).toEqual({ file: 'textures/procedural/' + coats[name] + '.png' });
    expect(model.mesh).toEqual({ file: 'meshes/' + name + '.mesh.json' });
    const read = (p: string) => JSON.parse(readFileSync(new URL('../../' + p, import.meta.url), 'utf8'));
    const path = 'meshes/' + name + '.mesh.json',
      source = read(path + '.provenance.json');
    expect(source.generator.script).toBe(
      'tools/meshes/' + (sources.find(([forms]) => name in forms)?.[1] ?? 'menagerie') + '.mjs',
    );
    expect(source.output_licence).toBe('CC0-1.0');
    const geometry = read(path);
    expect(geometry.indices).toHaveLength(source.triangles * 3);
    expect(geometry.normals.length).toEqual(geometry.positions.length);
    expect(geometry.uvs.length).toBe((geometry.positions.length / 3) * 2);
    if (['emberkit', 'mole', 'chick', 'puddle_sprite', 'lantern_bug'].includes(name)) {
      // A collapsed ellipsoid can have unit vertex normals and still have no volume.
      const volume = (geometry.positions as number[]).reduce((v, _, i, p) => {
        if (i % 9) return v;
        const [a, b, c, x, y, z, u, w, k] = p.slice(i, i + 9) as [
          number,
          number,
          number,
          number,
          number,
          number,
          number,
          number,
          number,
        ];
        return v + (a * (y * k - z * w) - b * (x * k - z * u) + c * (x * w - y * u)) / 6;
      }, 0);
      expect(volume).toBeGreaterThan(name === 'lantern_bug' ? 0.02 : 0.27);
    }
  }
});
it('places both the root and its light trail at the intended anchor', () => {
  const [setup, body] = stage('test', 'wanderer', [0.17, 0.122, 0.04], 0.381, 0.96, 1.6, {
    anchor: 'target',
    phase: 'impact',
  });
  expect(setup!.bursts[0]!.time).toBe(0.381);
  expect(setup!.anchor).toBe('target');
  expect(body!.anchor).toBe('target');
  expect(carried(setup!.velocity!, 0.05)[1]).toBeCloseTo(0.122);
  const ribbon = vortexTrail('orbit', 'release', 0.75, 0.961, 0.222, -0.71, 1.227, 0.58, 0.85, fade('#dbfebe'));
  expect(ribbon.filter((e) => e.sub)).toHaveLength(15);
  expect(() => solidify('#abcdef', 0.61, 0.602)).toThrow();
});
