import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { afterEach, describe, expect, it } from 'vitest';
import { clipQuestions, clipVerdict, frameTimes, judgeClip, sidecarPath, writeSidecar } from '../src/clip-judge';
import { loadJevCfg } from '../src/critic-jev';
import { repoRoot } from '../src/repo';
import { CANARY, fakeServer, fixture } from './critic-backends-helpers';

const hasFfmpeg = (() => { try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return true; } catch { return false; } })();
const closers: (() => Promise<void>)[] = [];
afterEach(async () => { while (closers.length) await closers.pop()!(); });

function reply(noul: Record<string, number>, level = 3) {
  const answers: Record<string, unknown> = {};
  for (const id of Object.keys(clipQuestions())) {
    answers[id] = id.startsWith('score_')
      ? { type: 'score', score: level, probabilities: { [String(level)]: 1 }, confidence: 1 }
      : { type: 'noul', noul: noul[id] ?? 0.05 };
  }
  return { answers, usage: { input_tokens: 900, output_tokens: 0, cost: 0.0003 } };
}

describe('clip judge', () => {
  it('frame times are evenly spaced inside the clip', () => {
    const t = frameTimes(12);
    expect(t).toHaveLength(12);
    expect(t[0]).toBeGreaterThan(0);
    expect(t[11]).toBeLessThan(12);
  });

  it('verdict rule: person/text/scene flag or low isolation rejects (negative control: clean -> usable)', () => {
    const scores = { isolation: 4, vfx_usefulness: 4, readability: 4, artefact_free: 4 };
    expect(clipVerdict(scores, {}, 8)).toBe('usable');
    expect(clipVerdict(scores, { has_person_or_character: 0.9 }, 8)).toBe('reject');
    expect(clipVerdict(scores, { has_scene_background: 0.9 }, 8)).toBe('reject');
    expect(clipVerdict({ ...scores, isolation: 2 }, {}, 8)).toBe('reject');
    expect(clipVerdict(scores, {}, 6)).toBe('maybe');
  });

  it('sends 3 images (sheet, first, last), writes <clip>.jev.json beside the clip, no key anywhere', async () => {
    const f = fixture();
    const s = await fakeServer(() => [200, reply({})]);
    closers.push(s.close);
    const cfg = { ...loadJevCfg(repoRoot()), endpoint: `${s.url}/api/alpha/decisions` };
    // No ffmpeg/ffprobe spawns (16 of them were the slow part under load): the media layer is stubbed with a tiny PNG.
    const clip = join(mkdtempSync(join(tmpdir(), 'fx-clip-')), 'c.mp4');
    const png = PNG.sync.write(new PNG({ width: 8, height: 8 }));
    const media = { probe: () => ({ duration: 2, width: 320, height: 240 }), grab: () => png };
    const j = await judgeClip(clip, cfg, { env: f.env, media });
    expect(j.error).toBeUndefined();
    const imgs = s.seen[0]!.body.state.filter((p: any) => p?.type === 'image_url');
    expect(imgs).toHaveLength(3);
    expect(j).toMatchObject({ verdict: 'usable', input: { kind: 'keyframes', frames: 12 } });
    const p = writeSidecar(clip, j);
    expect(p).toBe(sidecarPath(clip));
    expect(p.endsWith('c.jev.json')).toBe(true);
    expect(readFileSync(p, 'utf8')).not.toContain(CANARY);
    expect(existsSync(p)).toBe(true);
  });

  it.skipIf(!hasFfmpeg)('an unreadable clip is an error judgement that is never usable; a missing key file throws naming the env var', async () => {
    const f = fixture();
    const cfg = loadJevCfg(repoRoot());
    const j = await judgeClip(join(f.root, 'nope.mp4'), cfg, { env: f.env });
    expect(j.error).toBeTruthy();
    expect(j.verdict).toBe('reject');
    await expect(judgeClip(join(f.root, 'nope.mp4'), cfg, { env: { OPENROUTER_KEY_FILE: join(f.root, 'missing') } })).rejects.toThrow(/OPENROUTER_KEY_FILE/);
  });
});

describe('clip judge question sets', () => {
  it('clip-v2 (default): one-dimension readability, background and loop flags with true/false criteria; clip-v1 stays selectable', () => {
    const v2 = clipQuestions() as Record<string, any>;
    const v1 = clipQuestions(undefined, 'clip-v1') as Record<string, any>;
    expect(Object.keys(v2).sort()).toEqual(Object.keys(v1).sort());
    expect(v1.score_readability.instructions).toMatch(/one-shot or a loop/);
    expect(v2.score_readability.instructions).not.toMatch(/loop/);
    for (const id of ['has_scene_background', 'has_person_or_character', 'loops_seamlessly']) {
      expect(v2[id].criteria).toHaveProperty('true');
      expect(v1[id].criteria).toBeUndefined();
    }
  });
});
