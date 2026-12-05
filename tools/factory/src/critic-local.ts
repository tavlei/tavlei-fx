// Local VLM critic backend (stage 2 T7): an OpenAI-compatible chat endpoint (llama.cpp, vLLM, Ollama) with both sheets
// as images, the rubric and the style guide as text, and a JSON-only answer validated as CriticResult. One retry on
// invalid JSON, then an `error` review: never a pass (Review Focus 3).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { configPath, errorReview, filterVerdict, readJson, type CritiqueInput } from './critic-common';
import { CriticResult, type Review } from './records';
import { fxHash, repoRoot, variantPath } from './repo';

export type LocalCfg = {
  endpoint: string;
  model: string | null;
  licence: string | null;
  licenceSource: string | null;
  timeoutMs?: number;
  filter: { status: string; rejectBelowMean: number };
};

export type LocalOpts = { root?: string; now?: string; fetchImpl?: typeof fetch };

export const loadLocalCfg = (root: string = repoRoot()): LocalCfg => readJson<LocalCfg>(configPath(root, 'critic-local.json'));

const dataUrl = (path: string) => `data:image/png;base64,${readFileSync(path).toString('base64')}`;

/** Pull the first JSON object out of a model answer (tolerates a ```json fence or a sentence around it). */
export function extractJson(text: string): unknown {
  const t = text.trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(t)?.[1];
  const candidate = fenced ?? t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1);
  return JSON.parse(candidate);
}

export function buildPrompt(input: CritiqueInput, rubric: string, guide: string): string {
  return [
    'You are the critic of a game visual effects library. Judge only what the two contact sheets show (12 frames each, numbered 1-12 left to right, top to bottom). Image 1 is on the dark background, image 2 on the light one.',
    `Effect: ${input.key.id}, style: ${input.key.style}, round ${input.round}.`,
    input.checks ? `Automated checks: ${input.checks.results.map((r) => `${r.name} ${r.status}`).join(', ')}.` : '',
    `# Rubric\n${rubric}`,
    `# Style guide\n${guide}`,
    'Answer with exactly the rubric JSON and nothing else.',
  ].filter(Boolean).join('\n\n');
}

export async function localCritique(input: CritiqueInput, cfg: LocalCfg, opts: LocalOpts = {}): Promise<Review> {
  const root = opts.root ?? repoRoot();
  const at = opts.now ?? new Date().toISOString();
  const fx = join(root, variantPath(input.key));
  if (!existsSync(fx)) throw new Error(`${variantPath(input.key)} does not exist. What to do: check the id and style.`);
  const hash = fxHash(fx);
  const model = cfg.model ?? 'none';
  const fail = (m: string) => errorReview(input, 'local', model, m, hash, at);
  if (!cfg.model) return fail('no local critic model is chosen (critic-local.json model is null). What to do: finish research task R1, pick a model, set model, licence and licenceSource in tools/factory/critic-local.json');
  const rubric = readFileSync(join(root, 'docs/style/critic-rubric.md'), 'utf8');
  const guide = readFileSync(join(root, `docs/style/${input.key.style}.md`), 'utf8');
  const body = JSON.stringify({
    model: cfg.model,
    temperature: 0,
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: buildPrompt(input, rubric, guide) },
        { type: 'image_url', image_url: { url: dataUrl(input.darkSheet) } },
        { type: 'image_url', image_url: { url: dataUrl(input.lightSheet) } },
      ],
    }],
  });
  const doFetch = opts.fetchImpl ?? fetch;
  let problem = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    let text: string;
    try {
      const resp = await doFetch(`${cfg.endpoint.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(cfg.timeoutMs ?? 300000),
      });
      if (!resp.ok) return fail(`local critic answered HTTP ${resp.status}. What to do: check the model name and the server log`);
      const j = (await resp.json()) as { choices?: { message?: { content?: string } }[] };
      text = j.choices?.[0]?.message?.content ?? '';
    } catch (e) {
      const msg = (e as Error).message;
      return fail(`local critic not running at ${cfg.endpoint} (${msg}). What to do: start it, or stop the local LLM first if the GPU is full`);
    }
    try {
      const parsed = CriticResult.safeParse(extractJson(text));
      if (!parsed.success) {
        problem = `answer is not a valid rubric result: ${parsed.error.issues[0]!.path.join('.') || '(root)'}: ${parsed.error.issues[0]!.message}`;
        continue;
      }
      const r = parsed.data;
      if (r.effect_id !== input.key.id || r.style !== input.key.style) {
        problem = `answer is for "${r.effect_id}/${r.style}", not "${input.key.id}/${input.key.style}"`;
        continue;
      }
      const verdict = filterVerdict(r.scores, cfg);
      const result: CriticResult = { ...r, round: input.round, verdict, fixes: verdict === 'pass' ? [] : r.fixes.slice(0, 3) };
      return { v: 1, key: input.key, fxHash: hash, round: input.round, critic: 'local', model: cfg.model, at, result };
    } catch (e) {
      problem = `answer is not JSON (${(e as Error).message})`;
    }
  }
  return fail(`local critic gave no usable answer twice: ${problem}. What to do: look at the server output, or try another model`);
}
