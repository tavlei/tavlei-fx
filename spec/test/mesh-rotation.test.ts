import { expect, it } from 'vitest';
import { FxirSchema } from '../src/fxir';
import { readFileSync } from 'node:fs';
const source = JSON.parse(readFileSync(new URL('./fixtures/mesh-min.json', import.meta.url), 'utf8'));

const track = [
  [
    [0, -15],
    [1, 35],
  ],
  [[0, 22]],
  [
    [0, 0],
    [1, 540],
  ],
];
const build = (patch: Record<string, unknown> = {}) => ({
  ...source,
  emitters: [{ ...source.emitters[0], rotation3dOverPhase: track, ...patch }],
});

it('accepts unwrapped local mesh rotation curves alongside the particle starting angles', () => {
  expect(FxirSchema.parse(build()).emitters[0]!.rotation3dOverPhase).toEqual(track);
});

it('rejects incomplete, non-monotonic or unbound mesh rotation tracks', () => {
  for (const rotation3dOverPhase of [
    [],
    [[], ...track.slice(1)],
    [
      ...track.slice(0, 2),
      [
        [1, 0],
        [0, 90],
      ],
    ],
    [...track.slice(0, 2), [[1.1, 5]]],
  ]) {
    expect(FxirSchema.safeParse(build({ rotation3dOverPhase })).success).toBe(false);
  }
  for (const patch of [
    { space: 'world' },
    { sub: true, phase: undefined },
    { rotation3d: undefined, render: { ...source.emitters[0]!.render, mode: 'billboard', mesh: undefined } },
  ]) {
    const res = FxirSchema.safeParse(build(patch));
    expect(res.success).toBe(false);
    if (!res.success) expect(res.error.issues.some((e) => e.path.includes('rotation3dOverPhase'))).toBe(true);
  }
});
