// Option B "ink": the coin's star layers use a star with a dark ink band baked in (make-ink.ts); the motes use the ink
// disc. Same emitters and counts as the shipped coin; only textures change. Values are guesses by Claude.
import { byId, coin, draft, INK_DISC, INK_STAR } from '../common';

const ink = (id: string, texture: typeof INK_STAR | typeof INK_DISC) => {
  const e = byId(coin, id);
  return { ...e, render: { ...e.render, texture } };
};

export default draft(coin, [
  byId(coin, 'glow'),
  { ...ink('motes', INK_DISC), size: [0.05, 0.065] as [number, number] },
  ink('glints', INK_STAR),
  ink('flash', INK_STAR),
  byId(coin, 'ring'),
  ink('stars', INK_STAR),
]);
