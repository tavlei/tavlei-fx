import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRunner, type Runner } from '../src/render';
import { cameraFor, viewFor } from '../src/view';

const rig = JSON.parse(readFileSync(resolve(__dirname, '../../../spec/render-rig.json'), 'utf8'));
const orbPath = resolve(__dirname, '../../../effects/projectile/orb/toon.fx.json');

describe('rig views (pure)', () => {
  it('side is the rig camera itself (reference frames unchanged); elevated comes from views', () => {
    expect(cameraFor(rig, 'side')).toBe(rig.camera);
    const e = cameraFor(rig, 'elevated');
    expect(e.lookAt).toEqual(rig.camera.lookAt);
    // higher than the default camera: at least 30 degrees above the effect plane (the default is about 5)
    const up = (c: { position: number[]; lookAt: number[] }) =>
      (Math.atan2(c.position[1]! - c.lookAt[1]!, Math.hypot(c.position[0]! - c.lookAt[0]!, c.position[2]! - c.lookAt[2]!)) * 180) / Math.PI;
    expect(up(rig.camera)).toBeLessThan(6);
    expect(up(e)).toBeGreaterThan(30);
  });

  it('a request wins over the effect hint, which wins over side; unknown views throw', () => {
    expect(viewFor({})).toBe('side');
    expect(viewFor({ rigView: 'elevated' })).toBe('elevated');
    expect(viewFor({ rigView: 'elevated' }, 'side')).toBe('side');
    expect(viewFor({}, 'elevated')).toBe('elevated');
    expect(() => viewFor({}, 'top')).toThrow(/unknown view "top"/);
  });
});

describe('rig views (render)', () => {
  let runner: Runner;
  let tmp: string;
  beforeAll(async () => {
    runner = await createRunner();
    tmp = mkdtempSync(join(tmpdir(), 'rig-view-'));
  }, 120_000);
  afterAll(async () => {
    await runner.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('default and --view side are byte-identical; elevated (request or effect rigView) differs', async () => {
    const frame = async (fxPath: string, view?: string) => (await runner.run({ fxPath, seed: 1, view })).frames[6]!;
    const def = await frame(orbPath);
    expect((await frame(orbPath, 'side')).equals(def)).toBe(true);
    const elevated = await frame(orbPath, 'elevated');
    expect(elevated.equals(def)).toBe(false);
    const hinted = join(tmp, 'orb-elevated.fx.json');
    writeFileSync(hinted, JSON.stringify({ ...JSON.parse(readFileSync(orbPath, 'utf8')), rigView: 'elevated' }));
    expect((await frame(hinted)).equals(elevated)).toBe(true);
    expect((await frame(hinted, 'side')).equals(def)).toBe(true);
  }, 240_000);
});
