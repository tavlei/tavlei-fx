import * as T from 'three';
import { createRegistry, createFxWithRegistry } from 'tavlei-fx/game';
import { effects } from './pack.mjs';
import { beacon, towers, onRoad } from './harbor.mjs';
import { pier } from './islands.mjs';
import { cues } from './cues.mjs';

// Logic announces a hit. The number of rendered frames and the lifetime
// of the particles never determine damage, money or the next wave.
export function signals(scene, renderer, cast, report) {
  const registry = createRegistry(effects);
  let fx;
  const flights = new Map(),
    sparks = [];
  const dot = new T.IcosahedronGeometry(1, 0);
  const marks = new T.InstancedMesh(dot, new T.MeshBasicMaterial(), 320);
  marks.frustumCulled = false;
  scene.add(marks);
  const dummy = new T.Object3D(),
    tint = new T.Color();
  const up = new T.Vector3(0, 1, 0);
  const play = (ref, point) => {
    const at = point.toArray();
    fx.play(ref, { at, style: 'toon' });
    report(ref, at);
  };
  const ground = (slot) => new T.Vector3(slot.x, pier + 0.079, slot.z);
  let flashAt = Infinity,
    clock = 0;
  function reset() {
    fx?.dispose();
    fx = createFxWithRegistry({ scene, renderer, registry });
    flights.clear();
    sparks.length = 0;
    flashAt = Infinity;
    clock = 0;
  }
  reset();

  function handle(event, state) {
    const { type, time, tower, shot } = event;
    if (type === 'fire') {
      const start = cast.muzzle(tower, time);
      flights.set(shot, start);
      play(cues.launch[shot.kind], start);
    }
    if (type === 'land' || type === 'miss') {
      const start = flights.get(shot);
      flights.delete(shot);
      if (type === 'miss') return;
      const end = cast.bullseye(shot.unit, time);
      if (shot.kind === 2) sparks.push({ start, end, time });
      play(cues.hit[shot.kind], end);
    }
    if (type === 'chain') {
      const start = cast.bullseye(event.from, time),
        end = cast.bullseye(event.to, time);
      sparks.push({ start, end, time });
    }
    if (type === 'upgrade') play(cues.upgrade, ground(tower));
    if (type === 'breach') play(cues.breach, cast.power());
    if (type === 'ready' && state.wave === 1) flashAt = time + 1.433;
    if (type === 'pulse') {
      play(cues.pulse, new T.Vector3(beacon[0], pier + 0.09, beacon[1]));
    }
    if (type === 'won') {
      for (const [x, z] of [[-5, 0], [1, 2], beacon]) play(cues.victory, new T.Vector3(x, 1.2, z));
    }
    if (type === 'lost') flights.clear();
  }
  function spot(point, radius, color, tip = null) {
    if (marks.count >= marks.instanceMatrix.count) return;
    dummy.position.copy(point);
    dummy.quaternion.identity();
    if (tip) {
      const v = tip.clone().sub(point);
      dummy.position.lerp(tip, 0.5);
      dummy.scale.set(radius, v.length() * 0.62, radius);
      if (v.lengthSq() > 1e-9) dummy.quaternion.setFromUnitVectors(up, v.normalize());
    } else dummy.scale.setScalar(radius);
    dummy.updateMatrix();
    marks.setMatrixAt(marks.count, dummy.matrix);
    marks.setColorAt(marks.count++, tint.setHex(color));
  }
  function bolt(a, b, life, seed) {
    let point = a;
    for (let i = 1; i <= 8; i++) {
      const next = a.clone().lerp(b, i / 8);
      if (i !== 8) {
        next.x += Math.sin(i * 7.32 + seed) * 0.117;
        next.y += Math.cos(i * 8.243 + seed) * 0.152;
        next.z += Math.sin(i * 8.33 + seed) * 0.16;
      }
      spot(point, 0.076 * life, 0xb342ff, next);
      spot(point, 0.047 * life, 0xffedff, next);
      point = next;
    }
  }
  function draw(time) {
    if (time >= flashAt) {
      flashAt = Infinity;
      play(cues.upgrade, cast.power());
    }
    marks.count = 0;
    for (const [shot, start] of flights) {
      const { kind, unit, arrive } = shot;
      const color = towers[kind].color;
      const dt = arrive - shot.start,
        progress = Math.min(1, (time - shot.start) / dt);
      // Extrapolate along the causeway, including bends. When a prism slows
      // the target the remaining arc steers to its new arrival position.
      const left = Math.max(0, arrive - time);
      const slow = Math.min(left, Math.max(0, unit.slowed - time));
      const predicted = onRoad(unit.along + Math.min(unit.speed * (left - slow * 0.61), unit.pace * left));
      const end = cast.bullseye(unit, time);
      end.x += predicted.x - unit.x;
      end.z += predicted.z - unit.z;
      if (kind === 2) {
        const current = start.clone().lerp(end, progress);
        bolt(start, current, 1, Math.floor(time * 32));
        spot(current, 0.184, color);
      } else {
        const position = (t) => {
          const p = start.clone().lerp(end, t);
          p.y += (kind === 0 ? 5.28 : 1.86) * t * (1 - t);
          return p;
        };
        for (let i = 0; i < 8; i++) {
          const t = progress - i * 0.043;
          if (t < 0) break;
          const p = position(t),
            size = (1 - i * 0.112) * (kind === 0 ? 0.182 : 0.126);
          spot(p, size, i > 1 ? color : 0xffffff, kind === 1 ? position(t + 0.076) : null);
          if (i % 2 === 1) spot(p.add(new T.Vector3(0.121, -0.14, 0)), size * 0.52, color);
        }
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i],
        life = 1 - (time - spark.time) / 0.216;
      if (life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      bolt(spark.start, spark.end, Math.sqrt(life), Math.floor(time * 31));
    }
    if (marks.count) {
      marks.instanceMatrix.needsUpdate = true;
      marks.instanceColor.needsUpdate = true;
    }
    if (time > clock) fx.update(time - clock);
    clock = time;
  }
  const replay = (ref, at) => fx.play(ref, { at, style: 'toon' });
  return { handle, draw, reset, replay, dispose: () => fx.dispose() };
}
