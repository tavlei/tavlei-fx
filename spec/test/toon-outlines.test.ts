// Toon outline bands must surround their body, not sit beside it (docs/reports/2026-12-06-outline-offset).
// The checks rebuild each band's quad from the built FXIR with the engine rules the bands helpers encode
// (spec/src/bands.ts): a carrier fires where `carried` says, a stretched quad's head is at its particle and it is
// `stretchedLength` long. Before the fix these failed: storm segments overshot their joints, totem and rise outlines
// were off-centre, the afterimage cape had no shell.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { carried, stretchedLength, type Emitter, type Fxir, type Vec3 } from '../src/index';

const EFFECTS = process.env.TOON_OUTLINE_EFFECTS ?? fileURLToPath(new URL('../../effects/', import.meta.url));
const load = (id: string): Fxir => JSON.parse(readFileSync(`${EFFECTS}/${id}/toon.fx.json`, 'utf8')) as Fxir;
const num = (r: Emitter['size']): number => (typeof r === 'number' ? r : r[0]);
const byId = (fx: Fxir) => (id: string): Emitter => {
  const e = fx.emitters.find((x) => x.id === id);
  if (!e) throw new Error(`no emitter ${id} in ${fx.id}`);
  return e;
};
/** The carrier that fires `band` on death. */
const carrierOf = (fx: Fxir, band: string): Emitter => {
  const c = fx.emitters.find((e) => e.subEmitters?.some((s) => s.trigger === 'death' && s.emitter === band));
  if (!c) throw new Error(`no carrier fires ${band} in ${fx.id}`);
  return c;
};
const fire = (c: Emitter): Vec3 => carried(c.velocity ?? [0, 0, 0], num(c.lifetime), c.gravity ?? 0);
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
/** Head (at the particle) and tail of a stretched band born where its carrier fires, at its start speed. */
function span(fx: Fxir, band: string): { head: Vec3; tail: Vec3 } {
  const e = byId(fx)(band);
  const v = e.velocity ?? [0, 0, 0];
  const head = fire(carrierOf(fx, band));
  const len = stretchedLength(num(e.size), Math.hypot(...v), e.render.stretch ?? 0);
  return { head, tail: add(head, unit(v), -len) };
}
const centre = (s: { head: Vec3; tail: Vec3 }): Vec3 => add(s.head, add(s.tail, s.head, -1), 0.5);
const near = (a: Vec3, b: Vec3, tol = 1e-3) => a.every((x, i) => Math.abs(x - b[i]!) <= tol);

describe('toon outlines surround their body', () => {
  it('weather/storm: every band of a segment spans exactly the previous joint to its own', () => {
    const fx = load('weather/storm');
    const segs = fx.emitters.filter((e) => /^seg\d_\d_out$/.test(e.id)).map((e) => e.id.slice(0, -'_out'.length));
    expect(segs.length).toBeGreaterThan(0);
    for (const seg of segs) {
      const [, si, j] = /^seg(\d)_(\d)$/.exec(seg)!;
      const from = fire(byId(fx)(`strike${si}_j${Number(j)}`));
      const to = fire(byId(fx)(`strike${si}_j${Number(j) + 1}`));
      for (const band of ['out', 'body', 'core']) {
        const s = span(fx, `${seg}_${band}`);
        expect(near(s.head, to), `${seg}_${band} head`).toBe(true);
        expect(near(s.tail, from), `${seg}_${band} tail`).toBe(true);
      }
    }
  });

  it('summon/totem: outline, body and highlight of every stone and the plinth share one centre', () => {
    const fx = load('summon/totem');
    const groups = [...[0, 1, 2, 3].map((k) => [`seg${k}_ol`, `seg${k}_body`, `seg${k}_hi`]), ['base_ol', 'base']];
    for (const g of groups) {
      const c = centre(span(fx, g[0]!));
      for (const band of g.slice(1)) expect(near(centre(span(fx, band)), c), `${band} vs ${g[0]}`).toBe(true);
    }
  });

  it('summon/rise: rider and stand-in bands share one centre', () => {
    const fx = load('summon/rise');
    for (const g of [['rider_ol', 'rider', 'rider_core'], ['stand_ol', 'stand_body', 'stand_core']]) {
      const c = centre(span(fx, g[0]!));
      for (const band of g.slice(1)) expect(near(centre(span(fx, band)), c), `${band} vs ${g[0]}`).toBe(true);
    }
  });

  it('dash/afterimage: every ghost part has an outline shell', () => {
    const fx = load('dash/afterimage');
    const ids = new Set(fx.emitters.map((e) => e.id));
    const parts = fx.emitters.filter((e) => /^(land_)?(robe|cape|head)$/.test(e.id)).map((e) => e.id);
    expect(parts.length).toBe(6);
    for (const p of parts) expect(ids.has(`${p}_out`), `${p}_out`).toBe(true);
  });
});
