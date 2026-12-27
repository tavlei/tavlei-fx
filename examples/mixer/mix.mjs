// A share link contains bounded numbers and catalog keys only. Never read a
// path supplied by a link. Names and availability come from the local index.
export const MAX = 6;
export const settings = ['studio', 'harbor', 'mage', 'duel'];
export const label = (s) => s.replaceAll('_', ' ').replace(/^./, (x) => x.toUpperCase());
export const source = (row) => (row.pr ? '../preview/' : '../catalog/');
export const endTime = (list) => list.length ? Math.max(...list.map((l) => l.at + l.duration)) : 1;
export const accents = ['#ffca80', '#90dfcf', '#ccabff', '#ff939e', '#87ccff', '#c7df82'];
const bounded = (n, start, end) => Number.isFinite(n) && n >= start && n <= end;
export const clamp = (n, start, end) => Math.min(end, Math.max(n, start));
export const round = (n) => Math.round(n * 100) / 100;
const valid = /^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/;

export function indexOf(rows) {
  const index = new Map();
  for (const item of rows) {
    if (
      !valid.test(item.slug) ||
      item.slug.length > 160 ||
      !bounded(item.duration, 0.01, 120) ||
      !item.elements?.includes(item.element)
    )
      continue;
    if (index.has(item.slug)) continue;
    const [role, variant, style] = item.slug.split('/');
    const name = label(variant);
    index.set(item.slug, {
      slug: item.slug,
      role,
      variant,
      name,
      style,
      pr: item.pr || 0,
      collection: item.collection || 'Library',
      elements: item.elements,
      element: item.element,
      duration: item.duration,
      lifecycle: item.lifecycle,
      terms: [
        role.replaceAll('_', ' '),
        name,
        style,
        item.collection || 'Library',
        ...item.elements,
        item.slug,
        item.lifecycle,
      ]
        .join(' ')
        .toLowerCase(),
    });
  }
  return index;
}
export function layer(index, slug, element, at = 0, x = 0, y = 0, mute = false) {
  const row = index.get(slug);
  if (
    !row ||
    !row.elements.includes(element ?? row.element) ||
    !bounded(at, 0, 6) ||
    !bounded(x, -2, 2) ||
    !bounded(y, -1, 2)
  )
    return;
  return { ...row, element: element ?? row.element, at: round(at), x: round(x), y: round(y), mute: !!mute };
}
export function serialize(layers, setting) {
  const query = new URLSearchParams({ stage: setting });
  for (const l of layers) {
    query.append('fx', [l.slug, l.element, round(l.at), round(l.x), round(l.y), l.mute ? 1 : 0].join(','));
  }
  return query.toString().replaceAll('%2F', '/').replaceAll('%2C', ',');
}
export function parseQuery(params, index) {
  const fields = params.getAll('fx');
  if (!fields.length || fields.length > MAX) return;
  const layers = [];
  for (const record of fields) {
    const [slug, element, at, x, y, mute, ...extra] = record.split(',');
    if (extra.length || !['0', '1'].includes(mute) || ![at, x, y].every((s) => /^-?\d(\.\d{1,2})?$/.test(s)))
      return;
    const value = layer(index, slug, element, Number(at), Number(x), Number(y), mute === '1');
    if (!value) return;
    layers.push(value);
  }
  const stage = params.get('stage');
  return { layers, setting: settings.includes(stage) ? stage : 'studio' };
}
export function choices(index) {
  return [
    [
      'Phoenix',
      'mage',
      ['aura/wings/realistic', 'fire', 0, 0, -0.31],
      ['magic_circle/ritual/toon', 'fire', 0.07],
      ['nova/shockwave/toon', 'fire', 0.76],
    ],
    [
      'Frost duel',
      'duel',
      ['weather/snow/realistic', 'ice'],
      ['projectile/orb/toon', 'ice', 0.48],
      ['nova/shockwave/toon', 'ice', 1.43, 1.05],
    ],
    [
      'Sunken gate',
      'studio',
      ['portal/ground/toon', 'void'],
      ['aura/crescent_wings/toon', 'arcane', 0.34],
      ['explosion/void_bloom/toon', 'void', 1.58],
    ],
    [
      'Moon garden',
      'harbor',
      ['environment_loop/fountain/realistic', 'water'],
      ['celebration/butterflies/toon', 'nature', 0.47],
      ['heal/pollen_burst/toon', 'nature', 1.26],
    ],
    [
      'Starfall',
      'harbor',
      ['weather/aurora/realistic', 'ice', 0, 0, 0.32],
      ['sky_strike/meteor/realistic', 'ice', 0.17],
      ['ground_slam/frozen_spires/toon', 'ice', 1.58],
    ],
    [
      'Lantern festival',
      'harbor',
      ['environment_loop/windmill/realistic', 'wind', 0, -0.95],
      ['celebration/gold_willow/realistic', 'fire', 0.07, 0.67, 0.18],
      ['celebration/heart_shell/realistic', 'fire', 1.46, 0.74, 0.22],
    ],
    [
      'High summer',
      'mage',
      ['aura/wings/toon', 'holy'],
      ['aoe/lotus/toon', 'nature', 0.07],
      ['magic_circle/ritual/toon', 'nature', 0.49],
    ],
  ].flatMap(([name, setting, ...data]) => {
    const layers = data.map((args) => layer(index, ...args));
    return layers.every(Boolean) ? [{ name, layers, setting }] : [];
  });
}
export function frameFor(t, l) {
  if (l.mute || t < l.at || (l.lifecycle === 'one_shot' && t >= l.at + l.duration)) return -1;
  return Math.max(1, Math.round((t - l.at) * 60));
}
export function queryRows(items, term, category, scope) {
  const terms = term.trim().toLowerCase().split(/\s+/);
  return items.filter(
    (row) =>
      (!category || row.role === category) &&
      (scope === 'all' || (scope === 'review') === !!row.pr) &&
      terms.every((t) => row.terms.includes(t)),
  );
}
