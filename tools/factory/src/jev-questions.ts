// Jev questions built from the critic rubric (docs/style/critic-rubric.md): one `score` question per criterion with ten
// levels (1-10), plus `noul` questions for the style checks and the light-background check. Jev judges every level on
// its own and never sees the numbers (docs.typesafe.ai/primitives/score), so every level is a described situation.

/** Anchors copied from the rubric table: what a 3, a 6 and a 9 look like. A test checks they still match the rubric. */
export const ANCHORS: Record<string, { question: string; a3: string; a6: string; a9: string }> = {
  readability: {
    question: 'How readable is the effect: can you tell what it is and what its silhouette is at impact and in every phase, also on the light background?',
    a3: 'Cannot tell what it is in the frame at impact; or glow hides the shape',
    a6: 'Role is clear at peak; silhouette muddy in some frames or on the light background',
    a9: 'Clear silhouette at peak and in every phase, also on light bg and when desaturated; bright solid part is hitbox-sized, glow low',
  },
  value_colour: {
    question: 'How well are value (brightness) and colour controlled across the layers and the phases?',
    a3: 'Pure 0/100% values across layers, or 3+ fighting hues; outros as bright as the primary',
    a6: 'Value order mostly right; one layer too saturated or two hues compete',
    a9: 'Highest value at the contact point, focus from contrast; palette matches the style guide and element; outros lower value, saturation and opacity',
  },
  timing_weight: {
    question: 'How good are the timing and the weight of the effect: anticipation, impact and dissipation across the 12 frames?',
    a3: 'All layers start and die together; no anticipation or no dissipation; feels floaty',
    a6: 'Phases present; one beat too long or short; weak sense of impact',
    a9: 'Anticipation, impact, dissipation visible and proportioned; layers die at different times; fast-in slow-out; hit has weight',
  },
  layering_richness: {
    question: 'How rich and well layered is the effect: primary and secondary layers as the style recipe asks?',
    a3: 'One or two layers; flat',
    a6: 'Primary plus some secondary; missing a layer that the role needs (smoke, sparks, light, decal)',
    a9: 'Primary and secondary layers per the style recipe, staggered, no redundant layers; looks rich without clutter',
  },
  style_fidelity: {
    question: 'How faithfully does the effect follow the named style guide (shape, palette, textures, motion)?',
    a3: 'Reads as another style',
    a6: 'Mostly the style; one layer breaks it (e.g. smooth gradient in toon)',
    a9: 'Unmistakably the style: shape, palette, textures, motion all per its guide',
  },
  technical: {
    question: 'How technically clean is the effect: clipping, popping, texture edges, loop seams?',
    a3: 'Hard clipping into floor or screen, visible popping, texture edges, loop jump',
    a6: 'One minor artefact (a one-frame pop, slight sprite edge)',
    a9: 'No hard clipping (soft particles), no popping at spawn/death, no sprite edges, loops seamless, flipbook ends on black',
  },
};

/** Ten level descriptions (index 0 = level 1 ... index 9 = level 10) from the three rubric anchors. Each is a distinct situation. */
export function levels(a: { a3: string; a6: string; a9: string }): string[] {
  return [
    `Unusable in every frame: ${a.a3}`,
    `Bad in most frames: ${a.a3}`,
    a.a3,
    `Weak: mostly like "${a.a3}", with a few good moments`,
    `Just below acceptable: close to "${a.a6}", with one clear defect of the kind "${a.a3}"`,
    a.a6,
    `Good: the problems of "${a.a6}" are mostly fixed, but it is not yet "${a.a9}"`,
    `Very good: nearly "${a.a9}", with one small flaw`,
    a.a9,
    `Exceptional: "${a.a9}", and nothing at all to fix`,
  ];
}

export type NoulSpec = { id: string; instructions: string };

/** Per-style extra checks of the rubric, each phrased so that yes = the check passes. */
export const STYLE_CHECKS: Record<string, NoulSpec[]> = {
  toon: [
    { id: 'toon_bands', instructions: 'The effect uses at most 4 flat colour bands per layer.' },
    { id: 'toon_hard_edges', instructions: 'The shapes of the effect have hard edges.' },
    { id: 'toon_smoke_flat', instructions: 'Any smoke in the effect is alpha-blended and flat-banded, not soft.' },
    { id: 'toon_no_gradient_core', instructions: 'The effect has no smooth gradient cores.' },
    { id: 'toon_scale_pop', instructions: 'The effect has a visible scale pop at the start.' },
  ],
  realistic: [
    { id: 'real_no_gamey_ring', instructions: 'The effect shows no visible gamey ring.' },
    { id: 'real_smoke_lit_soft', instructions: 'Any smoke in the effect is lit and soft-depth-faded.' },
    { id: 'real_blackbody', instructions: 'Fire and glow colours follow blackbody colours (deep red to orange to yellow to white).' },
    { id: 'real_smoke_outlives', instructions: 'Smoke outlives the fireball or the bright part of the effect.' },
    { id: 'real_haze_subtle', instructions: 'Any heat haze in the effect is subtle.' },
  ],
  anime: [
    { id: 'anime_sharp_swoosh', instructions: 'The swoosh or streak of the effect is sharp-tipped.' },
    { id: 'anime_impact_frame', instructions: 'The effect has an impact frame.' },
    { id: 'anime_rim_glow', instructions: 'The effect has a rim glow.' },
    { id: 'anime_anticipation', instructions: 'An anticipation is visible before the impact.' },
    { id: 'anime_accent_ok', instructions: 'The accent colour does not fight the dominant hue.' },
  ],
  sci_fi_holo: [
    { id: 'holo_fresnel_rim', instructions: 'A fresnel rim is visible on the effect.' },
    { id: 'holo_one_accent', instructions: 'The effect uses exactly one accent colour.' },
    { id: 'holo_glitch_event', instructions: 'Glitch appears as a short event, not constantly.' },
    { id: 'holo_pattern_readable', instructions: 'A scanline or hex pattern is readable on the effect.' },
  ],
};

/** Checks that apply to every style. */
export const COMMON_CHECKS: NoulSpec[] = [
  { id: 'all_primary_brightest', instructions: 'When the frames are desaturated, the primary part of the effect is still the brightest.' },
];

export const LIGHT_BG_QUESTION: NoulSpec = {
  id: 'light_bg_ok',
  instructions: 'On the second image (light background), the effect is still clearly readable: its shape is visible and does not vanish.',
};

export function styleChecks(style: string): NoulSpec[] {
  const s = STYLE_CHECKS[style];
  if (!s) throw new Error(`no Jev style checks for style "${style}". What to do: add them to STYLE_CHECKS in tools/factory/src/jev-questions.ts from docs/style/critic-rubric.md.`);
  return [...s, ...COMMON_CHECKS];
}

/** Request `questions` object: score_<criterion> (10 levels), noul questions. */
export function buildQuestions(style: string): Record<string, unknown> {
  const q: Record<string, unknown> = {};
  for (const [name, a] of Object.entries(ANCHORS)) {
    q[`score_${name}`] = { type: 'score', instructions: `${a.question} Judge only what the frames show.`, criteria: levels(a) };
  }
  for (const c of styleChecks(style)) q[`check_${c.id}`] = { type: 'noul', instructions: c.instructions };
  q[`check_${LIGHT_BG_QUESTION.id}`] = { type: 'noul', instructions: LIGHT_BG_QUESTION.instructions };
  return q;
}
