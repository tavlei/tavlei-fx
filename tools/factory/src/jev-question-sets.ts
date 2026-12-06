// Jev question sets (stage 2 T7 tuning, docs/research/2026-12-05-jev-critic-probe.md). A set says which score and
// yes/no (noul) questions Jev gets, how the state is built (style guide in full or as short facts, which sheets) and
// how the answers become the six rubric scores. `rubric-v1` is the first adapter (kept for comparison); the default
// is chosen in tools/factory/critic-jev.json from the measured results.
//
// Jev reads criteria literally, judges every level on its own without seeing its number, loses accuracy on unrelated
// detail and is bad at counting (docs.typesafe.ai: Score, Noul, Model jaggedness). So the tuned levels describe what a
// contact sheet looks like at that level, with no numbers and no counts, and the style guide is cut to the facts that
// a level or a flag refers to.
import { CRITERIA, type Criterion } from './critic-common';
import { ANCHORS, levels, LIGHT_BG_QUESTION, styleChecks, type NoulSpec } from './jev-questions';

/** One level of a score question: the rubric value it stands for (code only, Jev never sees it) and its description. */
export type Level = { value: number; text: string };
/** A score question; its expected value fills every criterion in `fills`. */
export type ScoreQ = { id: string; fills: Criterion[]; instructions: string; levels: Level[] };
/**
 * A noul question. kind `check`: a rubric style check, yes = the check passes. `light`: yes = readable on the light sheet
 * (becomes light_bg_ok). `defect`: yes = the defect is visible; `penalty` lowers a criterion by weight * p(yes).
 */
export type FlagQ = NoulSpec & {
  kind: 'check' | 'light' | 'defect';
  criteria?: { true: string; false: string };
  /** Lower `criterion` by weight * p(yes) (weights are guesses fitted on the tune split). */
  penalty?: { criterion: Criterion; weight: number }[];
  /** Filter: revise when p(yes) >= gate (a guess fitted on the tune split). */
  gate?: number;
};

export type QuestionSet = {
  id: string;
  /** One line for the report and the CLI help. */
  about: string;
  /** Which sheets go in `state`. */
  images: 'dark+light' | 'dark';
  /** The style guide in full (docs/style/<style>.md) or only the short facts below. */
  guide: 'full' | 'facts';
  /** Longest image side in px (Jev: 256..1568). */
  maxSide: number;
  /** Expected value over the level probabilities, or the most probable level. */
  combine: 'ev' | 'argmax';
  scores: (style: string) => ScoreQ[];
  flags: (style: string) => FlagQ[];
  /** Set by forLifecycle when the questions were adapted to a seamless loop. */
  lifecycle?: 'loop';
};

// ---- rubric-v1: the first adapter, ten levels per criterion built from the rubric's 3/6/9 anchors ----

const v1Scores = (): ScoreQ[] => Object.entries(ANCHORS).map(([name, a]) => ({
  id: `score_${name}`,
  fills: [name as Criterion],
  instructions: `${a.question} Judge only what the frames show.`,
  levels: levels(a).map((text, i) => ({ value: i + 1, text })),
}));

const v1Flags = (style: string): FlagQ[] => [
  ...styleChecks(style).map((c) => ({ ...c, kind: 'check' as const })),
  { ...LIGHT_BG_QUESTION, kind: 'light' as const },
];

// ---- visual levels: what a game VFX contact sheet looks like at rubric 2, 4, 6, 7.5 and 9 ----

/** Rubric values of the five described levels (code only). */
const V = [2, 4, 6, 7.5, 9] as const;
const five = (texts: [string, string, string, string, string]): Level[] => texts.map((text, i) => ({ value: V[i]!, text }));

