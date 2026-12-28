// materialFor and its use in quarks-map (Node, no GL context): plans become hook materials; pixels are checked by
// tools/render/test/nodes.test.ts.
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { planMaterial } from '@tavlei-fx/compiler';
import type { Emitter, Fxir, MaterialStack } from '@tavlei-fx/spec';
import { playFx } from '../src/effect';
import meshMin from '../../../spec/test/fixtures/mesh-min.json';
import { materialFor, materialTexture, setMaterialTime, NO_DEPTH_LINE } from '../src/material';
import { materialHook, type Hook } from '../src/material-hook';
import { toQuarksConfig } from '../src/quarks-map';
import { getTextures } from '../src/textures';

type GlslHook = Extract<Hook, { kind: 'glsl' }>;
const glsl = (m: THREE.Material) => materialHook(m) as GlslHook;
const tex = () => new THREE.Texture();
const NOISE: MaterialStack = { nodes: [{ node: 'noise', scale: 2, scroll: [0.5, 0], octaves: 2, seed: 3 }] };

describe('materialFor', () => {
  it.each(['tsl', 'glsl'] as const)('keeps solid and transparent draws separate in %s', (kind) => {
    const texture = tex();
    const solid = materialFor(planMaterial(undefined, [], 'opaque'), texture, kind);
    const alpha = materialFor(planMaterial(undefined, [], 'alpha'), texture, kind);
    expect(solid.transparent).toBe(false);
    expect(solid.depthWrite).toBe(true);
    expect(solid.blending).toBe(THREE.NoBlending);
    expect(alpha.transparent).toBe(true);
    expect(alpha.depthWrite).toBe(false);
    expect(alpha.blending).toBe(THREE.NormalBlending);
    expect(solid.type).not.toBe(alpha.type);
  });

  it('GLSL: one #define per plan keyword and uniforms from the plan', () => {
    const plan = planMaterial({ nodes: [...NOISE.nodes, { node: 'emissive', intensity: 2.5 }] }, [], 'additive');
    const base = tex();
    const h = glsl(materialFor(plan, base, 'glsl'));
    expect(h.fragment.startsWith('#define _TFX_NOISE\n#define _TFX_EMISSIVE\n')).toBe(true);
    expect(h.uniforms._TfxEmissiveIntensity!.value).toBe(2.5);
    expect((h.uniforms._TfxNoiseScroll!.value as THREE.Vector4).toArray()).toEqual([0.5, 0, 0, 0]);
    expect(h.uniforms._BaseMap!.value).toBe(base);
  });

  it('refraction: draws last, copies the framebuffer before each draw (GLSL); other materials do neither', () => {
    const plan = planMaterial({ nodes: [{ node: 'refraction', strength: 0.03, scale: 2, scroll: [0, 0.5], source: 'noise' }] }, [], 'alpha');
    const h = glsl(materialFor(plan, tex(), 'glsl'));
    expect(h.drawLast).toBe(true);
    expect(typeof h.beforeDraw).toBe('function');
    expect(h.uniforms._TfxSceneTex!.value).toBeInstanceOf(THREE.FramebufferTexture);
    expect((materialHook(materialFor(plan, tex(), 'tsl')) as { drawLast?: boolean }).drawLast).toBe(true);
    const plain = glsl(materialFor(planMaterial(NOISE, [], 'alpha'), tex(), 'glsl'));
    expect(plain.drawLast).toBeFalsy();
    expect(plain.beforeDraw).toBeUndefined();
  });

  it('no material: no keywords (stage 0 look: vertex colour × texture)', () => {
    const h = glsl(materialFor(planMaterial(undefined, [], 'alpha'), tex(), 'glsl'));
    expect(h.fragment).not.toMatch(/#define/);
  });

  it('equal plans give new instances of one class (one quarks batch); another texture or kind does not', () => {
    const plan = planMaterial(NOISE, [], 'additive');
    const base = tex();
    const a = materialFor(plan, base, 'glsl');
    const b = materialFor(planMaterial(NOISE, [], 'additive'), base, 'glsl');
    expect(a).not.toBe(b);
    expect(a.type).toBe(b.type);
    expect(materialFor(plan, tex(), 'glsl').type).not.toBe(a.type);
    const t = materialFor(plan, base, 'tsl');
    expect(t.type).not.toBe(a.type);
    expect(materialHook(t)!.kind).toBe('node');
    expect(materialTexture(t)).toBe(base);
  });

  it('source instances carry no uniforms (quarks clones them without texture uuids)', () => {
    expect(Object.keys((materialFor(planMaterial(NOISE, [], 'alpha'), tex(), 'glsl') as THREE.ShaderMaterial).uniforms)).toEqual([]);
  });

  it('premultiplied blend multiplies rgb by alpha after the uber fragment', () => {
    const m = materialFor(planMaterial(undefined, [], 'premultiplied'), tex(), 'glsl');
    expect(glsl(m).fragment).toMatch(/vec4 tfxUber\(TfxParticleInputs inp\)[\s\S]*return vec4\(c\.rgb \* c\.a, c\.a\);/);
    expect(m.premultipliedAlpha).toBe(true);
    expect(glsl(materialFor(planMaterial(undefined, [], 'alpha'), tex(), 'glsl')).fragment).not.toMatch(/tfxUber/);
  });

  it('soft without depth: keyword dropped, one warning per material; with depth: kept', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const plan = planMaterial({ nodes: [{ node: 'soft', distance: 0.5 }] }, [], 'alpha');
    const base = tex();
    expect(glsl(materialFor(plan, base, 'glsl')).fragment).not.toMatch(/#define _TFX_SOFT/);
    materialFor(plan, base, 'glsl');
    expect(warn.mock.calls).toEqual([[NO_DEPTH_LINE]]);
    expect(glsl(materialFor(plan, base, 'glsl', { depth: true })).fragment).toMatch(/#define _TFX_SOFT/);
    warn.mockRestore();
  });

  it('setMaterialTime reaches the shared _TfxTime uniform', () => {
    const m = materialFor(planMaterial(NOISE, [], 'alpha'), tex(), 'glsl');
    setMaterialTime(m, 1.25);
    expect(glsl(m).uniforms._TfxTime!.value).toBe(1.25);
  });
});

describe('quarks-map materials', () => {
  const em = (render: Partial<Emitter['render']>, extra: Partial<Emitter> = {}): Emitter =>
    ({
      id: 'e', anchor: 'source', loop: false, maxParticles: 10, lifetime: 1, speed: 0, size: 1, rate: 0, bursts: [],
      shape: { type: 'point' }, space: 'world', colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, ...render }, ...extra,
    }) as Emitter;
  const fire = ['#200000', '#600000', '#c04000', '#ff9000', '#ffffa0'];

  it('render.material uses the plan of that stack (element ramp for ramp "element")', () => {
    const materials: Record<string, MaterialStack> = {
      glow: { nodes: [...NOISE.nodes, { node: 'ramp', input: 'mask', gradient: 'element' }] },
    };
    const c = toQuarksConfig(em({ material: 'glow' }), [], getTextures(), { materials, elementRamp: fire });
    const h = glsl(c.material as THREE.Material);
    expect(h.fragment).toMatch(/^#define _TFX_NOISE\n#define _TFX_RAMP\n/);
    expect(h.uniforms._TfxRampTex!.value).toBeInstanceOf(THREE.DataTexture);
  });

  it('render.cull picks the mesh side: absent/back = front faces, none = both, front = back faces (GLSL and TSL)', () => {
    const dome = { mode: 'mesh' as const, mesh: { procedural: 'dome' as const, radius: 1, segments: 8 } };
    for (const kind of ['glsl', 'tsl'] as const) {
      const side = (cull?: 'none' | 'back' | 'front') =>
        (toQuarksConfig(em(cull ? { ...dome, cull } : dome), [], getTextures(), { kind }).material as THREE.Material).side;
      expect(side(), kind).toBe(THREE.FrontSide);
      expect(side('back'), kind).toBe(THREE.FrontSide);
      expect(side('none'), kind).toBe(THREE.DoubleSide);
      expect(side('front'), kind).toBe(THREE.BackSide);
    }
  });

  it('mesh ndotv is |dot(normal, view)| (compiler/src/ir.ts), so back faces get a rim, not a fill', () => {
    const fx = structuredClone(meshMin) as unknown as Fxir;
    delete (fx.emitters[0] as Partial<Emitter>).trail;
    fx.emitters[0]!.render.cull = 'none';
    const scene = new THREE.Scene();
    const inst = playFx(fx, { from: [0, 1, 0], to: [1, 1, 0] });
    scene.add(inst.object);
    for (let i = 0; i < 12; i++) inst.step(1 / 60); // inside the release phase: the blade batch exists
    const batches = (inst as unknown as { batch: { renderer: { batches: { material: THREE.ShaderMaterial }[] } } }).batch.renderer.batches;
    expect(batches.length).toBeGreaterThan(0);
    for (const b of batches) {
      expect(b.material.side).toBe(THREE.DoubleSide);
      expect(b.material.vertexShader).toContain('vTfxNdotV = abs(dot(tfxN, normalize(-mvPosition.xyz)));');
    }
  });

  it("kind 'tsl' builds a node material", () => {
    expect(materialHook(toQuarksConfig(em({}), [], getTextures(), { kind: 'tsl' }).material as THREE.Material)!.kind).toBe('node');
  });

  it('trail emitters keep quarks’ trail material', () => {
    const trail = { lifetime: 0.5, width: [[0, 1], [1, 0]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }] };
    const c = toQuarksConfig(em({}, { trail } as Partial<Emitter>), [], getTextures());
    expect(c.material).toBeInstanceOf(THREE.MeshBasicMaterial);
    expect(materialHook(c.material as THREE.Material)).toBeUndefined();
  });
});
