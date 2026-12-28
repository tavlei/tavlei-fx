import { expect, it } from 'vitest';
import { FxirSchema } from '../src/fxir';
import { readFileSync } from 'node:fs';

const base = JSON.parse(readFileSync(new URL('./fixtures/mesh-min.json', import.meta.url), 'utf8'));
const path = [
  [
    [0, -1],
    [1, 2],
  ],
  [[0, 3]],
  [
    [0, 0],
    [1, -1],
  ],
];
function example(offsetOverPhase: unknown, patch: Record<string, unknown> = {}) {
  return { ...base, emitters: [{ ...base.emitters[0], offsetOverPhase, ...patch }] };
}

it('keeps the optional phase offset on a local mesh and on a world space emitter', () => {
  for (const space of ['local', 'world']) {
    expect(FxirSchema.parse(example(path, { space })).emitters[0]?.offsetOverPhase).toEqual(path);
  }
});

it('rejects incomplete offsets, invalid times or a track without a phase clock', () => {
  for (const offset of [
    [],
    path.slice(0, 2),
    [...path, [[0, 0]]],
    [[], ...path.slice(1)],
    [
      [
        [0.4, 0],
        [0.3, 1],
      ],
      ...path.slice(1),
    ],
    [
      [
        [0, 0],
        [1.01, 0],
      ],
      ...path.slice(1),
    ],
    [[[0, Infinity]], ...path.slice(1)],
  ]) {
    expect(FxirSchema.safeParse(example(offset)).success).toBe(false);
  }
  for (const patch of [{ phase: undefined }, { sub: true, phase: undefined }]) {
    const result = FxirSchema.safeParse(example(path, patch));
    expect(result.success).toBe(false);
    if (!result.success)
      expect(result.error.issues.some((x) => x.path.includes('offsetOverPhase'))).toBe(true);
  }
});