const READABILITY: ScoreQ = {
  id: 'score_readability',
  fills: ['readability'],
  instructions: 'How clearly can a player read the shape of this effect on both images (the dark image and the light-background image)?',
  levels: five([
    'The effect is hard to find: a faint smudge or a few specks in most frames, and it is invisible on the light-background image.',
    'The effect is a soft glowing blob or haze without a clear outline, or it is tiny and dim; on the light-background image it almost disappears.',
    'At its strongest moment the effect has a clear shape, but in other frames it is blurry or washed out, or large parts of it fade away on the light-background image.',
    'The effect has a clear shape with a defined outline in most frames on the dark image, and its main shape stays visible on the light-background image, although a part fades there.',
    'A bold, crisp silhouette in every frame on both images; the brightest part is compact and any glow around it is small.',
  ]),
};

const VALUE_COLOUR: ScoreQ = {
  id: 'score_value_colour',
  fills: ['value_colour'],
  instructions: 'How well are brightness and colour organised in the effect: a bright core, coloured middle tones, darker and dimmer outer and fading parts?',
  levels: five([
    'The whole effect is one flat white or grey mass with no colour, or many clashing colours; there is no brightness order.',
    'The main body is a flat white or pale-grey mass with no coloured middle band, or the smoke and fading parts are as bright as the main part.',
    'There is a bright core and some colour, but one part is too bright or too saturated, two colours compete, or a white or grey part looks out of place.',
    'Clear brightness order: a bright core, a saturated coloured middle band and darker outer parts, in one or two colours that suit the effect; fading parts are dimmer.',
    'Excellent control: the brightest point is exactly where the effect hits or is strongest, colours are few and harmonious, and every fading part is clearly dimmer and less saturated.',
  ]),
};

const TIMING: ScoreQ = {
  id: 'score_timing_weight',
  fills: ['timing_weight'],
  instructions: 'Reading the frames in order, how good is the timing of the effect: a build-up, a strong peak and a fade-out?',
  levels: five([
    'The frames look almost the same from start to end, or the effect appears and vanishes at once; there is no build-up, peak or fade.',
    'There is a peak, but no build-up before it or no fade after it, and all parts appear and disappear together.',
    'Build-up, peak and fade are all there, but one phase is too long or too short, or the peak lacks punch.',
    'A quick build-up, a strong peak early in the sequence, and a longer fade in which different parts disappear at different times.',
    'Perfectly staged: a short anticipation, a punchy impact with weight, and a long, layered fade where the bright parts go first and smoke or embers last.',
  ]),
};

const LAYERING: ScoreQ = {
  id: 'score_layering_richness',
  fills: ['layering_richness'],
  instructions: 'How rich is the effect in parts: a main shape plus secondary parts such as sparks, smoke, rings, glow, debris or light?',
  levels: five([
    'A single shape or blob and nothing else.',
    'Two parts at most, for example a core and a faint glow; it looks flat and sparse.',
    'A main shape plus some secondary parts, but one part that the effect needs is missing, or the secondary parts are tiny or faint.',
    'A main shape plus several clear secondary parts (for example sparks, smoke, a ring or light) that appear and fade at different times.',
    'Many well-chosen parts, staggered in time, nothing redundant; it looks rich without clutter.',
  ]),
};

