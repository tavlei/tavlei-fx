// All decisions use a fixed clock. Rendering, particles and display refresh
// rate can change without changing the outcome of a wave.
export const step = 1 / 60;
export const beacon = [7.79, -3.15];
export const pads = [
  [-6.45, 0.14],
  [-1.29, -1.65],
  [-0.31, 1.31],
  [5.03, 3.56],
  [5.31, -0.61],
];
export const towers = [
  {
    id: 'koi-spout',
    heading: -26,
    cost: 6,
    radius: 4.35,
    damage: 3,
    period: 1.48,
    launch: 0.641,
    flight: 0.46,
    color: 0x5cffee,
  },
  {
    id: 'prism-spire',
    heading: -14,
    cost: 7,
    radius: 4.88,
    damage: 2,
    period: 1.19,
    launch: 0.914,
    flight: 0.27,
    color: 0x8ee5ff,
  },
  {
    id: 'storm-belfry',
    heading: 21,
    cost: 9,
    radius: 4.09,
    damage: 3,
    period: 1.76,
    launch: 0.836,
    flight: 0.21,
    color: 0xeb9bff,
  },
];
export const toys = {
  c: { id: 'clack-crab', heading: -19, speed: 2.24, life: 5, scale: 0.514, breach: 1 },
  s: { id: 'copper-snail', heading: 39, speed: 1.54, life: 13, scale: 0.562, breach: 2 },
  p: { id: 'puffer-blimp', heading: 34, speed: 3.12, life: 6, scale: 0.488, breach: 1 },
  r: { id: 'spring-ram', heading: -31, speed: 1.96, life: 19, scale: 0.539, breach: 2 },
};
export const waves = [
  { code: 'cc.cc.s.ccc', gap: 1.18, strength: 1 },
  { code: 'sp.ccp.scpp.cps', gap: 0.924, strength: 1.23 },
  { code: 'r.ccsp.cpr.ccpsrr', gap: 0.856, strength: 1.48 },
  { code: 'psspr.pppcr.spcc.srrp', gap: 0.726, strength: 2.11 },
  { code: 'rppcss.rrpcps.pccpr.rprR', gap: 0.703, strength: 2.65 },
];
export const maxLife = 7,
  recharge = 13;
const tau = Math.PI * 2;
const segments = [];
let length = 0;
function add(distance, sample) {
  segments.push({ start: length, distance, sample });
  length += distance;
}
function line(x, z, dx, dz) {
  const yaw = Math.atan2(dx, dz);
  add(Math.hypot(dx, dz), (u) => ({ x: x + u * dx, z: z + u * dz, yaw }));
}
function bend(x, z, r, angle, turn) {
  add((r * tau) / 4, (u) => {
    const a = angle + (turn * u * tau) / 4;
    return {
      x: x + r * Math.cos(a),
      z: z + r * Math.sin(a),
      yaw: Math.atan2(-turn * Math.sin(a), turn * Math.cos(a)),
    };
  });
}
line(-10.58, -3.15, 5.53, 0);
bend(-5.05, -1.8, 1.35, -tau / 4, 1);
line(-3.7, -1.8, 0, 3.75);
bend(-2.25, 1.95, 1.45, tau / 2, -1);
line(-2.25, 3.4, 3.4, 0);
bend(1.15, 1.95, 1.45, tau / 4, -1);
line(2.6, 1.95, 0, -3.55);
bend(4.15, -1.6, 1.55, tau / 2, 1);
line(4.15, -3.15, 2.54, 0);
export const roadLength = length;
export function onRoad(metres) {
  if (metres >= roadLength) return segments.at(-1).sample(1);
  const s = segments.find((a) => a.start + a.distance >= metres);
  return s.sample(Math.max(0, Math.min(1, (metres - s.start) / s.distance)));
}
const dist = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
export function stats(kind, level) {
  const spec = towers[kind];
  return {
    ...spec,
    radius: spec.radius + 0.34 * (level - 1),
    damage: spec.damage * [1, 1.69, 2.53][level - 1],
    period: spec.period * [1, 0.918, 0.834][level - 1],
    upgrade: level < 3 ? spec.cost + (level === 1 ? 1 : 5) : null,
  };
}

// Sample uniformly by distance along the same bends that the walkers use.
// The percentage measures the fraction of the path under fire.
// One entry per pad, tower and tier. Camera motion never invalidates them.
export const rangeDots = 80;
const sightLines = new Map();
export function sightLine(index, kind, level = 1) {
  const key = [index, kind, level].join('/');
  if (sightLines.has(key)) return sightLines.get(key);
  const [x, z] = pads[index],
    radius = stats(kind, level).radius;
  const marks = [],
    count = rangeDots * 25;
  let covered = 0;
  for (let i = 0; i < count; i++) {
    const p = onRoad(((i + 0.5) * roadLength) / count);
    if (dist({ x, z }, p) > radius) continue;
    covered++;
    if (i % 25 === 12) marks.push(p);
  }
  const line = { radius, marks, percent: Math.round((100 * covered) / count) };
  sightLines.set(key, line);
  return line;
}

