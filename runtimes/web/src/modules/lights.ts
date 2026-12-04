// FXIR `lights` → three PointLights parented to their anchor. Intensity = the curve over the light's phase
// (0..1 of the phase; 0 outside it); `range` → distance. `color: "element"` takes a stop of the element's ramp.
import * as THREE from 'three';
import type { Fxir, Light, PhaseName } from '@tavlei-fx/spec';
import { evalCurve } from './values';

/** Ramp stop used for `color: "element"`. **Guess** (not set by the owner): stop 3 of 5, hot but not white. */
export const ELEMENT_LIGHT_STOP = 3;

export type FxLight = { def: Light; light: THREE.PointLight };

export function createLights(fx: Fxir, anchors: Record<Light['anchor'], THREE.Object3D>, ramp: string[] | null): FxLight[] {
  return (fx.lights ?? []).map((def) => {
    const color = def.color === 'element' ? (ramp?.[ELEMENT_LIGHT_STOP] ?? '#ffffff') : def.color;
    const light = new THREE.PointLight(color, 0, def.range);
    light.name = `light:${def.id}`;
    anchors[def.anchor].add(light);
    return { def, light };
  });
}

/** `progress(phase)`: 0..1 position inside the phase, or null when it is not active. */
export function updateLights(lights: readonly FxLight[], progress: (phase: PhaseName) => number | null): void {
  for (const { def, light } of lights) {
    const u = progress(def.phase);
    light.intensity = u === null ? 0 : evalCurve(def.intensity, u);
  }
}