/** Style fidelity levels per style, from the style guides (docs/style/<style>.md). */
const STYLE_LEVELS: Record<string, [string, string, string, string, string]> = {
  toon: [
    'It looks like a soft, realistic or glowing effect: blurred blobs, smooth gradients and haze, with no flat colour bands or hard edges.',
    'The main body (core, beam, rim or flame) is a fuzzy glowing blob or a smooth gradient; only small parts have hard edges.',
    'Mixed: several parts are flat colour bands with hard edges, but one main part is soft, blurred or a smooth white or grey gradient.',
    'Mostly flat colour bands with hard edges and bold simple shapes, like a cartoon; one small part is soft or blurred, such as a ring, a glow or a streak.',
    'A pure cel-animation look: every part is made of flat colour bands with hard edges and bold, simple shapes in a few colours.',
  ],
  realistic: [
    'It looks like a cartoon: flat colour bands, hard outlines and clean geometric shapes.',
    'Partly natural, but with obvious game-like elements: clean rings, perfect stars, symmetric shapes or neon colours.',
    'Natural fire, sparks or dust in places, but one main element is clean, geometric or game-like, such as a star-shaped flash or a perfect ring.',
    'Mostly natural and physically plausible: irregular sparks and streaks, soft dust or smoke, natural colours; one small part looks game-like or too thin.',
    'Fully natural and physical: irregular turbulent shapes, lit soft smoke and dust, believable fire and spark colours, nothing geometric.',
  ],
  anime: [
    'It looks like a realistic or flat effect with none of the anime traits: no sharp swooshes, no rim glow, no impact frame.',
    'One anime trait is present, but most shapes are soft blobs or generic glow.',
    'Mostly anime-like, with sharp tapered swooshes or star glints, but one main part is a soft blob or a flat generic shape.',
    'Clearly anime: sharp-tipped tapered swooshes, bright saturated core-to-edge colour, a rim glow and an impact frame; one small part is generic.',
    'Unmistakably anime in every part: sharp swooshes, star glints, rim glow, a bright impact frame and saturated element colours.',
  ],
  sci_fi_holo: [
    'It looks like fire, magic or a plain glow, with no hologram traits: no scanlines, no hex pattern, no fresnel rim.',
    'One hologram trait is present, but most of it is a soft generic glow in several colours.',
    'Mostly hologram-like, with a rim or pattern, but the pattern is hard to read or several accent colours compete.',
    'Clearly a hologram: a bright fresnel rim, a readable scanline or hex pattern and one accent colour; a small part is generic.',
    'Unmistakably a clean hologram in every part: crisp rim, readable pattern, a single accent colour, glitches only as short events.',
  ],
};

const styleQ = (style: string): ScoreQ => {
  const t = STYLE_LEVELS[style];
  if (!t) throw new Error(`no Jev style levels for style "${style}". What to do: add them to STYLE_LEVELS in tools/factory/src/jev-question-sets.ts from docs/style/${style}.md.`);
  return {
    id: 'score_style_fidelity',
    fills: ['style_fidelity'],
    instructions: `How closely does the effect look like the ${style.replace(/_/g, ' ')} style described in the style facts?`,
    levels: five(t),
  };
};

const TECHNICAL: ScoreQ = {
  id: 'score_technical',
  fills: ['technical'],
  instructions: 'How technically clean are the frames: no part cut off by the frame edge, no sudden pops, no stray or detached parts, no blocky or noisy patches?',
  levels: five([
    'Serious visual bugs in several frames: the effect is cut off by the frame edge, parts appear in unrelated places, or there are hard blocky patches.',
    'Two or more visible problems, for example the effect leaves the frame, a part pops in or out abruptly, or a part appears detached from the rest.',
    'One visible problem, for example a sudden pop between two frames, a part touching or crossing the frame edge, a noisy striped patch, or tiny square particles.',
    'Clean frames: the effect stays inside the frame, parts appear and fade smoothly; only a tiny flaw.',
    'Spotless: every part stays in frame, appears and fades smoothly, with clean edges and no stray pixels.',
  ]),
};

/** Concrete defects Opus names most (critic-reference README): yes = the defect is visible. */
const DEFECTS: FlagQ[] = [
  {
    id: 'defect_light_vanishes', kind: 'defect', penalty: [{ criterion: 'readability', weight: 1.5 }],
    instructions: 'On the light-background image, does most of the effect disappear, so that its shape cannot be made out in most frames?',
    criteria: { true: 'On the light background the effect is faint, washed out or only a few dark specks remain in most frames.', false: 'On the light background the main shape of the effect is clearly visible in most frames.' },
  },
  {
    id: 'defect_frame_edge', kind: 'defect', penalty: [{ criterion: 'technical', weight: 1.5 }],
    instructions: 'In the dark image, is part of the effect cut off by the border of its frame cell in at least one frame?',
    criteria: { true: 'A burst, sparks, a beam or the main shape touch the cell border and continue past it.', false: 'Every part of the effect stays inside its frame cell with space around it.' },
  },
  {
    id: 'defect_white_mass', kind: 'defect', penalty: [{ criterion: 'value_colour', weight: 1.5 }],
    instructions: 'Is the main body of the effect a flat white or light-grey mass with no coloured middle band?',
    criteria: { true: 'The core, flame, beam or rim is mostly plain white or grey, with no coloured band between the bright centre and the edge.', false: 'The main body shows colour: a coloured band between the bright centre and the edge.' },
  },
];

