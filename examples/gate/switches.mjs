export const switches = [
  { id: 'finch-lever', label: 'Lever', color: 0xffb557 },
  { id: 'lily-plate', label: 'Lily', color: 0xff82ad },
  { id: 'sun-mirror', label: 'Mirror', color: 0x62eaf3 },
  { id: 'owl-door', label: 'Gate', color: 0xfbd065 },
];

export const url = 'https://tavlei.github.io/tavlei-fx/guides/owl-gate/';
export function share(seconds) {
  return url + '?at=' + seconds.toFixed(3);
}

export function readTime(search, duration) {
  const text = new URLSearchParams(search).get('at');
  if (!text || !/^\d{1,2}(?:\.\d{1,3})?$/.test(text)) return 0;
  return Math.min(Number(text), duration);
}
