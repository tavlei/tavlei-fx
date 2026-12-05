import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { hitTime, rampFor, stopFade, tintGradient, type Fxir } from '@tavlei-fx/spec';
import { bakeRamp } from '@tavlei-fx/compiler';
import { ColorOverLife } from 'three.quarks';
import { materialHook } from '../src/material-hook';
import { palettes as defaultPalettes } from '../src/generated/palettes';
import { playFx } from '../src/effect';
import vector from '../../../spec/test-vectors/semantics-effect.json';
import loopMin from '../../../spec/test/fixtures/loop-min.json';

const fx = structuredClone(vector) as unknown as Fxir;
fx.elements.ice = { gradients: { core: [{ t: 0, color: '#88ccff', a: 1 }, { t: 1, color: '#ffffff', a: 0 }] } };
const from: [number, number, number] = [-2, 1, 0];
const to: [number, number, number] = [2, 1, 0];
const DT = 1 / 60;

describe('playFx', () => {
  it('onHit fires exactly once at t=1.1 when stepping 1/60', () => {
    const inst = playFx(fx, { from, to });
    let hits = 0;
    inst.onHit(() => hits++);
    for (let i = 0; i < 65; i++) inst.step(DT);
    expect(hits).toBe(0);
    inst.step(DT);
    expect(inst.time).toBeCloseTo(hitTime(fx)!, 6);
    expect(hits).toBe(1);
    for (let i = 0; i < 120; i++) inst.step(DT);
    expect(inst.time).toBeGreaterThan(2);
    expect(hits).toBe(1);
  });

  it('zero distance: no NaN in anchor positions, hit fires once', () => {
    const p: [number, number, number] = [1, 1, 1];
    const inst = playFx(fx, { from: p, to: p });
    let hits = 0;
    inst.onHit(() => hits++);
    for (let i = 0; i < 130; i++) {
      inst.step(DT);
      inst.object.updateMatrixWorld(true);
      inst.object.traverse((o) => {
        for (const v of o.position.toArray()) expect(Number.isNaN(v)).toBe(false);
      });
    }
    expect(hits).toBe(1);
  });

  it('unknown element throws with a suggestion (v1: notFound over taxonomy elements)', () => {
    expect(() => playFx(fx, { from, to, element: 'fyre' })).toThrow('unknown element "fyre". Did you mean "fire"?');
  });

  it('done after duration', () => {
    const inst = playFx(fx, { from, to });
    for (let i = 0; i < 119; i++) inst.step(DT);
    expect(inst.done).toBe(false);
    for (let i = 0; i < 2; i++) inst.step(DT);
    expect(inst.done).toBe(true);
  });

  it('moves the projectile anchor along the path before advancing time', () => {
    const inst = playFx(fx, { from, to });
    const proj = inst.object.getObjectByName('anchor:projectile')!;
    expect(proj.position.toArray()).toEqual(from);
    for (let i = 0; i < 48; i++) inst.step(DT); // t = 0.8 at the last step's end, 0.7833 at its start
    const s = (0.8 - 0.3 - DT) / 0.8;
    expect(proj.position.x).toBeCloseTo(-2 + 4 * s, 5);
  });

  it('applies the element gradient to the emitter', () => {
    const fire = playFx(fx, { from, to, element: 'fire' });
    const ice = playFx(fx, { from, to, element: 'ice' });
    expect(fire.object).not.toBe(ice.object);
    expect(() => fire.step(DT)).not.toThrow();
  });

  it('advances particles when the instance is in a scene (travel emitter spawns)', () => {
    const scene = new THREE.Scene();
    const inst = playFx(fx, { from, to });
    scene.add(inst.object);
    for (let i = 0; i < 60; i++) inst.step(DT); // t = 1.0, travel phase
    const sys = (inst as unknown as { systems: { particleNum: number }[] }).systems;
    expect(sys[0]!.particleNum).toBeGreaterThan(0);
    // charge phase (t < 0.3) emits nothing for a travel emitter
    const early = playFx(fx, { from, to });
    scene.add(early.object);
    for (let i = 0; i < 10; i++) early.step(DT);
    expect((early as unknown as { systems: { particleNum: number }[] }).systems[0]!.particleNum).toBe(0);
  });

  it('never holds more live particles than maxParticles (spawns past it are dropped, as Unity does)', () => {
    // vector core: 30/s, life 0.3-0.5 s, ~15 live; a cap of 4 must hold at every step (it was ignored: up to ~15)
    const capped = structuredClone(fx);
    capped.emitters[0]!.maxParticles = 4;
    capped.emitters[0]!.bursts = [{ time: 0, count: 6 }];
    const scene = new THREE.Scene();
    const inst = playFx(capped, { from, to });
    scene.add(inst.object);
    const sys = (inst as unknown as { systems: { particleNum: number }[] }).systems[0]!;
    let peak = 0;
    for (let i = 0; i < 120; i++) {
      inst.step(DT);
      peak = Math.max(peak, sys.particleNum);
    }
    expect(peak).toBe(4);
  });

  it('stop() ends loop particles within the outro (shared stop rule), keeping their normalised age', () => {
    const loopFx = structuredClone(loopMin) as unknown as Fxir;
    loopFx.emitters[0]!.lifetime = [3, 4]; // longer than the outro (0.7 s): without the rule they outlive the effect
    const scene = new THREE.Scene();
    const inst = playFx(loopFx, { from: [0, 1, 0], to: [0, 1, 0] });
    scene.add(inst.object);
    for (let i = 0; i < 60; i++) inst.step(DT); // t = 1.0, inside the loop
    const sys = (inst as unknown as { systems: { particleNum: number; particles: { age: number; life: number }[] }[] }).systems[0]!;
    expect(sys.particleNum).toBeGreaterThan(0);
    const before = sys.particles.slice(0, sys.particleNum).map((p) => p.age / p.life);
    inst.stop();
    const after = sys.particles.slice(0, sys.particleNum);
    after.forEach((p, i) => {
      expect(p.age / p.life).toBeCloseTo(before[i]!, 9);
      expect(p.life - p.age).toBeLessThanOrEqual(stopFade(loopFx) + 1e-9);
    });
    inst.stop(); // a second stop is a no-op
    for (let i = 0; i < 41; i++) inst.step(DT);
    expect(inst.done).toBe(false);
    inst.step(DT); // 42 steps = 0.7 s = the outro
    expect(inst.done).toBe(true);
    expect(sys.particleNum).toBe(0);
  });

  it('tint fallback recolours authored ramp-node gradients onto the element ramp (hard bands stay hard)', () => {
    const banded = structuredClone(loopMin) as unknown as Fxir;
    const authored = [
      { t: 0, color: '#1c1048', a: 1 }, { t: 0.5, color: '#1c1048', a: 1 },
      { t: 0.5, color: '#c04adc', a: 1 }, { t: 1, color: '#c04adc', a: 1 },
    ];
    const node = banded.materials!.flame!.nodes.find((n) => n.node === 'ramp')!;
    (node as { gradient: unknown }).gradient = authored;
    const rampOf = (element: string) => {
      const inst = playFx(banded, { from: [0, 1, 0], to: [0, 1, 0], element });
      const m = (inst as unknown as { systems: { material: THREE.Material }[] }).systems[0]!.material;
      const h = materialHook(m) as { uniforms: Record<string, THREE.IUniform> };
      return Array.from((h.uniforms._TfxRampTex!.value as THREE.DataTexture).image.data as Uint8Array);
    };
    // an element the effect defines keeps the authored ramp; a fallback element gets it tinted onto its ramp
    expect(rampOf('fire')).toEqual(Array.from(bakeRamp(authored)));
    const neutral = rampFor(defaultPalettes, 'neutral', banded.style);
    expect(rampOf('neutral')).toEqual(Array.from(bakeRamp(tintGradient(authored, neutral))));
    expect(rampOf('neutral')).not.toEqual(rampOf('fire'));
  });
  it('tint fallback keeps the value steps of an emitter whose material picks element ramp stops by luma', () => {
    const steps = structuredClone(loopMin) as unknown as Fxir;
    const node = steps.materials!.flame!.nodes.find((n) => n.node === 'ramp')! as { input: string };
    const gradient = [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.5, color: '#898989', a: 1 }, { t: 1, color: '#898989', a: 0 }];
    steps.emitters[0]!.colorOverLifetime = gradient;
    steps.elements.fire = { gradients: {} };
    const colourOf = (element: string) => {
      const inst = playFx(steps, { from: [0, 1, 0], to: [0, 1, 0], element });
      const sys = (inst as unknown as { systems: { behaviors: unknown[] }[] }).systems[0]!;
      const b = sys.behaviors.find((x) => x instanceof ColorOverLife) as ColorOverLife;
      return JSON.stringify(b.color);
    };
    node.input = 'alpha'; // colour does not pick stops: tinted like any gradient
    expect(colourOf('neutral')).not.toBe(colourOf('fire'));
    node.input = 'luma'; // colours are steps: left alone, the ramp node recolours them
    expect(colourOf('neutral')).toBe(colourOf('fire'));
  });
});