const softBlob = (style: string): FlagQ[] => (style === 'toon' || style === 'anime'
  ? [{
      id: 'defect_soft_blob', kind: 'defect', penalty: [{ criterion: 'style_fidelity', weight: 1.5 }],
      instructions: 'Is the main body of the effect a soft, blurry glowing blob with no hard edge?',
      criteria: { true: 'The core, beam, rim or flame has a fuzzy blurred edge that fades smoothly into the background.', false: 'The main body has hard, crisp edges between flat colour areas.' },
    }]
  : []);

const LIGHT_OK: FlagQ = { ...LIGHT_BG_QUESTION, kind: 'light' };

/** Short style facts: only what the levels and flags refer to (docs/style/<style>.md, "Look", palette, mistakes). */
export const STYLE_FACTS: Record<string, string[]> = {
  toon: [
    'Toon looks like cel animation: flat colour bands with hard edges, few colours (one main hue plus one accent), bold simple shapes.',
    'The core is near white-warm, a saturated middle band surrounds it, the outer band is darker. Pure white only on a 1-3 frame flash.',
    'Smoke is flat-banded and darker than the core, never a white blob. Glow stays small and dim.',
    'Mistakes: smooth gradients or blurred blobs inside a core; white everywhere; glow bigger and brighter than the core.',
  ],
  realistic: [
    'Realistic looks physically plausible: irregular, turbulent shapes; sparks as short streaks; lit, soft smoke and dust.',
    'Fire follows blackbody colours (white-yellow core, orange, deep red, dark); smoke is desaturated grey or brown.',
    'Mistakes: visible game-like rings, perfect stars or symmetry; neon saturated colours; smoke that dies with the flash.',
  ],
  anime: [
    'Anime is a toon base with sharp-tipped tapered swooshes, star glints, a rim glow, bright saturated core-to-edge colour and an impact frame.',
    'Gradients are allowed but with a visible middle step; outros are dimmer and less saturated.',
  ],
  sci_fi_holo: [
    'Sci-fi hologram: a fresnel rim, scanline or hex pattern, one accent colour, glitches only as short events.',
    'It must stay readable on a light background.',
  ],
};

export function styleFacts(style: string): string {
  const f = STYLE_FACTS[style];
  if (!f) throw new Error(`no Jev style facts for style "${style}". What to do: add them to STYLE_FACTS in tools/factory/src/jev-question-sets.ts from docs/style/${style}.md.`);
  return f.map((s) => `- ${s}`).join('\n');
}

/** Tuned defect weights and gates (fitted on the tune split, see the probe report): the frame-edge flag fires on
 * slashes that Opus rates well, so it carries no penalty; flat white mass and soft blob are the strongest signals. */
const TUNED: Record<string, Pick<FlagQ, 'penalty' | 'gate'>> = {
  defect_light_vanishes: { penalty: [{ criterion: 'readability', weight: 1.5 }] },
  defect_frame_edge: { penalty: [] },
  defect_white_mass: { penalty: [{ criterion: 'value_colour', weight: 3 }], gate: 0.8 },
  defect_soft_blob: { penalty: [{ criterion: 'style_fidelity', weight: 3 }], gate: 0.8 },
};
const tuned = (flags: FlagQ[]): FlagQ[] => flags.map((f) => (TUNED[f.id] ? { ...f, ...TUNED[f.id] } : f));

