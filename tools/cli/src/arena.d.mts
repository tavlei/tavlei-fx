type Combo = { key: string; title: string; layers: string[] };
export function listCombos(): { combos: Combo[] };
export function showCombo(root: string, selection: string, language?: 'js' | 'ts'):
  (Combo & { language: 'js' | 'ts'; source: string; textures: string[]; registryKeys: string[];
    origin: [number, number, number]; loopCount: number; preset: string }) | undefined;
