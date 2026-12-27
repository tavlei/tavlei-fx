import { expect, it } from 'vitest';
import { carried } from '../src/bands';
import { fade } from '../src/layers';
import { bindPoint, inks, inscription, thread } from '../src/channel';
import type { Vec3 } from '../src/fxir';
const gold = fade('#ffdfad', '#ff5900');
const line: Vec3[] = [
  [0, 0, 0],
  [1, 0, 0],
  [1, 2, 0],
  [2, 2, 0],
];

it('places stroke starts by path length and keeps mapping away from carriers', () => {
  const chain = inscription('script', line, 0.04, 1, 1, gold, { time: 0.1 });
  expect(chain.filter((e) => !e.sub).map((e) => e.bursts[0]!.time)).toEqual([0.1, 0.35, 0.85]);
  expect(Object.keys(inks(chain, { script: gold }))).toEqual(['script_0', 'script_1', 'script_2']);
  expect(() => inks(chain, { scr: gold })).toThrow();
  expect(() => inks(chain, { script: gold, script_0: gold })).toThrow();
  expect(() => inscription('zero', [line[0]!, line[0]!], 1, 1, 1, gold)).toThrow();
});
it('catches a flying mote at the intended height even on a fractional frame', () => {
  const from: Vec3 = [-0.61, 0.2, 0.36],
    to: Vec3 = [0.84, 1.4, -0.27];
  for (const life of [0.28, 0.6, 1.07]) {
    const [carrier, light] = thread('spark', from, to, 0.038, life, gold, { rise: 0.46, aim: true, tail: 0.5 });
    const born = carried(carrier!.velocity!, 0.05);
    const displacement = carried(light!.velocity!, life, light!.gravity);
    expect(light!.aim).toBe(true);
    for (let j = 0; j < 3; j++) expect(born[j]! + displacement[j]!).toBeCloseTo(to[j]!, 5);
  }
});

it('keeps the burst, the carrier and the visible marker at one point', () => {
  const aim = thread('point', line[0]!, line[1]!, 0.113, 0.48, gold);
  const target = bindPoint('target', aim);
  expect(target.every((e) => e.anchor === 'target')).toBe(true);
  expect(aim.every((e) => e.anchor === 'source')).toBe(true);
  expect(() => bindPoint('source', [{ ...aim[0]!, aim: true }])).toThrow();
  expect(() => bindPoint('source', [{ ...aim[0]!, anchor: 'projectile' }])).toThrow();
});
