// The same paired FXIR files generate the standalone GLB and the gallery
// download. Mesh particles have a single spawn and a stationary pivot anchor.
import { Quaternion, Vector3 } from 'three';
import { animatedPart, animatedModel } from './animated.mjs';
import { switchFor } from './switches.mjs';
import { caravanFor } from './caravan.mjs';
import { revealFor } from './reveals.mjs';
import { treeFor } from './woodcut.mjs';
import { wildlifeFor } from './wildlife.mjs';
import { hasDiorama } from './diorama.mjs';

export const landmarks = [
  ['windmill', 'raise_windmill', 'windmill_burst'],
  ['gatehouse', 'raise_gatehouse', 'gatehouse_breach'],
  ['observatory', 'raise_star_dome', 'star_dome_rupture'],
  ['tea-house', 'raise_tea_house', 'tea_house_fall'],
].map(([name, raise, breakup]) => ({
  name,
  build: 'spawn/' + raise + '/toon',
  break: 'explosion/' + breakup + '/toon',
}));

export function pairFor(row) {
  return landmarks.find((p) => p.build === row.slug || p.break === row.slug);
}
export const hasModel = (row) => Boolean(hasDiorama(row) || pairFor(row) || wildlifeFor(row) || treeFor(row) || revealFor(row) || caravanFor(row) || switchFor(row));
const check = (ok, message) => {
  if (!ok) throw Error('Landmark ' + message);
};
const include = (e) => e.id.startsWith('part_');
const part = (fx, e) => animatedPart(fx, e, 'yard', e.id.slice(5));
export function landmarkRig(pair, build, breakup) {
  check(
    build.id + '/' + build.style === pair.build && breakup.id + '/' + breakup.style === pair.break,
    'pair',
  );
  const up = build.emitters.filter(include).map((e) => part(build, e));
  const down = breakup.emitters.filter(include).map((e) => part(breakup, e));
  check(up.length > 0 && up.length === down.length, 'pieces');
  for (const [i, model] of up.entries()) {
    const mate = down[i];
    check(model.name === mate.name && model.mesh === mate.mesh && model.texture === mate.texture, 'identity');
    const a = model.pose(1),
      b = mate.pose(0);
    check(
      a.rotation.angleTo(b.rotation) < 1e-5 &&
        a.translation.every((v, k) => Math.abs(v - b.translation[k]) < 1e-5) &&
        Math.abs(a.scale[0] - b.scale[0]) < 1e-5,
      'rest pose',
    );
    check(model.seconds === up[0].seconds && mate.seconds === down[0].seconds, 'timing');
  }
  const textures = [...new Set(up.map((k) => k.texture))],
    meshes = [...new Set(up.map((k) => k.mesh))];
  return { up, down, meshes, textures, files: [...meshes, ...textures] };
}
const yAxis = new Vector3(0, 1, 0),
  zAxis = new Vector3(0, 0, 1);
function idle(model, t) {
  const pose = model.pose(1),
    a = 2 * Math.PI * t;
  const pivot = pose.rotation;
  if (model.name.startsWith('sail_')) pivot.multiply(new Quaternion().setFromAxisAngle(zAxis, -a));
  if (['dome_east', 'dome_west', 'dome_scope'].includes(model.name))
    pivot.premultiply(new Quaternion().setFromAxisAngle(yAxis, 0.381 * Math.sin(a)));
  if (model.name.endsWith('_lantern'))
    pivot.multiply(
      new Quaternion().setFromAxisAngle(
        zAxis,
        0.127 * Math.sin(a * 3) * (model.name.startsWith('left') ? 1 : -1),
      ),
    );
  if (model.name === 'gate_grille') pose.translation[1] += 0.224 * (1 - Math.cos(a)) * 0.5;
  return pose;
}

export function makeLandmark(pair, rig, assets) {
  const { textures, up, down } = rig;
  return animatedModel(
    {
      name: pair.name,
      effects: [pair.build, pair.break],
      models: up,
      textures,
      rest: (p) => p.pose(1),
      clips: [
        { name: 'Build', seconds: up[0].seconds, read: (model, t) => model.pose(t), intervals: 128 },
        { name: 'Idle', seconds: 4, read: idle, intervals: 128 },
        {
          name: 'Break',
          parts: down,
          seconds: down[0].seconds,
          read: (model, t) => model.pose(t),
          intervals: 128,
        },
      ],
    },
    assets,
  );
}