/** A sharper light-background pair: the light sheet has a pale sky above a dark ground, and Opus fails pale effects there. */
const LIGHT2: FlagQ[] = [
  {
    id: 'light_bg_ok', kind: 'light',
    instructions: 'On the light-background image, above the dark ground, does the effect keep a clear outline with strong contrast against the pale sky in most frames?',
    criteria: { true: 'The effect has dark, saturated or outlined parts that stand out clearly against the pale sky.', false: 'Above the ground the effect is pale, white or semi-transparent and blends into the pale sky.' },
  },
  {
    id: 'defect_light_vanishes', kind: 'defect', penalty: [{ criterion: 'readability', weight: 1.5 }],
    instructions: 'On the light-background image, does a large part of the effect look pale, white or washed out against the pale sky, so that its outline is hard to see?',
    criteria: { true: 'Large pale or white parts of the effect blend into the light sky; only small dark parts stand out.', false: 'The effect stands out from the light sky with clear contrast.' },
  },
];

const sixVisual = (style: string): ScoreQ[] => [READABILITY, VALUE_COLOUR, TIMING, LAYERING, styleQ(style), TECHNICAL];
const visualFlags = (style: string): FlagQ[] => [...styleChecks(style).map((c) => ({ ...c, kind: 'check' as const })), LIGHT_OK, ...DEFECTS, ...softBlob(style)];

const base = { images: 'dark+light' as const, maxSide: 1568, combine: 'ev' as const };

export const QUESTION_SETS: Record<string, QuestionSet> = {
  'rubric-v1': {
    ...base, id: 'rubric-v1', guide: 'full',
    about: 'first adapter: ten levels per criterion from the rubric 3/6/9 anchors, full style guide, both sheets',
    scores: v1Scores, flags: v1Flags,
  },
  'visual-levels': {
    ...base, id: 'visual-levels', guide: 'full',
    about: 'five concrete visual levels per criterion (no numbers, no counts), full style guide, both sheets, defect flags',
    scores: sixVisual, flags: visualFlags,
  },
  'visual-facts': {
    ...base, id: 'visual-facts', guide: 'facts',
    about: 'visual-levels with the style guide cut to short facts',
    scores: sixVisual, flags: visualFlags,
  },
  'visual-facts-dark': {
    ...base, id: 'visual-facts-dark', guide: 'facts', images: 'dark',
    about: 'visual-facts with the dark sheet only',
    scores: sixVisual, flags: (s) => visualFlags(s).filter((f) => f.kind !== 'light' && f.id !== 'defect_light_vanishes'),
  },
  'visual-facts-1024': {
    ...base, id: 'visual-facts-1024', guide: 'facts', maxSide: 1024,
    about: 'visual-facts with both sheets scaled to 1024 px',
    scores: sixVisual, flags: visualFlags,
  },
  'visual-tuned': {
    ...base, id: 'visual-tuned', guide: 'facts',
    about: 'visual-facts with tuned defect penalties and gates (flat white mass, soft blob), no frame-edge penalty',
    scores: sixVisual, flags: (s) => tuned(visualFlags(s)),
  },
  'visual-tuned-light2': {
    ...base, id: 'visual-tuned-light2', guide: 'facts',
    about: 'visual-tuned with a sharper light-background question pair (pale effect against the pale sky)',
    scores: sixVisual,
    flags: (s) => tuned(visualFlags(s).filter((f) => f.kind !== 'light' && f.id !== 'defect_light_vanishes')).concat(LIGHT2),
  },
  'visual-tuned-light2-1024': {
    ...base, id: 'visual-tuned-light2-1024', guide: 'facts', maxSide: 1024,
    about: 'visual-tuned-light2 with both sheets scaled to 1024 px (about half the input tokens)',
    scores: sixVisual,
    flags: (s) => tuned(visualFlags(s).filter((f) => f.kind !== 'light' && f.id !== 'defect_light_vanishes')).concat(LIGHT2),
  },
  'visual-four': {
    ...base, id: 'visual-four', guide: 'facts',
    about: 'four sharper score questions (readability, value/colour, style, technical); timing and layering take their mean; defect flags',
    scores: (style) => [
      READABILITY,
      VALUE_COLOUR,
      { ...styleQ(style) },
      { ...TECHNICAL },
    ],
    flags: visualFlags,
  },
};

