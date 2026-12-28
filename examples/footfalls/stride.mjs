// Work in ground metres. Carry the unfinished step across frames and turns.
// A discontinuity or a new stroke starts a new walk.
export function walker(stepLength, halfWidth = 0.07, teleport = 3) {
  if (
    !(
      Number.isFinite(stepLength) &&
      stepLength >= 0.01 &&
      Number.isFinite(halfWidth) &&
      halfWidth >= 0 &&
      Number.isFinite(teleport) &&
      teleport >= stepLength
    )
  )
    throw RangeError('Invalid stride');
  let last;
  let remaining = stepLength;
  let foot = -1;
  function reset(point) {
    last = point && { x: point.x, z: point.z };
    remaining = stepLength;
    foot = -1;
  }
  function move({ x, z }) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) {
      reset();
      return [];
    }
    if (!last) {
      reset({ x, z });
      return [];
    }
    const dx = x - last.x,
      dz = z - last.z;
    const distance = Math.hypot(dx, dz);
    if (distance > teleport) {
      reset({ x, z });
      return [];
    }
    if (distance < 1e-10) return [];
    const ux = dx / distance,
      uz = dz / distance;
    const contacts = [];
    while (remaining <= distance + 1e-9) {
      const along = Math.min(remaining, distance);
      contacts.push({
        x: last.x + ux * along - uz * foot * halfWidth,
        z: last.z + uz * along + ux * foot * halfWidth,
        ux,
        uz,
        foot,
        fraction: along / distance,
      });
      remaining += stepLength;
      foot = -foot;
    }
    remaining -= distance;
    last = { x, z };
    return contacts;
  }
  return { move, reset };
}

export const surfaces = ['snow', 'mud', 'fox', 'hoof'];
export const slug = (id) => 'movement/' + id + '_print/toon';
export function settings(query) {
  const params = new URLSearchParams(query);
  const cm = Number(params.get('cm'));
  const ground = params.get('ground');
  return {
    ground: surfaces.includes(ground) ? ground : 'snow',
    cm: Number.isInteger(cm) && cm >= 36 && cm <= 90 ? cm : 52,
    fast: params.get('pace') === 'run',
    paused: params.get('paused') === '1',
  };
}
