// Drives the shared lifecycle clock (spec/src/semantics/clock.ts) for one effect instance: holds the clock state,
// queues the start events for the first step, and answers "is this phase active" with the stepping slack.
import {
  advanceClock,
  requestStop,
  startClock,
  triggerProc,
  type ClockState,
  type FxEvent,
  type Fxir,
  type PhaseName,
} from '@tavlei-fx/spec';

/** The clock's slack: a phase boundary within this of the time counts as reached (1/60 s float steps). */
const EPS = 1e-9;

export class ClockDriver {
  private s: ClockState;
  private queued: FxEvent[];
  /** Seconds stepped since play (does not wrap with the loop). */
  elapsed = 0;

  constructor(private fx: Fxir) {
    const { s, events } = startClock(fx);
    this.s = s;
    this.queued = events;
  }

  /** Timeline position (wraps inside the loop phase). */
  get t(): number {
    return this.s.t;
  }
  get done(): boolean {
    return this.s.done;
  }

  /** 0..1 position inside `name` when it is active, else null. `proc` runs on its own time. */
  progress(name: PhaseName): number | null {
    if (this.s.done) return null;
    const p = this.fx.phases.find((x) => x.name === name);
    if (!p) return null;
    const t = name === 'proc' ? this.s.proc : this.s.t;
    if (t === null || t < p.start - EPS || t >= p.end - EPS) return null;
    return Math.min(1, Math.max(0, (t - p.start) / (p.end - p.start)));
  }

  /** Emitter poses hold their final offset and angles when particles outlive the phase. */
  poseTime(name: PhaseName): number {
    const phase = this.fx.phases.find((p) => p.name === name);
    if (!phase || phase.end <= phase.start) return 0;
    const duration = phase.end - phase.start;
    const elapsed = name === 'proc' ? (this.s.proc ?? duration) : this.s.t - phase.start;
    return Math.max(0, Math.min(1, elapsed / duration));
  }

  active(name: PhaseName | undefined): boolean {
    return name !== undefined && this.progress(name) !== null;
  }

  /** Advances by dt; returns the start events (first call), events queued by stop/proc, then this step's events. */
  advance(dt: number): FxEvent[] {
    const r = advanceClock(this.fx, this.s, dt);
    const events = [...this.queued, ...r.events];
    this.queued = [];
    this.s = r.s;
    this.elapsed += dt;
    return events;
  }

  /** Returns true when this call started the stop (loop / compound, first call). */
  stop(): boolean {
    const before = this.s;
    this.s = requestStop(this.fx, this.s);
    return this.s !== before;
  }

  /** Returns true when the proc phase restarted. */
  proc(): boolean {
    const before = this.s;
    this.s = triggerProc(this.fx, this.s);
    return this.s !== before;
  }
}
