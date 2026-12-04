# tavlei-fx in three.js

npm package `tavlei-fx`, peer dependency `three`. Works with the classic `WebGLRenderer` and with `WebGPURenderer`;
`createFx` picks the material path from the renderer you pass.

## Install

Available at launch: `npm i tavlei-fx`.
Before launch (private repo, a local checkout): `npm i <path to the checkout>/runtimes/web`.

## Calls

All of this is the planned API. TODO(stage 1 Task 14): `createFx`, `fx.play`, `fx.loop`, `fx.status`, `fx.update`
are not built yet.

```ts
import * as THREE from 'three';
import { createFx } from 'tavlei-fx';

const renderer = new THREE.WebGLRenderer({ antialias: true });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
const fx = createFx({ scene, renderer, camera });

// one-shot at a point (an Object3D or a position)
fx.play('nova/ring:ice', { at: player });

// A → B; onHit fires once on arrival, also if the target was removed mid-flight
fx.play('projectile/orb:fire', { from: player, to: enemy }).onHit((e) => enemy.userData.hp -= 10);

// status overlay; calling again extends the time
fx.status(enemy, 'status/burn', { seconds: 3 });

// lasts until stop()
const torch = fx.loop('environment_loop/torch', wallTorch);

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  fx.update(clock.getDelta()); // required: steps every effect
  renderer.render(scene, camera);
});
```

Options (planned, stage 1 Task 14): `element`, `style`, `seed` on `play`; `element`, `style` on `loop` and `status`;
`createFx({ ..., style: 'realistic' })` sets the default style. Handles: `.onHit`, `.on(phase, cb)`, `.onDone`,
`.stop()`. Opt-in feel: `fx.shakeCamera = camera; fx.onHitstop = (s) => ...;`. `fx.dispose()` on teardown.

## react-three-fiber

```tsx
// TODO(stage 1 Task 14): planned API.
import { useThree, useFrame } from '@react-three/fiber';
import { useMemo, useEffect } from 'react';
import { createFx } from 'tavlei-fx';

export function useFx() {
  const { scene, gl, camera } = useThree();
  const fx = useMemo(() => createFx({ scene, renderer: gl, camera }), [scene, gl, camera]);
  useFrame((_, dt) => fx.update(dt));
  useEffect(() => () => fx.dispose(), [fx]);
  return fx;
}
// in a component: const fx = useFx(); fx.play('impact/spark', { at: hitPoint });
```
