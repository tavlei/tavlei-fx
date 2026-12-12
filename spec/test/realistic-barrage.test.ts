import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/sky_strike/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

const fx = read('barrage');
const cues = fx.emitters.filter(e => e.id.startsWith('spotter'));

it('every cue fires inside its phase and lands before linger', () => {
  expect(validateFxir(fx).ok).toBe(true);
  const end = fx.phases!.find(p => p.name === 'impact')!.end;
  for (const e of cues) {
    const phase = fx.phases!.find(p => p.name === e.phase)!;
    for (const b of e.bursts!) {
      expect(b.time).toBeLessThan(phase.end - phase.start);
      expect(phase.start + b.time + Number(e.lifetime)).toBeLessThan(end);
    }
  }
});

it('three groups are separated by rests longer than the contact flash', () => {
  const times = cues.flatMap(e => e.bursts!.map(b => fx.phases!.find(p => p.name === e.phase)!.start + b.time));
  const glow = Number(fx.emitters.find(e => e.id === 'hit_glow')!.lifetime);
  expect(times.filter((t, i) => i > 0 && t - times[i-1]! > glow)).toHaveLength(2);
  expect(times).toHaveLength(20);
});
