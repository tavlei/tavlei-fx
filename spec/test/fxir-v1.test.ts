import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { FxirSchema, NODE_ORDER, buildEffects, checkTaxonomyRefs, loadTaxonomy, validateFxir, type Fxir } from '../src/index';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const fixture = (name: string): any => JSON.parse(readFileSync(here(`./fixtures/${name}.json`), 'utf8'));

function errorsOf(json: unknown): string[] {
  const r = validateFxir(json);
  if (r.ok) throw new Error('expected validation to fail');
  return r.errors;
}

const temps: string[] = [];
afterEach(() => {
  while (temps.length) rmSync(temps.pop()!, { recursive: true, force: true });
});

describe('FXIR v1 schema', () => {
  it('validates loop-min, compound-min, mesh-min', () => {
    for (const name of ['loop-min', 'compound-min', 'mesh-min']) {
      const r = validateFxir(fixture(name));
      expect(r.ok ? [] : r.errors, name).toEqual([]);
    }
  });

  it('render.cull: none | back | front on mesh emitters (absent = back); other modes and values rejected', () => {
    for (const c of ['none', 'back', 'front']) {
      const j = fixture('mesh-min');
      j.emitters[0].render.cull = c;
      const r = validateFxir(j);
      expect(r.ok ? [] : r.errors, c).toEqual([]);
    }
    const bad = fixture('mesh-min');
    bad.emitters[0].render.cull = 'both';
    expect(errorsOf(bad).some((e) => e.startsWith('emitters[0].render.cull'))).toBe(true);
    const sprite = fixture('loop-min');
    sprite.emitters[0].render.cull = 'back';
    expect(errorsOf(sprite).some((e) => e.startsWith('emitters[0].render.cull') && e.includes('mesh'))).toBe(true);
  });

  it('rigView: side | elevated (a render-rig hint); other values rejected', () => {
    for (const v of ['side', 'elevated']) {
      const j = fixture('loop-min');
      j.rigView = v;
      const r = validateFxir(j);
      expect(r.ok ? [] : r.errors, v).toEqual([]);
    }
    const j = fixture('loop-min');
    j.rigView = 'top';
    expect(errorsOf(j).some((e) => e.startsWith('rigView'))).toBe(true);
  });

  it('rejects v0 file with a message naming fxir "0.1" and "1.0"', () => {
    const j = fixture('loop-min');
    j.fxir = '0.1';
    const text = errorsOf(j).join('\n');
    expect(text).toMatch(/^fxir: /m);
    expect(text).toContain('"0.1"');
    expect(text).toContain('"1.0"');
  });

  it('rejects proc not starting at 0', () => {
    const j = fixture('compound-min');
    j.phases[0] = { name: 'proc', start: 0.1, end: 0.4 };
    expect(errorsOf(j).some((e) => e.startsWith('phases[0]') && e.includes('proc'))).toBe(true);
  });

  it('rejects phases out of order (proc is exempt)', () => {
    const j = fixture('compound-min');
    expect(validateFxir(j).ok).toBe(true); // proc overlaps intro and is listed first: fine
    j.phases[2] = { name: 'loop', start: 0.1, end: 1.2 };
    expect(errorsOf(j).some((e) => e.startsWith('phases[2]'))).toBe(true);
  });

  it('rejects one_shot with a loop phase', () => {
    const j = fixture('mesh-min');
    j.duration = 1;
    j.phases.push({ name: 'loop', start: 0.8, end: 0.9 });
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('phases[4]') && e.includes('one_shot'))).toBe(true);
  });

  it('rejects loop lifecycle without a loop phase, and with impact or proc', () => {
    const j = fixture('loop-min');
    j.phases[1].name = 'impact';
    j.emitters[0].phase = 'impact';
    const text = errorsOf(j).join('\n');
    expect(text).toMatch(/needs a "loop" phase/);
    expect(text).toMatch(/phases\[1\].*impact/);
  });

  it('rejects compound lifecycle without a proc phase', () => {
    const j = fixture('compound-min');
    j.phases.shift();
    j.emitters = j.emitters.filter((e: any) => e.phase !== 'proc');
    expect(errorsOf(j).join('\n')).toMatch(/needs a "proc" phase/);
  });

  it('rejects an emitter whose phase is not in phases', () => {
    const j = fixture('mesh-min');
    j.emitters[0].phase = 'travel';
    expect(errorsOf(j).some((e) => e.startsWith('emitters[0].phase') && e.includes('travel'))).toBe(true);
  });

  it('rejects non-sub emitter without a phase', () => {
    const j = fixture('mesh-min');
    delete j.emitters[0].phase;
    expect(errorsOf(j).some((e) => e.startsWith('emitters[0].phase'))).toBe(true);
  });

  it('rejects sub emitter with a phase', () => {
    const j = fixture('compound-min');
    j.emitters[1].phase = 'loop';
    expect(errorsOf(j).some((e) => e.startsWith('emitters[1].phase') && e.includes('sub'))).toBe(true);
  });

  it('rejects unreferenced sub emitter', () => {
    const j = fixture('compound-min');
    delete j.emitters[0].subEmitters;
    expect(errorsOf(j).some((e) => e.startsWith('emitters[1]') && e.includes('"ember"'))).toBe(true);
  });

  it('rejects subEmitters naming an unknown or non-sub emitter', () => {
    const j = fixture('compound-min');
    j.emitters[0].subEmitters = [{ trigger: 'death', emitter: 'embr' }, { trigger: 'birth', emitter: 'proc_flash' }];
    j.emitters[1].phase = undefined;
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('emitters[0].subEmitters[0].emitter') && e.includes('"ember"'))).toBe(true);
    expect(errs.some((e) => e.startsWith('emitters[0].subEmitters[1].emitter') && e.includes('sub'))).toBe(true);
  });

  it('rejects nested sub emitter', () => {
    const j = fixture('compound-min');
    j.emitters.push({ ...structuredClone(j.emitters[1]), id: 'ash' });
    j.emitters[1].subEmitters = [{ trigger: 'death', emitter: 'ash' }];
    expect(errorsOf(j).some((e) => e.startsWith('emitters[1].subEmitters') && e.includes('one level'))).toBe(true);
  });

  it('rejects mesh mode without a mesh', () => {
    const j = fixture('mesh-min');
    delete j.emitters[0].render.mesh;
    expect(errorsOf(j).some((e) => e.startsWith('emitters[0].render.mesh'))).toBe(true);
  });

  it('rejects rotation3d outside mesh mode', () => {
    const j = fixture('mesh-min');
    j.emitters[0].render.mode = 'billboard';
    delete j.emitters[0].render.mesh;
    expect(errorsOf(j).some((e) => e.startsWith('emitters[0].rotation3d'))).toBe(true);
  });

  it('rejects nodes out of order (message lists NODE_ORDER)', () => {
    const j = fixture('mesh-min');
    j.materials.edge.nodes.reverse();
    const errs = errorsOf(j);
    const msg = errs.find((e) => e.startsWith('materials.edge.nodes'));
    expect(msg).toBeDefined();
    expect(msg).toContain(NODE_ORDER.join(' → '));
  });

  it('rejects a node used twice', () => {
    const j = fixture('mesh-min');
    j.materials.edge.nodes.push({ node: 'fresnel', power: 1, bias: 0 });
    expect(errorsOf(j).some((e) => e.startsWith('materials.edge.nodes[3]') && e.includes('once'))).toBe(true);
  });

  it('rejects dissolve without noise', () => {
    const j = fixture('loop-min');
    j.materials.flame.nodes = j.materials.flame.nodes.filter((n: any) => n.node !== 'noise' && n.node !== 'ramp');
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('materials.flame.nodes[1]') && e.includes('dissolve') && e.includes('noise'))).toBe(true);
  });

  it('rejects ramp on mask without noise', () => {
    const j = fixture('loop-min');
    j.materials.flame.nodes = j.materials.flame.nodes.filter((n: any) => n.node !== 'noise' && n.node !== 'dissolve');
    expect(errorsOf(j).some((e) => e.startsWith('materials.flame.nodes[1]') && e.includes('ramp'))).toBe(true);
  });

  it('rejects flipbook without textureSheet', () => {
    const j = fixture('loop-min');
    delete j.emitters[0].textureSheet;
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('emitters[0].render.material') && e.includes('flipbook') && e.includes('textureSheet'))).toBe(true);
  });

  it('accepts refraction on an alpha-blended emitter; rejects it on an additive one', () => {
    const j = fixture('mesh-min');
    j.materials.haze = { nodes: [{ node: 'refraction', strength: 0.03, scale: 2, scroll: [0, 0.5], source: 'noise' }] };
    j.emitters[0].render.material = 'haze';
    j.emitters[0].render.blend = 'alpha';
    expect(validateFxir(j).ok).toBe(true);
    j.emitters[0].render.blend = 'additive';
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('emitters[0].render.material') && e.includes('refraction') && e.includes('alpha'))).toBe(true);
  });

  it('rejects a refraction source that is not noise, radial or normal', () => {
    const j = fixture('mesh-min');
    j.materials.haze = { nodes: [{ node: 'refraction', strength: 0.03, scale: 2, scroll: [0, 0], source: 'uv' }] };
    expect(errorsOf(j).some((e) => e.startsWith('materials.haze.nodes[0].source'))).toBe(true);
  });

  it('rejects gradient with 9 keys (path names the emitter)', () => {
    const j = fixture('mesh-min');
    j.emitters[0].colorOverLifetime = Array.from({ length: 9 }, (_, i) => ({ t: i / 8, color: '#ffffff', a: 1 }));
    expect(errorsOf(j).some((e) => e.startsWith('emitters[0].colorOverLifetime') && e.includes('8'))).toBe(true);
    j.emitters[0].colorOverLifetime = j.emitters[0].colorOverLifetime.slice(1);
    expect(validateFxir(j).ok).toBe(true);
  });

  it('rejects unknown material key', () => {
    const j = fixture('mesh-min');
    j.emitters[0].render.material = 'edje';
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('emitters[0].render.material') && e.includes('"edge"'))).toBe(true);
  });

  it('rejects a light in a phase the effect does not have', () => {
    const j = fixture('compound-min');
    j.lights[0].phase = 'impact';
    expect(errorsOf(j).some((e) => e.startsWith('lights[0].phase'))).toBe(true);
  });

  it('rejects texture files outside textures/ and meshes without .mesh.json', () => {
    const j = fixture('mesh-min');
    j.emitters[0].render.texture = { file: '../secret.png' };
    j.emitters[0].render.mesh = { file: 'meshes/blade.glb' };
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('emitters[0].render.texture'))).toBe(true);
    expect(errs.some((e) => e.startsWith('emitters[0].render.mesh'))).toBe(true);
  });

  it('exported schema equals z.toJSONSchema(FxirSchema)', () => {
    const onDisk = JSON.parse(readFileSync(here('../fxir.schema.json'), 'utf8'));
    expect(onDisk).toEqual(JSON.parse(JSON.stringify(z.toJSONSchema(FxirSchema))));
    expect(onDisk.properties.fxir.const).toBe('1.0');
  });
});

