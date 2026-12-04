// URL filters of the gallery: ?role=a,b (only these roles), ?id=role/variant (open the large view), ?embed=1 (compact, for an iframe).
export type GalleryFilter = { roles: string[]; id: string | null; embed: boolean };

const NAME = /^[a-z][a-z0-9_]*$/;

export function parseFilter(search: string): GalleryFilter {
  const q = new URLSearchParams(search);
  const roles = (q.get('role') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => NAME.test(s));
  const raw = q.get('id') ?? '';
  const id = /^[a-z][a-z0-9_]*\/[a-z][a-z0-9_]*$/.test(raw) ? raw : null;
  return { roles, id, embed: q.get('embed') === '1' };
}

export const hasFilter = (f: GalleryFilter): boolean => f.roles.length > 0 || f.id !== null;

/** Keeps entries of the wanted roles (or the wanted id); an unfiltered gallery keeps everything. Works for main and pending alike. */
export function applyFilter<T extends { id: string }>(list: T[], f: GalleryFilter): T[] {
  if (!hasFilter(f)) return list;
  return list.filter((e) => (f.id !== null ? e.id === f.id : f.roles.includes(e.id.split('/')[0]!)));
}