// ---- loops: a seamless ambient loop (weather, environment_loop) has no build-up, peak or fade ----

/** Timing for a loop: rhythm, variation and seamlessness instead of anticipation, impact and dissipation. */
const LOOP_TIMING: ScoreQ = {
  id: 'score_timing_weight',
  fills: ['timing_weight'],
  instructions: 'The frames are samples from a seamless loop with no start and no end. Reading them in order, how good is the rhythm of the motion: lively variation (gusts, density waves, parts at different speeds and depths) and no visible restart?',
  levels: five([
    'Nothing changes from frame to frame, or the effect blinks on and off, or it visibly restarts: a frame jumps back to an earlier state.',
    'The motion is mechanical: every part moves the same way at the same speed, like one sliding texture, with no variation across the frames.',
    'There is motion and some variation, but it is weak or uneven: one part stays static, or the changes are too small to notice.',
    'Lively motion: parts move at different speeds and depths, and the density or brightness changes gently across the frames, with no visible restart.',
    'A natural, living rhythm: layered motion at several speeds, irregular gusts or waves that build and settle, and the last frame flows into the first without a jump.',
  ]),
};

/** Value and colour for a loop: depth order and a fitting palette instead of a bright core with a coloured band. */
const LOOP_VALUE_COLOUR: ScoreQ = {
  id: 'score_value_colour',
  fills: ['value_colour'],
  instructions: 'How well are brightness and colour organised in this ambient effect: a clear brightness order between near and far parts and between the main moving parts and the haze, in colours that suit it (white or grey is right for fog, snow, steam and mist)?',
  levels: five([
    'The whole effect is one flat, even veil or scatter with no brightness differences, or many clashing colours.',
    'Little brightness order: the main moving parts are as bright as the haze around them, or the colours do not suit the effect, such as neon where nature is muted.',
    'Some brightness order: the main parts stand out from the haze, but one part is too bright or too flat, or one colour looks out of place.',
    'Clear brightness order: the main parts stand out from the haze behind them, near parts are stronger than far parts, in one or two colours that suit the effect.',
    'Excellent control: a clear depth order from strong near parts to dim far parts, few harmonious colours that suit the effect, and no part brighter than it should be.',
  ]),
};

const LOOP_SCORES: Record<string, ScoreQ> = { [TIMING.id]: LOOP_TIMING, [VALUE_COLOUR.id]: LOOP_VALUE_COLOUR };

/**
 * The set for an effect lifecycle (taxonomy.lifecycle in the .fx.json). A `loop` swaps the one-shot timing and the
 * core-and-band value questions for the loop ones and keeps the white-mass flag as a record only (white fog, snow and
 * steam are right). The id stays, so the set's filter thresholds still apply. Other lifecycles get the set unchanged;
 * so does a set without the five-level timing question (rubric-v1).
 */
export function forLifecycle(set: QuestionSet, lifecycle: string | undefined): QuestionSet {
  if (lifecycle !== 'loop' || set.lifecycle === 'loop' || !set.scores('toon').some((q) => q === TIMING)) return set;
  return {
    ...set,
    lifecycle: 'loop',
    about: `${set.about}; loop rubric (rhythm and depth order, white mass not penalised)`,
    scores: (style) => set.scores(style).map((q) => (q === TIMING || q === VALUE_COLOUR ? LOOP_SCORES[q.id]! : q)),
    flags: (style) => set.flags(style).map((f) => (f.id === 'defect_white_mass' ? { ...f, penalty: [], gate: undefined } : f)),
  };
}

