// Coordinates are fractions of the playable square. The visible ring
// around the fox marks the single point scored when the boundary fills.
export const clamp = (x) => Math.max(0.046, Math.min(0.954, x));
export function inside(alpha, u, v, n = 192) {
  const x = Math.max(0, Math.min(n - 1, Math.floor(n * u)));
  const y = Math.max(0, Math.min(n - 1, Math.floor(n * v)));
  return alpha[y * n + x] > 80;
}
export function pixels(bytes) {
  const alpha = new Uint8Array(bytes.length / 4);
  for (let i = 0; i < alpha.length; i++) alpha[i] = bytes[i * 4 + 3];
  return alpha;
}
export function step(p, target, speed) {
  const dx = target.x - p.x,
    dy = target.y - p.y;
  const k = Math.min(1, speed / Math.max(0.0001, Math.hypot(dx, dy)));
  return { x: clamp(p.x + dx * k), y: clamp(p.y + dy * k) };
}
export function frame(t) {
  return Math.min(23, Math.floor(24 * Math.max(t, 0)));
}
export const limit = 12;
export function sequence(names, first, random = Math.random) {
  const deck = names.filter((v) => v !== first);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return [first, ...deck].slice(0, limit);
}
export function clock(round, ms, relaxed) {
  return (relaxed ? 1.62 : 1) * Math.max(1220, ms * (1.323 - 0.05 * (round - 1)));
}
export const resolveRound = (round, hearts, hit) => ({
  hearts: hearts - Number(hit),
  status: hit && hearts === 1 ? 'lost' : round === limit ? 'won' : 'playing',
});
