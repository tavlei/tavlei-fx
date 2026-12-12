import type { EffectRef, Fx, Style } from 'tavlei-fx';

type Point = [number, number, number];
type Layer = {
  title: string; ref: EffectRef; at: Point; style: Style; handle?: string;
  impact?: EffectRef;
};
const floor: Point = [0, .025, 0];
const layer = (title: string, ref: EffectRef, at: Point, handle?: string, style: Style = 'realistic'): Layer =>
  ({ title, ref, at, handle, style });

export const combos = [
  ['meteor', 'Meteorfall', 'sky_strike/meteor', 'realistic', 'fire'],
  ['void', 'Singularity', 'vortex/black_hole', 'realistic', 'void'],
  ['wings', 'Phoenix', 'aura/wings', 'realistic', 'fire'],
  ['frost', 'Ice Nova', 'nova/pulse', 'realistic', 'ice'],
  ['inferno', 'Firestorm', 'vortex/tornado', 'realistic', 'fire'],
  ['gate', 'Star Gate', 'portal/vertical', 'realistic', 'tech'],
  ['bloom', 'Life Bloom', 'aoe/lotus', 'toon', 'nature'],
  ['tempest', 'Tempest', 'vortex/tornado', 'realistic', 'lightning'],
] as const;

// A meteor and its impact share a trigger. Treat the pair as one editable layer.
export const recipes: Record<string, Layer[]> = {
  meteor: [
    { ...layer('Meteor + impact', 'sky_strike/meteor:fire', floor), impact: 'explosion/large' },
    layer('Seal', 'magic_circle/seal', floor),
  ],
  void: [
    layer('Black hole', 'vortex/black_hole:void', [0, 1.4, 0], 'loop'),
    layer('Portal', 'portal/ground', floor, 'portal'),
    layer('Shockwave', 'nova/shockwave', [0, 1.4, 0]),
  ],
  wings: [
    layer('Feathers', 'aura/wings:fire', [-2.4, .9, 0], 'loop'),
    layer('Flame outline', 'aura/wings:fire', [-2.4, .66, 0], 'fireWings', 'toon'),
    layer('Ritual', 'magic_circle/ritual', [-2.4, .025, 0]),
    layer('Runes', 'aura/runes', [-2.4, .5, 0], 'runes'),
  ],
  frost: [
    layer('Ice pulse', 'nova/pulse:ice', floor),
    layer('Snow', 'weather/snow', [0, .02, 0], 'snow'),
    layer('Eruption', 'aoe/eruption', [0, .05, 0]),
    layer('Ring', 'nova/ring', [0, .1, 0]),
  ],
  inferno: [
    layer('Fire vortex', 'vortex/tornado:fire', floor, 'vortex'),
    layer('Spiral', 'vortex/fire_whirl:fire', [0, .05, 0], 'helix', 'toon'),
    layer('Blazing core', 'environment_loop/campfire:fire', [0, .08, 0], 'core'),
    layer('Ignition', 'explosion/firebomb:fire', [0, .24, 0]),
  ],
  gate: [
    layer('Portal', 'portal/vertical:tech', [0, .92, 0], 'loop'),
    layer('Summoning circle', 'magic_circle/summon:tech', floor, 'seal', 'stylized_realistic'),
    layer('Shockwave', 'nova/shockwave:lightning', [0, .92, 0]),
  ],
  bloom: [
    layer('Lotus', 'aoe/lotus:nature', floor, undefined, 'toon'),
    layer('Healing burst', 'heal/burst:nature', [0, .18, 0]),
    layer('Sprouts', 'aoe/eruption:nature', [0, .05, 0], undefined, 'toon'),
  ],
  tempest: [
    layer('Funnel', 'vortex/tornado:lightning', floor, 'cloud'),
    layer('Thundercloud', 'weather/storm:lightning', [0, 1.025, 0], 'storm'),
    layer('Bolt', 'sky_strike/lightning_strike:lightning', floor),
    layer('Shock front', 'nova/shockwave:lightning', [0, .6, 0]),
    layer('Ball lightning', 'cast/charge:lightning', [0, 1.22, 0], 'core'),
    layer('Discharge', 'aura/ring:lightning', [0, .18, 0], 'ring', 'toon'),
  ],
};

export function layerMask(shot: string, bits?: string | null) {
  const count = recipes[shot].length;
  return bits?.length === count && /^[01]+$/.test(bits) && bits.includes('1') ? bits : '1'.repeat(count);
}

const frameInstructions = 'Run fx.update(dt) once per frame with dt in seconds, including during fade-out. Reuse any existing update call. Verify playback, replay and texture loading in the browser.';