export const frost = { speed: 0.39, pulse: 2.5, prism: 2.16 };

// Count only targets still on the pier. A later arrival can be at full
// speed while the pulse is active on the rest of the group.
export function frostStatus(s) {
  let count = 0,
    until = s.time;
  for (const u of s.active)
    if (u.slowed > s.time) {
      count++;
      until = Math.max(until, u.slowed);
    }
  return { count, tenths: count ? Math.max(1, Math.ceil((until - s.time) * 10 - 1e-8)) : 0 };
}

const clearance = { c: 0.065, s: 0.082, r: 0.113, p: 0, R: 0.465 };
const spacing = (front, back) => 1.055 + clearance[front] + clearance[back];

export function game(notify = () => {}) {
  let frame = 0,
    time = 0,
    pending = 0,
    seed = 0,
    waveStart = 0,
    cursor = 0;
  const state = {
    time: 0,
    wave: 0,
    mode: 'ready',
    life: maxLife,
    gold: 9,
    kills: 0,
    active: [],
    projectiles: [],
    slots: pads.map(() => null),
    charge: 0,
    beaconAt: null,
    nextId: 1,
    earned: 0,
    incoming: 0,
  };
  function signal(type, data = {}) {
    notify({ type, time, id: ++seed, ...data }, state);
  }
  function addTower(index, kind, built) {
    const [x, z] = pads[index];
    state.slots[index] = {
      x,
      z,
      index,
      kind,
      level: 1,
      cost: towers[kind].cost,
      built,
      next: built + 0.81,
      last: -10,
      aim: null,
      target: null,
      heading: index === 0 ? 1.04 : -0.49,
    };
  }
  addTower(0, 0, -3);
  function spawn(key, along = 0) {
    const boss = key === 'R',
      type = key.toLowerCase(),
      spec = toys[type];
    const life = Math.ceil(spec.life * waves[Math.max(0, state.wave - 1)].strength * (boss ? 1.84 : 1));
    const unit = {
      type,
      boss,
      life,
      max: life,
      id: state.nextId++,
      along,
      slowed: 0,
      hit: -9,
      age: 0,
      speed: spec.speed * (boss ? 0.86 : 1),
      ...onRoad(along),
    };
    state.active.push(unit);
    return unit;
  }
  // Two scouts waiting at the entrance make the route legible before play.
  spawn('c', 3.27);
  spawn('c', 1.2);
  function command(action, index, kind) {
    const { mode, gold, slots } = state;
    if (mode === 'won' || mode === 'lost') return false;
    if (action === 'start') {
      if (mode !== 'ready' || state.wave >= waves.length) return false;
      state.mode = 'wave';
      waveStart = time;
      state.wave++;
      cursor = state.wave === 1 ? 2 : 0;
      state.incoming = waves[state.wave - 1].code.slice(cursor).replaceAll('.', '').length;
      signal('start', { wave: state.wave });
      return true;
    }
    if (action === 'pulse') {
      if (mode !== 'wave' || state.wave < 2 || state.charge > 0 || !state.active.length) return false;
      state.charge = recharge;
      signal('pulse');
      for (const unit of [...state.active]) {
        unit.slowed = Math.max(unit.slowed, time + frost.pulse);
        harm(unit, 3, null);
      }
      return true;
    }
    if (!Number.isInteger(index) || !pads[index]) return false;
    const slot = slots[index];
    if (action === 'build') {
      if (slot || !Number.isInteger(kind) || !towers[kind] || gold < towers[kind].cost) return false;
      state.gold -= towers[kind].cost;
      addTower(index, kind, time);
      signal('build', { tower: slots[index] });
      return true;
    }
    if (!slot) return false;
    if (action === 'upgrade') {
      const cost = stats(slot.kind, slot.level).upgrade;
      if (!cost || gold < cost) return false;
      state.gold -= cost;
      slot.level++;
      slot.cost += cost;
      signal('upgrade', { tower: slot });
      return true;
    }
    if (action === 'sell' && mode === 'ready' && time >= slot.built + 0.81) {
      state.gold += Math.floor(slot.cost * 0.75);
      slots[index] = null;
      signal('sell', { tower: slot });
      return true;
    }
    return false;
  }
  function harm(unit, damage, shot) {
    if (unit.life <= 0 || !state.active.includes(unit)) return;
    unit.life = Math.max(0, unit.life - damage);
    unit.hit = time;
    if (unit.life < 1e-8) unit.life = 0;
    const kill = unit.life === 0;
    const payout = !kill ? 0 : unit.boss ? 4 : unit.type === 'r' ? 2 : 1;
    if (kill) {
      state.gold += payout;
      state.earned += payout;
      state.kills++;
      state.active.splice(state.active.indexOf(unit), 1);
    }
    signal('hit', { unit, damage, shot, kill, amount: payout });
  }
  function arrive(shot) {
    const { unit, kind, damage } = shot;
    const here = state.active.includes(unit);
    if (!here) {
      signal('miss', { shot });
      return;
    }
    signal('land', { shot });
    if (kind === 1) unit.slowed = Math.max(unit.slowed, time + frost.prism);
    harm(unit, damage, shot);
    if (kind === 0) {
      for (const other of [...state.active]) {
        if (dist(other, unit) < 1.78) harm(other, damage * 0.535, shot);
      }
    } else if (kind === 2) {
      const struck = new Set([unit]);
      let from = unit;
      for (let i = 0; i < 2; i++) {
        const to = state.active
          .filter((u) => !struck.has(u) && dist(u, from) < 2.9)
          .sort((a, b) => dist(a, from) - dist(b, from))[0];
        if (!to) break;
        signal('chain', { from, to, shot });
        struck.add(to);
        harm(to, damage * (i === 0 ? 0.82 : 0.66), shot);
        from = to;
      }
    }
  }
  function towersAct() {
    for (const slot of state.slots) {
      if (!slot) continue;
      if (slot.target && time + 1e-10 >= slot.fireAt) {
        const unit = slot.target;
        slot.target = null;
        if (state.active.includes(unit)) {
          const shot = {
            unit,
            kind: slot.kind,
            tower: slot.index,
            start: time,
            arrive: time + slot.plan.flight,
            damage: slot.plan.damage,
            serial: ++seed,
          };
          state.projectiles.push(shot);
          signal('fire', { tower: slot, shot });
        }
      }
      if (time + 1e-10 < slot.next || slot.target) continue;
      const plan = stats(slot.kind, slot.level);
      const candidates = state.active.filter((u) => dist(slot, u) <= plan.radius);
      let target = null;
      for (const u of candidates) {
        let reserved = 0;
        for (const s of state.projectiles) if (s.unit === u) reserved += s.damage;
        for (const other of state.slots) if (other?.target === u) reserved += other.plan.damage;
        if (reserved >= u.life) continue;
        if (!target || u.along > target.along) target = u;
      }
      if (!target) continue;
      slot.target = slot.aim = target;
      slot.plan = plan;
      slot.last = time;
      slot.next = time + plan.period;
      slot.fireAt = time + plan.period * (plan.launch / 2.09);
      signal('aim', { tower: slot, unit: target });
    }
  }
  function tick() {
    time = ++frame * step;
    state.time = time;
    if (state.mode !== 'wave') return;
    state.charge = state.charge < step + 1e-8 ? 0 : state.charge - step;
    const { code, gap } = waves[state.wave - 1];
    if (cursor < code.length && time - waveStart + 1e-7 >= gap * (cursor - (state.wave === 1 ? 1 : 0))) {
      // A stopped toy holds up the line. Wait outside the board when
      // the entrance is full, keeping the spawn sequence in order.
      const key = code[cursor],
        tail = state.active.at(-1);
      if (key === '.') cursor++;
      else if (!tail || tail.along >= spacing(tail.type, key)) {
        spawn(key);
        state.incoming--;
        cursor++;
      }
    }
    let ahead = null;
    for (const unit of [...state.active]) {
      unit.age += step;
      const wanted = unit.speed * step * (time < unit.slowed ? frost.speed : 1);
      const room = ahead
        ? ahead.along - unit.along - spacing(ahead.type, unit.boss ? 'R' : unit.type)
        : Infinity;
      const travel = Math.max(0, Math.min(room, wanted));
      unit.along += travel;
      unit.pace = travel / step;
      ahead = unit;
      Object.assign(unit, onRoad(unit.along));
      if (unit.along >= roadLength) {
        state.active.splice(state.active.indexOf(unit), 1);
        const amount = unit.boss ? 4 : toys[unit.type].breach;
        state.life = Math.max(0, state.life - amount);
        signal('breach', { unit, amount: -amount });
      }
    }
    if (state.life <= 0) {
      finish('lost');
      return;
    }
    for (const shot of [...state.projectiles]) {
      if (time + 1e-7 < shot.arrive) continue;
      state.projectiles.splice(state.projectiles.indexOf(shot), 1);
      arrive(shot);
    }
    towersAct();
    if (cursor === code.length && !state.active.length && !state.projectiles.length) {
      const end = state.wave === waves.length;
      if (!end) {
        state.gold += 4;
        state.earned += 4;
        state.charge = 0;
        if (state.wave === 1) state.beaconAt = time;
      }
      finish(end ? 'won' : 'ready');
    }
  }
  function finish(mode) {
    state.mode = mode;
    state.projectiles.length = 0;
    for (const slot of state.slots) if (slot) slot.target = slot.aim = null;
    signal(mode);
  }
  function advance(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0 || seconds > 10) throw Error('Expected 0 to 10 seconds');
    pending += seconds;
    while (pending + 1e-10 >= step) {
      pending -= step;
      tick();
    }
  }
  return { state, advance, command };
}
