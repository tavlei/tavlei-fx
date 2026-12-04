import type { Fxir, PhaseName } from '../fxir';

// Lifecycle clock (v1). Pure: every call returns a new state plus the events it produced. Mirrored in
// runtimes/unity/Runtime/Core (Task 8) and pinned by spec/test-vectors/semantics-v1.json.

export type FxEvent =
  | { kind: 'phase'; phase: PhaseName }
  | { kind: 'hit' }
  | { kind: 'hitstop'; seconds: number }
  | { kind: 'shake'; index: number }
  | { kind: 'done' };

/**
 * `t` is the timeline position (it wraps inside the loop phase). `proc` is the compound proc time (null when idle).
 * `pending` holds events produced by `requestStop` / `triggerProc` (they return state only); the next
 * `advanceClock` emits them first.
 */
export type ClockState = { t: number; proc: number | null; stopping: boolean; done: boolean; pending?: FxEvent[] };

const EPS = 1e-12;
/** Float slack for 1/60 s stepping: a boundary within this of the new time counts as reached. */
const SLACK = 1e-9;
const phase = (fx: Fxir, name: PhaseName) => fx.phases.find((p) => p.name === name);

/** Events of entering a phase: the phase itself, `hit` (+ `hitstop`) for impact, then shakes bound to it. */
function enter(fx: Fxir, name: PhaseName): FxEvent[] {
  const ev: FxEvent[] = [{ kind: 'phase', phase: name }];
  if (name === 'impact') {
    ev.push({ kind: 'hit' });
    if (fx.feel?.hitstop) ev.push({ kind: 'hitstop', seconds: fx.feel.hitstop.seconds });
  }
  (fx.feel?.shake ?? []).forEach((s, index) => {
    if (s.phase === name) ev.push({ kind: 'shake', index });
  });
  return ev;
}

const isLooping = (fx: Fxir) => fx.taxonomy.lifecycle !== 'one_shot';

/** Enters the first phase (t = 0); compound: the proc phase starts at 0 as well. */
export function startClock(fx: Fxir): { s: ClockState; events: FxEvent[] } {
  const events: FxEvent[] = [];
  const first = fx.phases.filter((p) => p.name !== 'proc' && p.start <= 0 && 0 < p.end);
  for (const p of first) events.push(...enter(fx, p.name));
  let proc: number | null = null;
  if (fx.taxonomy.lifecycle === 'compound' && phase(fx, 'proc')) {
    proc = 0;
    events.push(...enter(fx, 'proc'));
  }
  return { s: { t: 0, proc, stopping: false, done: false }, events };
}

export function advanceClock(fx: Fxir, s: ClockState, dt: number): { s: ClockState; events: FxEvent[] } {
  const events: FxEvent[] = [...(s.pending ?? [])];
  const n: ClockState = { t: s.t, proc: s.proc, stopping: s.stopping, done: s.done };
  if (n.done) return { s: n, events };

  if (n.proc !== null) {
    n.proc += dt;
    const p = phase(fx, 'proc');
    if (!p || n.proc >= p.end) n.proc = null;
  }

  const looping = isLooping(fx);
  const loop = phase(fx, 'loop');
  const outro = phase(fx, 'outro');
  let remaining = dt;
  while (remaining > EPS && !n.done) {
    const wraps = looping && !n.stopping && !!loop;
    const bound = wraps ? loop!.end : looping ? (outro ? outro.end : n.t) : fx.duration;
    const t1 = n.t + remaining >= bound - SLACK ? bound : n.t + remaining;
    for (const p of fx.phases) {
      if (p.name === 'proc') continue;
      if (wraps && p.start >= loop!.end) continue; // the outro is only entered through requestStop
      if (n.t + SLACK < p.start && p.start <= t1 + SLACK) events.push(...enter(fx, p.name));
    }
    remaining -= t1 - n.t;
    n.t = t1;
    if (n.t >= bound - SLACK) {
      if (wraps) {
        n.t = loop!.start;
        events.push(...enter(fx, 'loop'));
      } else {
        n.done = true;
        events.push({ kind: 'done' });
      }
    }
  }
  return { s: n, events };
}

/** loop/compound: jump to the outro (or finish when there is none). One-shot and repeated stops are no-ops. */
export function requestStop(fx: Fxir, s: ClockState): ClockState {
  if (!isLooping(fx) || s.stopping || s.done) return s;
  const outro = phase(fx, 'outro');
  const pending = [...(s.pending ?? [])];
  if (!outro) return { ...s, stopping: true, done: true, pending: [...pending, { kind: 'done' }] };
  return { ...s, t: outro.start, stopping: true, pending: [...pending, ...enter(fx, 'outro')] };
}

/** compound only: restart the proc phase at 0. */
export function triggerProc(fx: Fxir, s: ClockState): ClockState {
  if (fx.taxonomy.lifecycle !== 'compound' || s.done || !phase(fx, 'proc')) return s;
  return { ...s, proc: 0, pending: [...(s.pending ?? []), ...enter(fx, 'proc')] };
}

export function phaseActive(fx: Fxir, s: ClockState, name: PhaseName): boolean {
  if (s.done) return false;
  const p = phase(fx, name);
  if (!p) return false;
  if (name === 'proc') return s.proc !== null && s.proc < p.end;
  return p.start <= s.t && s.t < p.end;
}

export type StatusState = { remaining: number };

/** Re-apply sets remaining to max(remaining, seconds) and always fires a proc. */
export function applyStatus(
  s: StatusState | null,
  seconds: number,
): { s: StatusState; started: boolean; proc: true } {
  return { s: { remaining: Math.max(s?.remaining ?? 0, seconds) }, started: s === null || s.remaining <= 0, proc: true };
}
