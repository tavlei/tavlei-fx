import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { createRunner, type Runner } from '../src/render';

// A death sub emitter listed before its parent (as in confetti, fireworks, barrage, petrify) drew each new sub particle
// as a full white sprite for one frame: the parent's update spawns it after the sub system was already stepped, so the
// batch drew quarks' start colour (white x intensity, alpha 1) before the colour ramp ran (sub-emitters.ts
// lookAtSpawn). The sub ramp here is pure red and the parent is invisible: any green in a frame is that white sprite.
const red = [{ t: 0, color: '#ff0000', a: 0.6 }, { t: 1, color: '#ff0000', a: 0.6 }];
const black = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];
const render = { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 };

const fx = {
  fxir: '1.0', id: 'test/sub_death_first_frame', style: 'toon',
  taxonomy: { role: 'impact', attach: ['world'], lifecycle: 'one_shot', intensity: 'medium', perf: 'light' },
  duration: 1, seed: 1, phases: [{ name: 'impact', start: 0, end: 0.6 }], motion: { kind: 'none' },
  defaultElement: 'neutral', elements: { neutral: { gradients: {} } },
  emitters: [
    { id: 'pop', sub: true, anchor: 'source', loop: false, maxParticles: 200, lifetime: 0.3, speed: 1, size: 0.4,
      rate: 0, bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
      colorOverLifetime: red, render },
    { id: 'spark', phase: 'impact', anchor: 'source', loop: true, maxParticles: 100, lifetime: 0.2, speed: 1.5, size: 0.2,
      rate: 15, bursts: [], shape: { type: 'sphere', radius: 0.3 }, space: 'world', colorOverLifetime: black, render,
      subEmitters: [{ trigger: 'death', emitter: 'pop' }] },
  ],
};

/** Pixels with green: the red sub ramp adds none to the #101014 background, a white sprite does. */
const green = (png: Buffer) => {
  const p = PNG.sync.read(png);
  let n = 0;
  for (let k = 0; k < p.data.length; k += 4) if (p.data[k + 1]! > 0x30) n++;
  return n;
};
const reds = (png: Buffer) => {
  const p = PNG.sync.read(png);
  let n = 0;
  for (let k = 0; k < p.data.length; k += 4) if (p.data[k]! > 0x60) n++;
  return n;
};

describe('death sub particles draw their ramp from their first frame', () => {
  let runner: Runner;
  let tmp: string;
  beforeAll(async () => {
    runner = await createRunner();
    tmp = mkdtempSync(join(tmpdir(), 'sub-death-'));
  }, 120_000);
  afterAll(async () => {
    await runner.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('no frame of a 60 fps video has a white sprite', async () => {
    const path = join(tmp, 'sub-death.fx.json');
    writeFileSync(path, JSON.stringify(fx));
    const f = (await runner.run({ fxPath: path, seed: 1, video: { fps: 60 } })).frames;
    expect(f.length).toBeGreaterThan(40);
    f.forEach((png, i) => expect(green(png), `frame ${i}`).toBe(0));
    expect(Math.max(...f.map(reds))).toBeGreaterThan(200); // the sub particles are there
  }, 240_000);
});
