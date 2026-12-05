// The overdraw metric (metrics.json → factory budget check). Pure: no browser.
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { RenderMode } from 'three.quarks';
import { proceduralMesh } from '@tavlei-fx/spec';
import { meshFromData } from '../../../runtimes/web/src/modules/mesh';
import { overdrawOf, type OverdrawSystem } from '../src/overdraw';

const SIZE: [number, number] = [400, 300];
const camera = new THREE.PerspectiveCamera(50, SIZE[0] / SIZE[1], 0.1, 100); // at the origin, looking down -Z
camera.updateMatrixWorld();
const DIST = 10;
const k = SIZE[1] / (2 * Math.tan((50 * Math.PI) / 360)) / DIST; // pixels per metre at DIST
const S = 2; // particle size

/** quarks' mesh rotation is a quarks.core Quaternion, not three's: a plain x, y, z, w object stands in for it. */
const plain = (r: THREE.Quaternion) => ({ x: r.x, y: r.y, z: r.z, w: r.w });

function one(mode: 'quad' | 'mesh', rotation?: THREE.Quaternion, inner = 0.47, outer = 0.58): OverdrawSystem {
  const sys: OverdrawSystem = {
    particleNum: 1,
    particles: [{ position: new THREE.Vector3(0, 0, -DIST), size: new THREE.Vector3(S, S, S), rotation: mode === 'mesh' ? plain(rotation ?? new THREE.Quaternion()) : 0 }],
    worldSpace: true,
    emitter: new THREE.Object3D(),
  };
  if (mode === 'mesh') {
    sys.renderMode = RenderMode.Mesh;
    sys.instancingGeometry = meshFromData(proceduralMesh({ procedural: 'ring', inner, outer, segments: 64 }));
  }
  return sys;
}
/** The ring (XZ plane, normal +Y) turned to face the camera (+Z). */
const facing = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1));
const screen = SIZE[0] * SIZE[1];
/** Area of the 64-gon annulus (what the GPU fills), in mesh units. */
const ringArea = (i: number, o: number) => 32 * Math.sin((2 * Math.PI) / 64) * (o * o - i * i);

describe('overdraw', () => {
  it('a billboard counts its quad: size² (control, unchanged)', () => {
    expect(overdrawOf([one('quad')], camera, SIZE)).toBeCloseTo((S * k) ** 2 / screen, 6);
  });

  it('a mesh ring counts the annulus it draws, not size² (thin toon ring: about a third)', () => {
    const got = overdrawOf([one('mesh', facing)], camera, SIZE);
    expect(got).toBeCloseTo((ringArea(0.47, 0.58) * (S * k) ** 2) / screen, 6);
  });

  it('a flat ring seen edge-on covers (almost) nothing', () => {
    expect(overdrawOf([one('mesh')], camera, SIZE)).toBeLessThan(1e-9);
  });

  it('a ring wider than the unit quad counts more than size² (outer 1)', () => {
    const got = overdrawOf([one('mesh', facing, 0, 1)], camera, SIZE);
    expect(got).toBeCloseTo((ringArea(0, 1) * (S * k) ** 2) / screen, 6);
  });
});
