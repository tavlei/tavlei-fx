import { combos, layerMask, recipes } from '../examples/showcase/recipes';

const normalize = (s: string) => s.toLowerCase().replace(/[ _-]/g, '');

// Parse only the query. A shared link is data, never a request to fetch a page.
export function arenaQuery(input: string) {
  try {
    const url = new URL(/^(show|fx)=/.test(input) ? '?' + input : input, 'https://arena.invalid/');
    if (['http:', 'https:', 'file:'].includes(url.protocol)) return url.searchParams;
  } catch { return; }
}

export function parseCombo(input: string | undefined, separateMask?: string) {
  if (!input) return;
  let mask = separateMask;
  const link = input.includes('?') || input.startsWith('show=');
  let name = input;
  if (link) {
    const params = arenaQuery(input);
    if (!params || separateMask !== undefined || params.getAll('show').length !== 1 ||
        params.getAll('layers').length > 1 || params.has('fx')) return;
    name = params.get('show')!;
    mask = params.get('layers') ?? undefined;
  }
  const match = combos.find(([key, title]) => link ? key === name :
    [key, title].some(s => normalize(s) === normalize(name)));
  if (!match) return;
  const [key, title] = match;
  if (mask !== undefined && mask !== layerMask(key, mask)) return;
  const layers = recipes[key].filter((_, i) => !mask || mask[i] === '1');
  return { key, title, mask, layers };
}
