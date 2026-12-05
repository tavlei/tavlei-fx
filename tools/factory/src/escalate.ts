// Studio Inbox items for the owner (spec s.10): an effect stuck after 3 rounds, or a batch below the pass threshold.
// The factory does not decide these; it writes the question and, if STUDIO_INBOX_BIN is set, queues it.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import type { CriticPaths, Gate } from './critic';
import { type CriticResult, type Review, type VariantKey, writeRecord } from './records';

export type Escalation = { title: string; body: string; files: string[] };

type EffectArgs = { key: VariantKey; reviews: Review[]; paths: CriticPaths };
type BatchArgs = { batch: string; style: string; gate: Gate; failed: VariantKey[] };

const QUESTION = 'Что делаем: поправить рубрику (docs/style/critic-rubric.md), поправить гайд стиля (docs/style/<style>.md) или принять как есть (accept)? Критик сам этого не решает.';

export function escalation(kind: 'effect', a: EffectArgs): Escalation;
export function escalation(kind: 'batch', a: BatchArgs): Escalation;
export function escalation(kind: 'effect' | 'batch', a: EffectArgs | BatchArgs): Escalation {
  if (kind === 'effect') {
    const { key, reviews, paths } = a as EffectArgs;
    const lines = reviews.map((r) => {
      if ('error' in r.result) return `round ${r.round} (${r.critic}): error: ${r.result.error}`;
      const res: CriticResult = r.result;
      const s = Object.entries(res.scores).map(([n, v]) => `${n} ${v}`).join(', ');
      const fixes = res.fixes.map((f) => `${f.criterion}: ${f.change}`).join('; ');
      return `round ${r.round} (${r.critic}): ${s}; mean ${res.mean.toFixed(1)}; ${res.verdict}${fixes ? `; fixes: ${fixes}` : ''}\n  ${res.notes}`;
    });
    const body = [
      `Эффект ${key.id} (${key.style}) не прошёл критика за ${reviews.filter((r) => !('error' in r.result)).length} раунда(ов).`,
      '',
      ...lines,
      '',
      `Кадры: ${paths.darkSheet} (тёмный фон), ${paths.lightSheet} (светлый фон), ${paths.gif}`,
      '',
      QUESTION,
    ].join('\n');
    return { title: `Критик застрял: ${key.id} / ${key.style}`, body, files: [paths.darkSheet, paths.lightSheet, paths.gif] };
  }
  const { batch, style, gate, failed } = a as BatchArgs;
  const body = [
    `Партия ${batch} (${style}): прошли ${gate.passed} of ${gate.finished} (${Math.round(gate.passRate * 100)}%), меньше порога (порог угаданный, spec s.10). Фабрика остановила стиль.`,
    '',
    `Не прошли: ${failed.map((k) => k.id).join(', ') || '(нет)'}`,
    '',
    QUESTION,
  ].join('\n');
  return { title: `Партия ${batch} остановлена: ${gate.passed} of ${gate.finished}`, body, files: [] };
}

type Exec = (bin: string, args: string[]) => void;
type WriteOpts = { env?: Record<string, string | undefined>; exec?: Exec };

/** Writes out/factory/inbox/<name>.json; returns its repo-relative path. */
export function writeEscalation(root: string, name: string, e: Escalation, opts: WriteOpts = {}): string {
  const rel = `out/factory/inbox/${name}.json`;
  writeRecord(join(root, rel), e);
  const bin = (opts.env ?? process.env).STUDIO_INBOX_BIN;
  if (bin) (opts.exec ?? ((b, a) => void execFileSync(b, a, { windowsHide: true, stdio: 'ignore' })))(bin, ['add', join(root, rel)]);
  return rel;
}
