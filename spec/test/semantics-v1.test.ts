import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  advanceClock, anchorPosition, applyStatus, mulberry32, phaseActive, proceduralMesh, proceduralTexture, requestStop,
  shakeOffset, startClock, triggerProc, validateFxir, valueNoise, proceduralMips, textureSize, HARD_TEXTURE_SIZE,
  SOFT_TEXTURE_SIZE,
  type ClockState, type Fxir, type FxEvent, type PhaseName, type StatusState,
} from '../src/index';
import { HARD_MASKS } from '../src/semantics/textures';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const load = (f: string) => JSON.parse(readFileSync(here(`../test-vectors/${f}`), 'utf8'));
const v1 = load('semantics-v1.json');
const r = validateFxir(load(v1.effect));
if (!r.ok) throw new Error(r.errors.join('\n'));
const base: Fxir = r.fx;

const name = (e: FxEvent): string =>
  e.kind === 'phase' ? `phase:${e.phase}` : e.kind === 'hitstop' ? `hitstop:${e.seconds}` : e.kind === 'shake' ? `shake:${e.index}` : e.kind;

describe('clock vectors', () => {
  v1.clock.forEach((c: any) => {
    it(c.name, () => {
      const fx = {
        ...base,
        taxonomy: { ...base.taxonomy, lifecycle: c.fx.lifecycle },
        duration: c.fx.duration,
        phases: c.fx.phases,
        feel: c.fx.feel,
      } as Fxir;
      let s!: ClockState;
      c.steps.forEach((st: any, i: number) => {
        let events: FxEvent[] = [];
        if (st.op === 'start') ({ s, events } = startClock(fx));
        else if (st.op === 'advance') ({ s, events } = advanceClock(fx, s, st.dt));
        else if (st.op === 'repeat')
          for (let k = 0; k < st.count; k++) {
            const o = advanceClock(fx, s, st.dt);
            s = o.s;
            events.push(...o.events);
          }
        else if (st.op === 'stop') s = requestStop(fx, s);
        else if (st.op === 'proc') s = triggerProc(fx, s);
        else throw new Error(`unknown op ${st.op}`);
        const where = `step ${i} (${st.op})`;
        // stop and proc return state only; their events come out of the next advance and are checked there.
        if (st.op !== 'stop' && st.op !== 'proc' && st.events) expect(events.map(name), where).toEqual(st.events);
        for (const [k, want] of Object.entries(st.state ?? {})) {
          const got = (s as any)[k];
          if (typeof want === 'number') expect(Math.abs(got - want), `${where}: ${k}`).toBeLessThanOrEqual(v1.tolerance);
          else expect(got, `${where}: ${k}`).toBe(want);
        }
        for (const [ph, want] of Object.entries(st.active ?? {}))
          expect(phaseActive(fx, s, ph as PhaseName), `${where}: active ${ph}`).toBe(want);
      });
    });
  });
});

describe('status vectors', () => {
  v1.status.forEach((c: any) => {
    it(c.name, () => {
      let s: StatusState | null = null;
      for (const st of c.steps) {
        if (st.op === 'tick') s = s && { remaining: Math.max(0, s.remaining - st.dt) };
        else {
          const o = applyStatus(s, st.seconds);
          s = o.s;
          expect(o.started).toBe(st.started);
          expect(o.proc).toBe(true);
          if (st.remaining !== undefined) expect(s.remaining).toBeCloseTo(st.remaining, 9);
        }
      }
    });
  });
});

describe('homing and zero-distance motion', () => {
  v1.anchor.forEach((c: any) => {
    it(c.name, () => {
      const p = anchorPosition({ ...base, motion: c.motion }, c.anchor, c.from, c.to, c.t);
      c.expected.forEach((e: number, k: number) => {
        expect(Number.isFinite(p[k])).toBe(true);
        expect(Math.abs(p[k]! - e)).toBeLessThanOrEqual(v1.positionTolerance);
      });
    });
  });
});

describe('textures', () => {
  v1.texture.forEach((c: any) => {
    it(`${c.name}${c.kind === 'texture' ? ` ${c.x},${c.y}` : ''}`, () => {
      if (c.kind === 'texture') expect(proceduralTexture(c.name, c.size)[c.y * c.size + c.x]).toBe(c.expected);
      else expect(Math.abs(valueNoise(c.u, c.v) - valueNoise(c.u + 1, c.v))).toBeLessThanOrEqual(v1.tolerance);
    });
  });

  it('noise is not constant and spark is a streak along u', () => {
    expect(new Set(proceduralTexture('noise', 32)).size).toBeGreaterThan(10);
    const s = proceduralTexture('spark', 64);
    expect(s[32 * 64 + 5]!).toBeGreaterThan(s[8 * 64 + 5]!);
  });
});

