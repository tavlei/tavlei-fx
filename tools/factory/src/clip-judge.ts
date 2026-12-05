// Jev clip judge (stage 2): score a generated VFX video clip for use as a VFX source (isolated effect on black, no
// scene or characters, readable one-shot or loop, few artefacts). Jev takes images, not video (Multimodal Decisions
// guide), so a clip is judged from N keyframes: a contact sheet of 12 frames plus the first and the last frame as
// separate images. Results go next to the clip as `<clip>.jev.json`. Same key rules as the critic: see critic-jev.ts.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join } from 'node:path';
import { composeSheet, prepareImageBuffer } from './image';
import { readJevKey, type JevCfg } from './critic-jev';
import { redact } from './critic-common';

export const FRAME_COUNT = 12;

const exe = (name: 'ffmpeg' | 'ffprobe', env: Record<string, string | undefined>) => env[`${name.toUpperCase()}_BIN`] || name;

export function probeClip(clip: string, env: Record<string, string | undefined> = process.env): { duration: number; width: number; height: number } {
  const out = execFileSync(exe('ffprobe', env), ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', clip], { encoding: 'utf8' });
  const j = JSON.parse(out) as { streams: { width: number; height: number }[]; format: { duration?: string } };
  const duration = Number(j.format.duration);
  if (!j.streams[0] || !Number.isFinite(duration) || duration <= 0) throw new Error(`${clip}: no video stream or duration. What to do: check the file plays.`);
  return { duration, width: j.streams[0].width, height: j.streams[0].height };
}

/** Frame times: FRAME_COUNT evenly spaced inside the clip (centres of equal slices). */
export const frameTimes = (duration: number, n = FRAME_COUNT): number[] => Array.from({ length: n }, (_, i) => Math.round(((i + 0.5) / n) * duration * 1000) / 1000);

export function grabFrame(clip: string, t: number | 'last' | 'first', env: Record<string, string | undefined> = process.env): Buffer {
  const dir = mkdtempSync(join(tmpdir(), 'fx-clip-'));
  const out = join(dir, 'f.png');
  const run = (seek: string[], extra: string[]) => {
    try {
      execFileSync(exe('ffmpeg', env), ['-v', 'error', '-y', ...seek, '-i', clip, ...extra, out], { stdio: 'ignore' });
    } catch { /* a seek past the last frame writes nothing; the caller falls back */ }
    return existsSync(out);
  };
  try {
    const lastFrame = () => run(['-sseof', '-0.1'], ['-update', '1']); // the final frame of the clip
    const ok = t === 'last' ? lastFrame() : run(['-ss', String(t === 'first' ? 0 : t)], ['-frames:v', '1']) || lastFrame();
    if (!ok) throw new Error(`${clip}: ffmpeg could not read a frame. What to do: check the file plays.`);
    return readFileSync(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

type L = string[];
const SCALE = (q: string, levels: L) => ({ type: 'score', instructions: q, criteria: levels });

export type ClipSet = 'clip-v1' | 'clip-v2';
export const DEFAULT_CLIP_SET: ClipSet = 'clip-v2';

/**
 * Questions for a clip. Image 1 = contact sheet of 12 frames, image 2 = first frame, image 3 = last frame.
 * `clip-v1` is the first set; `clip-v2` (default) applies the critic tuning lessons: one dimension per score
 * (readability no longer mixes the shape with the loop), yes/no flags with explicit true/false criteria for the
 * background and isolation, and a loop flag that asks about size, position and brightness instead of "the same".
 */
export function clipQuestions(prompt?: string, set: ClipSet = DEFAULT_CLIP_SET): Record<string, unknown> {
  const q = clipQuestionsV1(prompt);
  if (set === 'clip-v1') return q;
  q.score_readability = SCALE('How clearly does the shape of the effect read in the frames of image 1, as a game player would see it?', [
    'No readable shape in any frame; it looks like noise, smoke everywhere or a static smear',
    'The shape is hard to make out in most frames: a soft blob or a cloud without an outline',
    'The shape reads at its strongest frame but is blurry or lost in several other frames',
    'A clear shape with a defined outline in nearly every frame',
    'A bold, crisp shape in every frame, with a bright compact core and a clear outline',
  ]);
  q.has_scene_background = {
    type: 'noul',
    instructions: 'Outside the effect, does any frame of image 1 show a background that is not black: a floor, ground, sky, horizon, wall, fabric, room or landscape?',
    criteria: { true: 'A surface, a horizon line, a texture or a lit room is visible behind or below the effect in at least one frame.', false: 'Everything outside the effect is black or near-black in every frame, apart from the glow of the effect itself.' },
  };
  q.has_person_or_character = {
    type: 'noul',
    instructions: 'Does any frame show a person, a character, an animal, a hand or a face?',
    criteria: { true: 'A human or animal body part or a character is visible in at least one frame.', false: 'Only the effect (fire, smoke, light, sparks) is visible.' },
  };
  q.loops_seamlessly = {
    type: 'noul',
    instructions: 'Do the first frame (image 2) and the last frame (image 3) show the effect at about the same size, position and brightness, so that jumping from the last frame back to the first would not be noticed?',
    criteria: { true: 'Both frames show the effect at a similar size, place and brightness; small changes of detail inside a flame do not matter.', false: 'One of the two frames is empty, much smaller, much brighter or in another place.' },
  };
  return q;
}

function clipQuestionsV1(prompt?: string): Record<string, unknown> {
  const q: Record<string, unknown> = {
    score_isolation: SCALE('How cleanly is the effect isolated on a black background in the frames of image 1?', [
      'A full scene or environment with ground, sky or objects; the effect is a small part of it',
      'A clearly visible background, ground or a person or character next to the effect',
      'A mostly dark background, but with visible non-black elements such as a floor glow, a grey gradient, text or a logo',
      'An almost pure black background, with only a faint haze or tint around the effect',
      'A pure black background everywhere outside the effect and nothing else in the frames',
    ]),
    score_vfx_usefulness: SCALE('How useful is this clip as a source for a game visual effect (a particle texture or flipbook cut out from it)?', [
      'Unusable: the effect cannot be recognised or cannot be cut out of the frames',
      'Poor: the effect is recognisable but cut off, off-centre, tiny or mixed with other things, so a cut-out would need heavy repair',
      'Usable with work: the effect is clear but one part of the clip (shape, brightness or framing) would need fixing',
      'Good: a clear centred effect that could be cut out and used with light clean-up',
      'Excellent: a clear, centred, well-shaped effect with a believable start, peak and fade that could be used as it is',
    ]),
    score_readability: SCALE('How well does the effect read as a one-shot or a loop across the 12 frames: a clear shape, a clear peak and a clear end?', [
      'No readable shape or progression; it looks like noise or a static blob',
      'The shape is hard to read in most frames and there is no clear peak or end',
      'The shape reads at its peak, but the build-up or the fade is unclear',
      'The shape reads in nearly every frame, with a clear peak and a mostly clear fade or loop',
      'A clear shape in every frame, a strong peak and a clean fade to black (one-shot) or a clean loop',
    ]),
    score_artefact_free: SCALE('How free of generation artefacts is the clip (flicker, morphing or melting shapes, ghosting, blocks, stray objects)?', [
      'Heavy artefacts in most frames: shapes melt or morph into something else, strong flicker or ghosting',
      'Clear artefacts in several frames that damage the effect',
      'Some artefacts, such as one distorted part or mild flicker, that a clean-up could hide',
      'Only minor artefacts that are visible when looking closely',
      'No visible artefacts in any of the frames',
    ]),
    has_person_or_character: { type: 'noul', instructions: 'A person, a character, an animal or a face is visible in the frames.' },
    has_text_or_logo: { type: 'noul', instructions: 'Text, a watermark, a subtitle or a logo is visible in the frames.' },
    has_scene_background: { type: 'noul', instructions: 'A scene, ground, sky, horizon or other background is visible instead of pure black.' },
    cut_off_by_frame: { type: 'noul', instructions: 'The effect is cut off by the edge of the frame in at least one frame of image 1.' },
    camera_moves: { type: 'noul', instructions: 'The camera appears to move, zoom or shake between the frames of image 1.' },
    one_shot_ends_empty: { type: 'noul', instructions: ['The last frame (image 3) is almost empty black, and the first frame (image 2) is almost empty black or only a small spark, so this is a one-shot that fades to nothing.'] },
    loops_seamlessly: { type: 'noul', instructions: 'The first frame (image 2) and the last frame (image 3) look almost the same, so the clip would loop without a visible jump.' },
  };
  if (prompt) q.matches_prompt = { type: 'noul', instructions: `The clip shows what this description asks for: ${prompt}` };
  return q;
}

export type ClipJudgement = {
  v: 1;
  clip: string;
  model: string;
  /** Question set (absent in sidecars written before clip-v2: clip-v1). */
  questions?: ClipSet;
  at: string;
  /** Jev takes images, not video: the clip is judged from keyframes. */
  input: { kind: 'keyframes'; frames: number; times: number[]; width: number; height: number; duration: number; images: string[] };
  scores: Record<string, number>;
  positions: Record<string, number>;
  probabilities: Record<string, Record<string, number>>;
  noul: Record<string, number>;
  mean: number;
  verdict: 'usable' | 'maybe' | 'reject';
  verdictRule: { status: 'guess'; text: string };
  usage: { inputTokens: number; outputTokens: number; costUsd: number | null };
  latencyMs: number;
  error?: string;
};

export const VERDICT_RULE = 'guess: reject if mean < 5, isolation <= 2, a person/character, text/logo or scene background is likely (noul >= 0.5); usable if mean >= 7 and no flag; else maybe';

export function clipVerdict(scores: Record<string, number>, noul: Record<string, number>, mean: number): ClipJudgement['verdict'] {
  const flag = (id: string) => (noul[id] ?? 0) >= 0.5;
  if (mean < 5 || (scores.isolation ?? 0) <= 2 || flag('has_person_or_character') || flag('has_text_or_logo') || flag('has_scene_background')) return 'reject';
  return mean >= 7 ? 'usable' : 'maybe';
}

export type JudgeOpts = { env?: Record<string, string | undefined>; fetchImpl?: typeof fetch; now?: string; prompt?: string; questions?: ClipSet;
  /** Test seam: replaces the ffprobe/ffmpeg process spawns (default: the real ones). */
  media?: { probe?: typeof probeClip; grab?: typeof grabFrame } };

type Answer = { type: string; score?: number; probabilities?: Record<string, number>; noul?: number };

export function mapClipAnswers(clipName: string, res: { answers?: Record<string, Answer>; usage?: { input_tokens?: number; output_tokens?: number; cost?: number } }, input: ClipJudgement['input'], cfg: JevCfg, latencyMs: number, at: string, prompt?: string, set: ClipSet = DEFAULT_CLIP_SET): ClipJudgement {
  const answers = res.answers;
  if (!answers) throw new Error('response has no "answers"');
  const scores: Record<string, number> = {};
  const positions: Record<string, number> = {};
  const probabilities: Record<string, Record<string, number>> = {};
  const noul: Record<string, number> = {};
  for (const id of Object.keys(clipQuestions(prompt, set))) {
    const a = answers[id];
    if (id.startsWith('score_')) {
      if (!a || a.type !== 'score' || typeof a.score !== 'number' || a.score < 0 || a.score > 4) throw new Error(`answer ${id} is missing or outside the five levels`);
      const name = id.slice(6);
      positions[name] = Math.round((a.score + 1) * 1000) / 1000;
      scores[name] = Math.min(5, Math.max(1, Math.round(a.score + 1)));
      probabilities[name] = Object.fromEntries(Object.entries(a.probabilities ?? {}).map(([k, v]) => [String(Number(k) + 1), v]));
    } else {
      if (!a || a.type !== 'noul' || typeof a.noul !== 'number' || a.noul < 0 || a.noul > 1) throw new Error(`answer ${id} is missing or not a probability`);
      noul[id] = a.noul;
    }
  }
  // mean on a 1-10 scale (the five levels doubled) so it reads like the critic means; clip-v2 uses the
  // probability-weighted positions, clip-v1 the rounded levels
  const vals = set === 'clip-v1' ? Object.values(scores) : Object.values(positions);
  const mean = Math.round((vals.reduce((x, y) => x + y, 0) / vals.length) * 2 * 10) / 10;
  void cfg;
  const u = res.usage;
  return {
    v: 1, clip: clipName, model: cfg.model, questions: set, at, input, scores, positions, probabilities, noul, mean,
    verdict: clipVerdict(scores, noul, mean), verdictRule: { status: 'guess', text: VERDICT_RULE },
    usage: { inputTokens: u?.input_tokens ?? 0, outputTokens: u?.output_tokens ?? 0, costUsd: typeof u?.cost === 'number' ? u.cost : null },
    latencyMs,
  };
}

/** Judge one clip. Config errors (key) throw; other failures return a judgement with `error` and verdict reject (never usable). */
export async function judgeClip(clip: string, cfg: JevCfg, opts: JudgeOpts = {}): Promise<ClipJudgement> {
  const env = opts.env ?? process.env;
  const key = readJevKey(cfg, env);
  const at = opts.now ?? new Date().toISOString();
  const name = basename(clip);
  const empty = (error: string, input?: ClipJudgement['input']): ClipJudgement => ({
    v: 1, clip: name, model: cfg.model, at, input: input ?? { kind: 'keyframes', frames: 0, times: [], width: 0, height: 0, duration: 0, images: [] },
    scores: {}, positions: {}, probabilities: {}, noul: {}, mean: 0, verdict: 'reject', verdictRule: { status: 'guess', text: VERDICT_RULE },
    usage: { inputTokens: 0, outputTokens: 0, costUsd: null }, latencyMs: 0, error: redact(error, [key]).slice(0, 500),
  });
  let input: ClipJudgement['input'];
  let state: unknown[];
  try {
    const probe = opts.media?.probe ?? probeClip;
    const grab = opts.media?.grab ?? grabFrame;
    const p = probe(clip, env);
    const times = frameTimes(p.duration);
    const frames = times.map((t) => grab(clip, t, env));
    const sheet = prepareImageBuffer(composeSheet(frames, 4), cfg.image);
    const first = prepareImageBuffer(grab(clip, 'first', env), cfg.image);
    const last = prepareImageBuffer(grab(clip, 'last', env), cfg.image);
    input = { kind: 'keyframes', frames: frames.length, times, width: p.width, height: p.height, duration: p.duration, images: ['contact sheet of 12 frames', 'first frame', 'last frame'] };
    const img = (u: string) => ({ type: 'image_url', image_url: { url: u } });
    state = [
      'You judge one AI-generated video clip as a source for a game visual effect (VFX). It should show a single isolated effect on a pure black background: no scene, no characters, no text. Judge only what the images show.',
      `The clip is ${p.duration.toFixed(1)} seconds long. It is given as keyframes.`,
      'Image 1: a contact sheet of 12 frames in time order, 4 columns by 3 rows, numbered 1 to 12 left to right, top to bottom:',
      img(sheet.dataUrl),
      'Image 2: the first frame of the clip:',
      img(first.dataUrl),
      'Image 3: the last frame of the clip:',
      img(last.dataUrl),
    ];
  } catch (e) {
    return empty(`clip input: ${(e as Error).message}`);
  }
  const set = opts.questions ?? DEFAULT_CLIP_SET;
  const body = JSON.stringify({ model: cfg.model, state, questions: clipQuestions(opts.prompt, set) });
  const doFetch = opts.fetchImpl ?? fetch;
  let lastErr = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 3000));
    const t0 = Date.now();
    try {
      const resp = await doFetch(cfg.endpoint, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(cfg.timeoutMs) });
      const text = await resp.text();
      if (!resp.ok) {
        lastErr = `Jev HTTP ${resp.status}: ${text.slice(0, 300)}`;
        if (resp.status === 429 || resp.status >= 500) continue;
        return empty(lastErr, input);
      }
      try {
        return mapClipAnswers(name, JSON.parse(text), input, cfg, Date.now() - t0, at, opts.prompt, set);
      } catch (e) {
        return empty(`Jev answer not usable: ${(e as Error).message}`, input);
      }
    } catch (e) {
      lastErr = `Jev request failed: ${(e as Error).message}`;
    }
  }
  return empty(lastErr, input);
}

/** `<clip>.jev.json` next to the clip. */
export const sidecarPath = (clip: string): string => join(dirname(clip), basename(clip, extname(clip)) + '.jev.json');

export function writeSidecar(clip: string, j: ClipJudgement): string {
  const p = sidecarPath(clip);
  writeFileSync(p, JSON.stringify(j, null, 2) + '\n');
  return p;
}

/** Prompt of a clip when its folder has a meta.json (Wan) or the Kandinsky jobs.json lists its id. */
export function promptFor(clip: string): string | undefined {
  const meta = join(dirname(clip), 'meta.json');
  if (existsSync(meta)) return (JSON.parse(readFileSync(meta, 'utf8')) as { prompt?: string }).prompt;
  const jobs = join(dirname(dirname(clip)), 'jobs.json');
  if (existsSync(jobs)) {
    const id = /^lite_(.+?)_s\d+$/.exec(basename(clip, extname(clip)))?.[1];
    const list = JSON.parse(readFileSync(jobs, 'utf8')) as { id: string; prompt: string }[];
    return list.find((j) => j.id === id)?.prompt;
  }
  return undefined;
}
