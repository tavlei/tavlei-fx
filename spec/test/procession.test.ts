import { it, expect } from 'vitest';
import { march } from '../src/procession';
import { procession } from '../src/summoning';
it('attaches each terrain section to a travelling beat, using the caster yaw', () => {
  const points = [
    { x: 0, size: 0.6 },
    { x: 0.636, z: 0.2, size: 0.8 },
    { x: 1.756, size: 1 },
  ];
  expect(Object.keys(procession)).toHaveLength(24);
  for (const k of Object.keys(procession)) {
    const list = march(
      k.slice(6) as Parameters<typeof march>[0],
      0.884,
      0.637,
      '#464845',
      '#ffff7b',
      points,
      'star',
    );
    expect(list.every((e) => e.anchor === 'source' && e.aim)).toBe(true);
    const beats = list.filter((e) => e.id.startsWith('section_') && !e.sub);
    expect(beats).toHaveLength(3);
    for (const [i, beat] of beats.entries()) {
      const scar = list.find((e) => e.id === 'scar_' + i + '_place')!;
      expect(beat.bursts[0]?.time).toEqual(scar.bursts[0]?.time);
      expect(beat.velocity?.[0]).toEqual(scar.velocity?.[0]);
      expect(beat.velocity?.[2]).toEqual(scar.velocity?.[2]);
    }
  }
});
it('rejects one-section paths', () =>
  expect(() => march('fin', 0.813, 0.721, '#13315f', '#ffe274', [{ x: 0, size: 1 }], 'foam')).toThrow());