function registryInstructions(...selections: string[]) {
  const inputs = selections.map(s => '"' + s + '"').join(' ');
  return [
    'Keep an existing full registry. For a selective registry, merge the exported definitions into the game registry without losing other effects or impacts.',
    'Run from the checkout with new output paths in the game. For Vite, add the generated plugin only if texture serving is missing. Include all required selections in both commands.',
    'npm run --silent arena:combo -- --registry effects.json ' + inputs,
    'npm run --silent arena:combo -- --vite fx-textures.mjs ' + inputs,
  ].join('\n');
}

// Only use the snippet emitted by the preview or shortcut, never raw URL or search input.
export function singlePrompt(code: string, assets: string[]) {
  return [
    'Integrate this Tavlei FX effect in my three.js game using the selected style and element.',
    'Use the local Tavlei FX checkout and skills/tavlei-fx/SKILL.md. Ask for the checkout if missing.',
    'Use the regular web package and its matching textures. Reuse my scene and render loop.',
    ...assets.map(key => 'From the checkout run npm run --silent arena:combo -- --textures ' + key + ' for the package-relative PNG paths.'),
    assets.length ? registryInstructions(...assets) : '',
    'Adapt the arena coordinates to my game. Keep gameplay logic unchanged.',
    code.includes('fx.status(enemy,') ? 'Use the target THREE.Object3D as enemy for the three-second burn after impact.' : '',
    code.split('\n')[0],
    code.startsWith('const loop =') ? 'Call loop.stop() when the ability ends.' : '',
    frameInstructions,
  ].filter(Boolean).join('\n');
}

// Never interpolate the page URL or unchecked query values into shell commands.
function selection(shot: string, bits?: string) {
  const match = combos.find(([key]) => key === shot);
  if (!match) throw Error('Unknown arena combo');
  const mask = layerMask(shot, bits);
  const preset = '?show=' + shot + (mask.includes('0') ? '&layers=' + mask : '');
  return { match, mask, preset };
}

export function starterCommand(shot: string, bits?: string) {
  const { mask, preset } = selection(shot, bits);
  const suffix = mask.includes('0') ? '-' + mask : '';
  return 'npm run arena:starter -- "' + preset + '" ../' + shot + suffix + '-demo';
}

export function agentPrompt(shot: string, bits?: string) {
  const { match, mask, preset } = selection(shot, bits);
  const selected = recipes[shot].filter((_, i) => mask[i] === '1');
  const details = selected.map(l => l.ref + (l.impact ? ' + ' + l.impact : '') + ' (' + l.style + ')');
  return [
    'Add the Tavlei FX ' + match[1] + ' combo to my three.js project using exactly these layers — ' + details.join(', ') + '.',
    'If Tavlei FX MCP is connected, call show_combo ' + JSON.stringify({ selection: preset }) +
      ' and use the returned source and textures. Check registryKeys for required definitions. For TypeScript add "language":"ts" to the arguments.',
    'Otherwise use the Tavlei FX checkout and skills/tavlei-fx/SKILL.md. Ask for the checkout if missing.',
    'From the checkout run these commands to get the module and package-relative PNG paths. For TypeScript replace the final dash in the first command with a new .ts path.',
    'npm run --silent arena:combo -- "' + preset + '" -',
    'npm run --silent arena:combo -- --textures "' + preset + '"',
    registryInstructions(preset),
    'Call playCombo(fx, at) once per cast with at set to the world position [x, y, z].',
    'Serve those assets in development and production. Reuse my scene and render loop. Keep gameplay logic unchanged.',
    selected.some(l => l.handle) ? 'Call the returned stop function when the ability ends.' : '',
    frameInstructions,
  ].filter(Boolean).join('\n');
}

// Preview and copy use one list of enabled layers and exactly the same placements.
export function castCombo(fx: Fx, shot: string, bits: string | undefined, flash: () => void) {
  const mask = layerMask(shot, bits);
  const calls: string[] = [], stops: string[] = [];
  recipes[shot].forEach(({ ref, at, style, handle, impact }, i) => {
    if (mask[i] !== '1') return;
    const pos = '[' + at.join(', ') + ']';
    if (handle) {
      fx.loop(ref, at, { style });
      calls.push(`const ${handle} = fx.loop('${ref}', ${pos}, { style: '${style}' })`);
      stops.push(`// ${handle}.stop()`);
    } else {
      const play = fx.play(ref, { at, style });
      let code = `fx.play('${ref}', { at: ${pos}, style: '${style}' })`;
      if (impact) {
        play.onHit(() => {
          fx.play(impact, { at: [0, .45, 0], style });
          flash();
        });
        code += `.onHit(() => fx.play('${impact}', { at: [0, .45, 0], style: '${style}' }))`;
      }
      calls.push(code);
    }
  });
  return [...calls, ...stops].join('\n');
}
