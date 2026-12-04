using System;
using System.Collections.Generic;
using System.Globalization;

namespace Tavlei.Fx.Core
{
    public enum FxEventKind { Phase, Hit, Hitstop, Shake, Done }

    /// <summary>One clock event. <see cref="ToString"/> gives the vector form: phase:name, hit, hitstop:0.05, shake:0, done.</summary>
    public struct FxEvent
    {
        public FxEventKind Kind;
        public string Phase;    // Phase
        public double Seconds;  // Hitstop
        public int Index;       // Shake: index into Feel.Shakes

        public static FxEvent PhaseEnter(string phase) => new FxEvent { Kind = FxEventKind.Phase, Phase = phase };
        public static FxEvent Hit() => new FxEvent { Kind = FxEventKind.Hit };
        public static FxEvent Hitstop(double seconds) => new FxEvent { Kind = FxEventKind.Hitstop, Seconds = seconds };
        public static FxEvent ShakeAt(int index) => new FxEvent { Kind = FxEventKind.Shake, Index = index };
        public static FxEvent Done() => new FxEvent { Kind = FxEventKind.Done };

        public override string ToString()
        {
            switch (Kind)
            {
                case FxEventKind.Phase: return "phase:" + Phase;
                case FxEventKind.Hit: return "hit";
                case FxEventKind.Hitstop: return "hitstop:" + Seconds.ToString("R", CultureInfo.InvariantCulture);
                case FxEventKind.Shake: return "shake:" + Index.ToString(CultureInfo.InvariantCulture);
                default: return "done";
            }
        }
    }

    /// <summary>
    /// <c>T</c> is the timeline position (it wraps inside the loop phase). <c>Proc</c> is the compound proc time (null when idle).
    /// <c>Pending</c> holds events produced by RequestStop / TriggerProc (they return state only); the next Advance emits them
    /// first. Treat <c>Pending</c> as immutable.
    /// </summary>
    public struct ClockState
    {
        public double T;
        public double? Proc;
        public bool Stopping, Done;
        public FxEvent[] Pending; // null when none
    }

    /// <summary>Lifecycle clock (v1). Same as spec/src/semantics/clock.ts, pinned by spec/test-vectors/semantics-v1.json.</summary>
    public static class Clock
    {
        private const double Eps = 1e-12;
        /// <summary>Float slack for 1/60 s stepping: a boundary within this of the new time counts as reached.</summary>
        private const double Slack = 1e-9;

        private static FxirPhase PhaseOf(FxirEffect fx, string name)
        {
            foreach (var p in fx.Phases) if (p.Name == name) return p;
            return null;
        }

        private static void Enter(FxirEffect fx, string name, List<FxEvent> events)
        {
            events.Add(FxEvent.PhaseEnter(name));
            if (name == "impact")
            {
                events.Add(FxEvent.Hit());
                if (fx.Feel != null && fx.Feel.HitstopSeconds.HasValue) events.Add(FxEvent.Hitstop(fx.Feel.HitstopSeconds.Value));
            }
            if (fx.Feel != null)
                for (var i = 0; i < fx.Feel.Shakes.Count; i++)
                    if (fx.Feel.Shakes[i].Phase == name) events.Add(FxEvent.ShakeAt(i));
        }

        private static bool IsLooping(FxirEffect fx) => fx.Lifecycle != "one_shot";

        /// <summary>Enters the first phase (t = 0); compound: the proc phase starts at 0 as well.</summary>
        public static ClockState Start(FxirEffect fx, List<FxEvent> events)
        {
            foreach (var p in fx.Phases)
                if (p.Name != "proc" && p.Start <= 0 && 0 < p.End) Enter(fx, p.Name, events);
            double? proc = null;
            if (fx.Lifecycle == "compound" && PhaseOf(fx, "proc") != null)
            {
                proc = 0;
                Enter(fx, "proc", events);
            }
            return new ClockState { T = 0, Proc = proc };
        }