/** Used when critic-jev.json names no set: the best set of the tuning run (docs/research/2026-12-05-jev-critic-probe.md). */
export const DEFAULT_QUESTION_SET = 'visual-tuned-light2-1024';

export function questionSet(id: string): QuestionSet {
  const s = QUESTION_SETS[id];
  if (!s) throw new Error(`unknown Jev question set "${id}". What to do: use one of ${Object.keys(QUESTION_SETS).join(', ')}.`);
  return s;
}

/** The request `questions` object of a set. */
export function buildSetQuestions(set: QuestionSet, style: string): Record<string, unknown> {
  const q: Record<string, unknown> = {};
  for (const s of set.scores(style)) q[s.id] = { type: 'score', instructions: s.instructions, criteria: s.levels.map((l) => l.text) };
  for (const f of set.flags(style)) {
    const id = f.kind === 'check' || f.kind === 'light' ? `check_${f.id}` : f.id;
    q[id] = f.criteria ? { type: 'noul', instructions: f.instructions, criteria: f.criteria } : { type: 'noul', instructions: f.instructions };
  }
  return q;
}

export type ScoreAnswerLike = { score: number; probabilities?: Record<string, number> };

/** Rubric value of one score answer: expected value over the level probabilities, or the most probable level. */
export function levelValue(q: ScoreQ, a: ScoreAnswerLike, combine: QuestionSet['combine']): number {
  const probs = Object.entries(a.probabilities ?? {}).map(([k, p]) => [Number(k), p] as const).filter(([k]) => Number.isInteger(k) && q.levels[k]);
  const step = q.levels.length > 1 ? q.levels[1]!.value - q.levels[0]!.value : 0;
  const linear = q.levels.every((l, i) => Math.abs(l.value - (q.levels[0]!.value + i * step)) < 1e-9);
  // evenly spaced levels: the returned position is already the probability-weighted mean (docs.typesafe.ai Score)
  if (combine === 'ev' && linear) return q.levels[0]!.value + step * a.score;
  if (!probs.length) {
    // no distribution: interpolate the returned position between the two neighbouring level values
    const lo = Math.max(0, Math.min(q.levels.length - 1, Math.floor(a.score)));
    const hi = Math.min(q.levels.length - 1, lo + 1);
    const t = a.score - lo;
    return q.levels[lo]!.value * (1 - t) + q.levels[hi]!.value * t;
  }
  if (combine === 'argmax') return q.levels[probs.reduce((b, c) => (c[1] > b[1] ? c : b))[0]]!.value;
  const total = probs.reduce((s, [, p]) => s + p, 0) || 1;
  return probs.reduce((s, [k, p]) => s + q.levels[k]!.value * p, 0) / total;
}

/**
 * Six rubric criteria from the score answers (missing criteria take the mean of the asked ones) minus the defect
 * penalties. Values are unrounded, 1..10.
 */
export function combineScores(set: QuestionSet, style: string, values: Record<string, number>, noul: Record<string, number>, opts: { penalties?: boolean } = {}): Record<Criterion, number> {
  const out = {} as Record<Criterion, number>;
  for (const q of set.scores(style)) for (const c of q.fills) out[c] = values[q.id]!;
  const asked = Object.values(out);
  const fill = asked.reduce((a, b) => a + b, 0) / asked.length;
  for (const c of CRITERIA) if (out[c] === undefined) out[c] = fill;
  if (opts.penalties !== false) {
    for (const f of set.flags(style)) {
      if (f.kind !== 'defect' || typeof noul[f.id] !== 'number') continue;
      for (const p of f.penalty ?? []) out[p.criterion] -= p.weight * noul[f.id]!;
    }
  }
  for (const c of CRITERIA) out[c] = Math.min(10, Math.max(1, out[c]));
  return out;
}
