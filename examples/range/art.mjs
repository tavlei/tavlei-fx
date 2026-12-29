import * as T from 'three';
import { g } from './range.mjs';

const tau = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const up = new T.Vector3(0, 1, 0);

function glow() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'),
    fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [stop, opacity] of [
    [0, 0.96],
    [0.25, 0.56],
    [0.55, 0.17],
    [1, 0],
  ])
    fade.addColorStop(stop, 'rgba(255,255,255,' + opacity + ')');
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}

// Reuse a few instanced meshes. Every position is a function of the shot
// clock, so stepping backward and replaying gives the same arc and sparks.
export function shotArt(scene, camera) {
  const dummy = new T.Object3D(),
    p = new T.Vector3(),
    prev = new T.Vector3();
  const color = new T.Color();
  const bead = new T.IcosahedronGeometry(1, 1),
    shard = new T.OctahedronGeometry(1);
  const spark = new T.ConeGeometry(1, 2, 6);
  function batch(shape, max, overlay = false) {
    const mat = new T.MeshBasicMaterial({ depthTest: !overlay, depthWrite: !overlay, transparent: overlay });
    const mesh = new T.InstancedMesh(shape, mat, max);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.renderOrder = overlay ? 3 : 0;
    scene.add(mesh);
    return mesh;
  }
  const drops = batch(bead, 64),
    bits = batch(shard, 80),
    rays = batch(spark, 40),
    dots = batch(bead, 100, true);
  function put(mesh, location, r, length, tint, axis) {
    dummy.position.copy(location);
    dummy.scale.set(r, length, r);
    if (axis) dummy.quaternion.setFromUnitVectors(up, axis);
    else dummy.quaternion.identity();
    dummy.updateMatrix();
    mesh.setMatrixAt(mesh.count, dummy.matrix);
    mesh.setColorAt(mesh.count++, color.set(tint));
  }
  const flare = new T.Sprite(
    new T.SpriteMaterial({
      map: glow(),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    }),
  );
  flare.renderOrder = 1;
  scene.add(flare);
  function ring(r, w, tint) {
    const obj = new T.Mesh(
      new T.RingGeometry(r - w, r, 64),
      new T.MeshBasicMaterial({
        color: tint,
        depthTest: false,
        depthWrite: false,
        transparent: true,
        side: T.DoubleSide,
      }),
    );
    scene.add(obj);
    obj.renderOrder = 4;
    return obj;
  }
  const shock = ring(1, 0.067, 0xffffff),
    old = ring(0.1, 0.029, 0xffa35f),
    future = ring(0.173, 0.039, 0xfffcbe);
  const aimInner = ring(0.093, 0.031, 0x143c47);
  const ground = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({
      color: 0x1d112f,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const axis = new T.Vector3();
  const loc = new T.Vector3(),
    end = new T.Vector3();
  const unit = new T.Vector3();
  const dir = (n, fan) => {
    const ang = n * 2.39996;
    const y = fan ? 0.69 + 0.29 * Math.sin(0.79 * n) : 0.96 - (1.92 * ((n * 13) % 31)) / 30;
    const r = Math.sqrt(1 - y * y);
    return unit.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
  };
  function guide(marker, where, visible) {
    marker.visible = visible;
    marker.quaternion.copy(camera.quaternion);
    marker.position.copy(where);
  }
  function burst(point, elapsed, duration, index, tint, size) {
    const u = clamp(elapsed / duration);
    const shape = [drops, bits, bits, rays][index];
    const fan = index === 0;
    const count = fan ? 22 : 16;
    for (let n = 0; n < count; n++) {
      const seed = 0.5 + 0.48 * Math.sin(4.82 * n);
      const d = dir(n, fan);
      const span = size * (0.62 + 0.616 * seed);
      const frac = clamp(u * (1.1 - 0.32 * seed));
      const length = span * (1 - (1 - frac) ** 2);
      p.copy(point).addScaledVector(d, length);
      p.y -= frac * frac * size * (fan ? 1.08 : 0.66);
      const ratio = size * (0.064 + 0.029 * seed) * (1 - frac ** 2);
      if (p.y < 0.38 || ratio <= 0.001) continue;
      axis.copy(d);
      axis.y -= 1.6 * frac;
      axis.normalize();
      put(
        shape,
        p,
        ratio,
        index === 0 ? 1.42 * ratio : (2.2 + 0.96 * seed) * ratio,
        n % 3 === 0 ? 0xfffed8 : tint,
        axis,
      );
    }
    for (let n = 0; n < 8 && u < 0.43; n++) {
      const a = (tau * (n + 0.11)) / 8;
      axis.set(Math.cos(a), Math.sin(a), 0).applyQuaternion(camera.quaternion);
      const k = 1 - u / 0.43;
      p.copy(point).addScaledVector(axis, size * (0.12 + 0.59 * (1 - k)));
      put(rays, p, 0.059 * size * k, (n % 2 ? 0.23 : 0.404) * size * k, 0xfffed1, axis);
    }
  }
  function draw(plan, config, tint, target, showPath) {
    for (const m of [dots, drops, bits, rays]) m.count = 0;
    const t = plan.time - plan.release;
    const past = t - plan.flight;
    const travel = clamp(t / plan.flight);
    plan.arc.at(t, loc);
    plan.arc.at(plan.flight, end);
    ground.position.copy(target.scene.position);
    ground.position.y = 0.379;
    ground.scale.set(config.target === 2 ? 0.77 : 0.92, config.target === 2 ? 0.6 : 0.73, 1);
    ground.material.opacity = config.target === 2 ? 0.23 : 0.38;
    // Two marks in world space illustrate the target's travel. The
    // smaller amber one is where the bullseye was at release.
    const guides = showPath && past <= 0.015;
    guide(old, plan.atLaunch, showPath && (!plan.connects || t <= 0));
    guide(future, plan.atContact, guides || (!plan.connects && showPath));
    guide(aimInner, plan.atContact, future.visible);
    if (showPath) {
      for (let i = 1; i < 24; i++) {
        const u = i / 24;
        if (plan.airborne && Math.abs(travel - u) < 0.085) continue;
        plan.arc.at(u * plan.flight, p);
        const c = plan.connects ? 0xfff6b0 : 0xffb583;
        put(dots, p, 0.031, 0.031, c);
      }
      if (old.visible) {
        for (let i = 1; i < 10; i++) {
          p.lerpVectors(plan.atLaunch, plan.atContact, i / 10);
          put(dots, p, 0.018, 0.018, 0xffdda0);
        }
      }
    }
    if (t >= 0 && past < 0.16) {
      // A seek can leave only the tail visible after impact.
      prev.copy(loc);
      for (let i = 0; i < 18; i++) {
        const age = i * 0.008;
        if (t < age || age < past) continue;
        plan.arc.at(t - age, p);
        if (i !== 0) {
          axis.subVectors(prev, p);
          const len = axis.length();
          const rad = 0.076 * (1 - i / 18);
          if (len > 0) put(drops, p, rad, rad + 0.63 * len, i % 4 === 0 ? 0xf0ffff : tint, axis.normalize());
          if (i % 3 === 0) {
            p.addScaledVector(dir(i, false), 0.16 * (i / 18));
            put(bits, p, 0.024, 0.046, 0xfaffde);
            plan.arc.at(t - age, p);
          }
        }
        prev.copy(p);
      }
    }
    if (plan.airborne && config.tower !== 1) {
      if (config.tower === 2) {
        axis.copy(plan.arc.velocity);
        axis.y -= g * t;
        axis.normalize();
        put(bits, loc, 0.135, 0.276, 0xd7ffff, axis);
      } else {
        put(drops, loc, 0.153, 0.153, tint);
        put(drops, loc, 0.12, 0.12, 0xffffff);
      }
    }
    if (t >= 0 && t < 0.25) burst(plan.origin, t, 0.25, config.tower, tint, 0.45);
    if (plan.connects && past >= 0 && past < 0.636) burst(end, past, 0.636, config.tower, tint, 1.04);
    const flash = t >= 0 && past < (plan.connects ? 0.318 : 0.145);
    flare.visible = flash;
    if (flash) {
      flare.position.copy(loc);
      flare.material.color.set(plan.connects || plan.airborne ? tint : 0xff925a);
      const strength =
        past < 0
          ? 1 + 0.4 * Math.max(0, 1 - t / 0.145)
          : (plan.connects ? 2.4 : 0.84) * clamp(1 - past / (plan.connects ? 0.318 : 0.145));
      flare.scale.setScalar(strength);
      flare.material.opacity = config.tower === 1 && past < 0 ? 0.42 : 0.84;
    }
    const u = clamp(past / 0.341);
    guide(shock, end, past >= 0 && u < 1);
    shock.material.color.set(plan.connects ? tint : 0xff9f61);
    shock.material.opacity = 1 - u * u;
    shock.scale.setScalar(0.134 + (plan.connects ? 1.125 : 0.322) * (1 - (1 - u) ** 3));
    for (const m of [dots, drops, bits, rays]) {
      m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    return loc;
  }
  return draw;
}
