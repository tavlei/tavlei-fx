// Owner decision page (`/decide`), pure part: the effect JSON each option renders, where its videos go, and the
// choices in picks/decisions.yaml.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { readRecord, writeRecord } from '../../factory/src/records';
import { isFile } from './pick-core';
import { BGS, type Bg } from './escalated-core';
import type { DecisionDef, Shot, Transform } from './decide-data';

export const Choice = z.object({ decision: z.string().min(1), choice: z.string().min(1), note: z.string().optional(), at: z.string().min(1) });
export type Choice = z.infer<typeof Choice>;
export const DecisionsFile = z.object({ v: z.literal(1), picker: z.string(), choices: z.array(Choice) });
export type DecisionsFile = z.infer<typeof DecisionsFile>;
/** The option id, or this for «ни один». */
export const NONE = 'none';

export const picksFile = (repo: string): string => join(repo, 'picks', 'decisions.yaml');

/** Applies a transform to effect JSON text. Hex swaps go through a placeholder so a swap target is never swapped again. */
export function applyTransform(text: string, t: Transform | undefined): string {
  if (!t) return text;
  let out = text;
  if (t.hex) {
    const keys = Object.keys(t.hex);
    keys.forEach((k, i) => (out = out.replace(new RegExp(k, 'gi'), `@@hex${i}@@`)));
    keys.forEach((k, i) => (out = out.split(`@@hex${i}@@`).join(t.hex![k]!)));
  }
  if (t.dropEmitters?.length) {
    const fx = JSON.parse(out) as { emitters?: { id: string }[] };
    const before = fx.emitters?.length ?? 0;
    fx.emitters = (fx.emitters ?? []).filter((e) => !t.dropEmitters!.includes(e.id));
    if (before - fx.emitters.length !== t.dropEmitters.length) throw new Error(`dropEmitters: not all of ${t.dropEmitters.join(', ')} found`);
    out = JSON.stringify(fx, null, 2) + '\n';
  }
  return out;
}

export type ResolvedShot = { text: string; hash: string; element?: string; assetRoot: string };

/** The JSON a shot renders and a 12-hex hash of everything that changes its pixels; null when its effect file is missing. */
export function resolveShot(repo: string, shot: Shot): ResolvedShot | null {
  const fx = join(repo, shot.fx);
  if (!existsSync(fx)) return null;
  const text = applyTransform(readFileSync(fx, 'utf8'), shot.transform);
  const hash = createHash('sha256').update(`${text}\0${shot.element ?? ''}\0${shot.assetRoot ?? ''}`).digest('hex').slice(0, 12);
  return { text, hash, element: shot.element, assetRoot: join(repo, shot.assetRoot ?? '') };
}

/** `<decision>/<option>/<row>-<hash12>-<bg>.mp4`: a changed effect or option gets a new file. */
export const decideVideoRel = (decision: string, option: string, row: number, hash: string, bg: Bg): string => `${decision}/${option}/${row}-${hash}-${bg}.mp4`;

export type ShotView = { videos: Record<Bg, string | null>; missing: boolean };
export type OptionView = { id: string; label: string; note?: string; pending?: string; shots: ShotView[] };
export type DecisionView = { id: string; title: string; differs: string; rows: string[]; options: OptionView[]; choice: Choice | null };

export function readChoices(repo: string): Choice[] {
  const f = picksFile(repo);
  return existsSync(f) ? readRecord(f, DecisionsFile).choices : [];
}

/** Decisions with their videos present under `outRoot` and the choice already recorded. */
export function decideList(repo: string, outRoot: string, defs: DecisionDef[]): DecisionView[] {
  const choices = readChoices(repo);
  return defs.map((d) => ({
    id: d.id,
    title: d.title,
    differs: d.differs,
    rows: d.rows,
    choice: choices.find((c) => c.decision === d.id) ?? null,
    options: d.options.map((o) => ({
      id: o.id,
      label: o.label,
      ...(o.note ? { note: o.note } : {}),
      ...(o.pending ? { pending: o.pending } : {}),
      shots: (o.pending ? [] : (o.shots ?? [])).map((s, row) => {
        const r = resolveShot(repo, s);
        const vid = (bg: Bg): string | null => {
          if (!r) return null;
          const rel = decideVideoRel(d.id, o.id, row, r.hash, bg);
          return isFile(join(outRoot, rel)) ? rel : null;
        };
        return { videos: { dark: vid('dark'), light: vid('light') }, missing: !r };
      }),
    })),
  }));
}

export type RenderJob = { label: string; shot: ResolvedShot; rel: string; bg: Bg };

/** Videos not rendered yet (an option whose effect file is missing has nothing to render). */
export function decideTodo(repo: string, outRoot: string, defs: DecisionDef[]): RenderJob[] {
  const jobs: RenderJob[] = [];
  for (const d of defs)
    for (const o of d.options) {
      if (o.pending) continue;
      (o.shots ?? []).forEach((s, row) => {
        const r = resolveShot(repo, s);
        if (!r) return;
        for (const bg of BGS) {
          const rel = decideVideoRel(d.id, o.id, row, r.hash, bg);
          if (!isFile(join(outRoot, rel))) jobs.push({ label: `${d.id}/${o.id} ${d.rows[row] ?? row}`, shot: r, rel, bg });
        }
      });
    }
  return jobs;
}

/** Records (or replaces) the choice for one decision. `choice` must be an option with something to show, or `none` with a note. */
export function recordChoice(repo: string, defs: DecisionDef[], picker: string, decision: string, choice: string, note: string, at: string): Choice {
  const d = defs.find((x) => x.id === decision);
  if (!d) throw new Error('unknown decision');
  const o = d.options.find((x) => x.id === choice);
  if (choice !== NONE && (!o || o.pending)) throw new Error('unknown or pending option');
  if (choice === NONE && !note) throw new Error('note required for none');
  const c = Choice.parse({ decision, choice, ...(note ? { note } : {}), at });
  const f = picksFile(repo);
  const cur: DecisionsFile = existsSync(f) ? readRecord(f, DecisionsFile) : { v: 1, picker, choices: [] };
  writeRecord(f, { v: 1, picker, choices: [...cur.choices.filter((x) => x.decision !== decision), c] });
  return c;
}