describe('shake vectors', () => {
  const sv = load('shake.json');
  sv.rng.forEach((c: any) =>
    it(`mulberry32(${c.seed})`, () => {
      const rnd = mulberry32(c.seed);
      for (const e of c.expected) expect(Math.abs(rnd() - e)).toBeLessThanOrEqual(sv.tolerance);
    }),
  );
  sv.shake.forEach((c: any) =>
    it(c.name, () => {
      const o = shakeOffset({ phase: 'impact', ...c.shake }, c.tau, c.seed);
      c.expected.forEach((e: number, k: number) => expect(Math.abs(o[k]! - e)).toBeLessThanOrEqual(sv.tolerance));
    }),
  );
});

describe('mesh vectors', () => {
  const mv = load('meshes.json');
  mv.cases.forEach((c: any) =>
    it(c.mesh.procedural, () => {
      const m = proceduralMesh(c.mesh);
      const n = m.positions.length / 3;
      expect(n).toBe(c.vertices);
      expect(m.indices.length).toBe(c.indices);
      expect(m.normals.length).toBe(m.positions.length);
      expect(m.uvs.length).toBe(n * 2);
      for (let k = 0; k < 3; k++) {
        const col = Array.from({ length: n }, (_, i) => m.positions[3 * i + k]!);
        expect(Math.abs(Math.min(...col) - c.min[k])).toBeLessThanOrEqual(mv.tolerance);
        expect(Math.abs(Math.max(...col) - c.max[k])).toBeLessThanOrEqual(mv.tolerance);
      }
      for (const [vi, uv] of c.uvs) {
        expect(Math.abs(m.uvs[2 * vi]! - uv[0])).toBeLessThanOrEqual(mv.tolerance);
        expect(Math.abs(m.uvs[2 * vi + 1]! - uv[1])).toBeLessThanOrEqual(mv.tolerance);
      }
      for (const i of m.indices) expect(i).toBeLessThan(n);
    }),
  );

  mv.cases.forEach((c: any) =>
    it(`${c.mesh.procedural}: triangle winding agrees with the normals`, () => {
      const m = proceduralMesh(c.mesh);
      let checked = 0;
      for (let t = 0; t < m.indices.length; t += 3) {
        const [a, b, d] = [m.indices[t]!, m.indices[t + 1]!, m.indices[t + 2]!];
        const p = (i: number) => [m.positions[3 * i]!, m.positions[3 * i + 1]!, m.positions[3 * i + 2]!];
        const e1 = p(b).map((x, k) => x - p(a)[k]!);
        const e2 = p(d).map((x, k) => x - p(a)[k]!);
        const f = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
        if (Math.hypot(...f) < 1e-9) continue; // degenerate (crescent tips, dome pole)
        const dot = [a, b, d].reduce((s, i) => s + f[0]! * m.normals[3 * i]! + f[1]! * m.normals[3 * i + 1]! + f[2]! * m.normals[3 * i + 2]!, 0);
        expect(dot).toBeGreaterThan(0);
        checked++;
      }
      expect(checked).toBeGreaterThan(0);
    }),
  );
});

describe('hard mask sizes and mips', () => {
  it('hard masks are HARD_TEXTURE_SIZE with a full mip chain, soft ones SOFT_TEXTURE_SIZE', () => {
    expect(textureSize('ring_hard')).toBe(HARD_TEXTURE_SIZE);
    expect(textureSize('soft_circle')).toBe(SOFT_TEXTURE_SIZE);
    const mips = proceduralMips('disc', 16);
    expect(mips.map((m) => m.length)).toEqual([256, 64, 16, 4, 1]);
    expect(mips[1]).toEqual(proceduralTexture('disc', 8));
  });

  // the corner shortcut is a speed-up only: at the size engines build it gives the same bytes as counting every sample
  for (const name of HARD_MASKS)
    it(`${name}: quick coverage equals exact coverage at ${HARD_TEXTURE_SIZE} px`, () => {
      const quick = proceduralTexture(name, HARD_TEXTURE_SIZE);
      const exact = proceduralTexture(name, HARD_TEXTURE_SIZE, true);
      let diff = 0;
      for (let i = 0; i < quick.length; i++) if (quick[i] !== exact[i]) diff++;
      expect(diff).toBe(0);
    });
});

describe('hard mask bytes (test-vectors/hard-masks.json, shared with Unity)', () => {
  const hm = load('hard-masks.json');
  const fnv = (bufs: Uint8Array[]) => {
    let h = 0x811c9dc5;
    for (const b of bufs) for (const x of b) h = Math.imul(h ^ x, 0x01000193) >>> 0;
    return h.toString(16).padStart(8, '0');
  };
  it('engine size matches the vector', () => expect(hm.size).toBe(HARD_TEXTURE_SIZE));
  for (const name of HARD_MASKS)
    it(`${name}: mip chain hash`, () => expect(fnv(proceduralMips(name, hm.size))).toBe(hm.fnv1a[name]));
});