        public static ClockState Advance(FxirEffect fx, ClockState s, double dt, List<FxEvent> events)
        {
            if (s.Pending != null) events.AddRange(s.Pending);
            var n = new ClockState { T = s.T, Proc = s.Proc, Stopping = s.Stopping, Done = s.Done };
            if (n.Done) return n;

            if (n.Proc.HasValue)
            {
                var pr = n.Proc.Value + dt;
                var p = PhaseOf(fx, "proc");
                n.Proc = (p == null || pr >= p.End) ? (double?)null : pr;
            }

            var looping = IsLooping(fx);
            var loop = PhaseOf(fx, "loop");
            var outro = PhaseOf(fx, "outro");
            var remaining = dt;
            while (remaining > Eps && !n.Done)
            {
                var wraps = looping && !n.Stopping && loop != null;
                var bound = wraps ? loop.End : looping ? (outro != null ? outro.End : n.T) : fx.Duration;
                var t1 = n.T + remaining >= bound - Slack ? bound : n.T + remaining;
                foreach (var p in fx.Phases)
                {
                    if (p.Name == "proc") continue;
                    if (wraps && p.Start >= loop.End) continue; // the outro is only entered through RequestStop
                    if (n.T + Slack < p.Start && p.Start <= t1 + Slack) Enter(fx, p.Name, events);
                }
                remaining -= t1 - n.T;
                n.T = t1;
                if (n.T >= bound - Slack)
                {
                    if (wraps)
                    {
                        n.T = loop.Start;
                        Enter(fx, "loop", events);
                    }
                    else
                    {
                        n.Done = true;
                        events.Add(FxEvent.Done());
                    }
                }
            }
            return n;
        }

        private static FxEvent[] Append(FxEvent[] pending, List<FxEvent> add)
        {
            var list = new List<FxEvent>();
            if (pending != null) list.AddRange(pending);
            list.AddRange(add);
            return list.ToArray();
        }

        /// <summary>loop/compound: jump to the outro (or finish when there is none). One-shot and repeated stops are no-ops.
        /// Returns state only; the events come out of the next Advance.</summary>
        public static ClockState RequestStop(FxirEffect fx, ClockState s)
        {
            if (!IsLooping(fx) || s.Stopping || s.Done) return s;
            var outro = PhaseOf(fx, "outro");
            var add = new List<FxEvent>();
            if (outro == null)
            {
                add.Add(FxEvent.Done());
                s.Stopping = true;
                s.Done = true;
                s.Pending = Append(s.Pending, add);
                return s;
            }
            Enter(fx, "outro", add);
            s.T = outro.Start;
            s.Stopping = true;
            s.Pending = Append(s.Pending, add);
            return s;
        }

        /// <summary>compound only: restart the proc phase at 0. Returns state only; the events come out of the next Advance.</summary>
        public static ClockState TriggerProc(FxirEffect fx, ClockState s)
        {
            if (fx.Lifecycle != "compound" || s.Done || PhaseOf(fx, "proc") == null) return s;
            var add = new List<FxEvent>();
            Enter(fx, "proc", add);
            s.Proc = 0;
            s.Pending = Append(s.Pending, add);
            return s;
        }

        public static bool PhaseActive(FxirEffect fx, ClockState s, string name)
        {
            if (s.Done) return false;
            var p = PhaseOf(fx, name);
            if (p == null) return false;
            if (name == "proc") return s.Proc.HasValue && s.Proc.Value < p.End;
            return p.Start <= s.T && s.T < p.End;
        }
    }

    public static class Status
    {
        /// <summary>Re-apply sets remaining to max(remaining, seconds) and always fires a proc. <c>started</c> is true when
        /// no status was running.</summary>
        public static (double remaining, bool started) Apply(double? remaining, double seconds) =>
            (Math.Max(remaining ?? 0, seconds), !remaining.HasValue || remaining.Value <= 0);
    }
}