describe('FXIR v1 taxonomy check', () => {
  const tax = loadTaxonomy(here('../../taxonomy'));

  it('passes the fixtures', () => {
    for (const name of ['loop-min', 'compound-min', 'mesh-min'])
      expect(checkTaxonomyRefs(fixture(name) as Fxir, tax), name).toEqual([]);
  });

  it('rejects phase "charge" with suggestion "anticipation"', () => {
    const fx = fixture('mesh-min');
    fx.phases[0].name = 'charge';
    fx.emitters[0].phase = 'charge';
    const errs = checkTaxonomyRefs(fx as Fxir, tax);
    expect(errs.some((e) => e.startsWith('phases[0].name') && e.includes('"charge"') && e.includes('"anticipation"'))).toBe(true);
    expect(errs.some((e) => e.startsWith('emitters[0].phase') && e.includes('"anticipation"'))).toBe(true);
  });
});

describe('FXIR v1 build', () => {
  const effect = (texture: string) => `export default {
  fxir: '1.0', id: 'projectile/x', style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1, seed: 1, phases: [{ name: 'travel', start: 0, end: 1 }], motion: { kind: 'straight' },
  defaultElement: 'fire', elements: { fire: { gradients: {} } },
  emitters: [{
    id: 'core', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 10, lifetime: 0.3, speed: 0, size: 0.2,
    rate: 10, bursts: [], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }],
    render: { mode: 'billboard', texture: { file: '${texture}' }, blend: 'additive', intensity: 1 },
  }],
};
`;

  function setup() {
    const root = mkdtempSync(join(tmpdir(), 'fxv1-'));
    temps.push(root);
    const effects = join(root, 'effects');
    mkdirSync(join(effects, 'projectile', 'x'), { recursive: true });
    mkdirSync(join(root, 'textures'), { recursive: true });
    writeFileSync(join(root, 'textures', 'smoke.png'), 'png');
    writeFileSync(join(effects, 'projectile', 'x', 'toon.fx.ts'), effect('textures/smoke.png'));
    return { root, effects };
  }

  it('buildEffects rejects file texture without provenance', () => {
    const { root, effects } = setup();
    const r = buildEffects(effects, join(root, 'out'), { assetRoot: root });
    expect(r.written).toEqual([]);
    expect(r.errors.some((e) => e.includes('textures/smoke.png') && e.includes('.provenance.json'))).toBe(true);
  });

  it('buildEffects rejects a missing file texture', () => {
    const { root, effects } = setup();
    writeFileSync(join(effects, 'projectile', 'x', 'toon.fx.ts'), effect('textures/nope.png'));
    const r = buildEffects(effects, join(root, 'out'), { assetRoot: root });
    expect(r.errors.some((e) => e.includes('textures/nope.png') && e.includes('does not exist'))).toBe(true);
  });

  it('buildEffects accepts a file texture with provenance', () => {
    const { root, effects } = setup();
    writeFileSync(join(root, 'textures', 'smoke.png.provenance.json'), '{}');
    const r = buildEffects(effects, join(root, 'out'), { assetRoot: root });
    expect(r.errors).toEqual([]);
    expect(r.written).toHaveLength(1);
  });
});
