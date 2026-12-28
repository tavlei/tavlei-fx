using System;
using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    /// <summary>What an engine does with one emitter in the coming step (see <see cref="Playback.BeginStep"/>).</summary>
    public enum EmitterAction
    {
        /// <summary>Not started yet (or a sub emitter, driven by its parent): do nothing.</summary>
        Idle,
        /// <summary>Its phase was entered (or proc re-triggered): enable emission, restart (clear, reseed) and simulate.</summary>
        Restart,
        /// <summary>Its phase is over: disable emission, keep simulating so live particles finish their lifetime.</summary>
        EmissionOff,
        /// <summary>Started earlier: simulate.</summary>
        Simulate,
    }

    /// <summary>
    /// Engine-neutral driver of one playing effect: the lifecycle <see cref="Clock"/> plus the per-emitter start/stop
    /// decisions and light intensities. Stepping protocol: <see cref="BeginStep"/> (decisions at the step's start time),
    /// the engine simulates dt, then <see cref="Advance"/> moves the clock and returns the step's events.
    /// </summary>
    public sealed class Playback
    {
        /// <summary>Float slack for 1/60 s stepping, as the stage 0 handle: a phase boundary within this counts as reached.</summary>
        private const double Slack = 1e-9;

        private readonly bool[] entered;
        private readonly HashSet<int> started = new HashSet<int>();
        private readonly FxirPhase[] emitterPhases;
        private bool restartProc;

        public FxirEffect Fx { get; }
        public ClockState State { get; private set; }
        /// <summary>Events of <see cref="Clock.Start"/> (phases entered at t = 0); the engine dispatches them before step 1.</summary>
        public IReadOnlyList<FxEvent> StartEvents { get; }
        /// <summary>Timeline position (wraps inside the loop phase; jumps to the outro on stop).</summary>
        public double Time => State.T;
        public bool Done => State.Done;

        public Playback(FxirEffect fx)
        {
            Fx = fx;
            var events = new List<FxEvent>();
            State = Clock.Start(fx, events);
            StartEvents = events;
            entered = new bool[fx.Emitters.Count];
            emitterPhases = new FxirPhase[fx.Emitters.Count];
            for (var i = 0; i < fx.Emitters.Count; i++)
                emitterPhases[i] = fx.Emitters[i].Sub ? null : PhaseOf(fx.Emitters[i].Phase);
        }

        private FxirPhase PhaseOf(string name)
        {
            if (name == null) return null;
            foreach (var p in Fx.Phases) if (p.Name == name) return p;
            return null;
        }

        /// <summary>Phase active at the current clock state. Proc runs on its own clock; the others use the timeline.</summary>
        public bool PhaseActive(FxirPhase p)
        {
            if (p == null || State.Done) return false;
            if (p.Name == "proc") return Clock.PhaseActive(Fx, State, "proc");
            return p.Start <= State.T + Slack && State.T + Slack < p.End;
        }

        /// <summary>One action per emitter (FXIR order) for the step that starts now.</summary>
        public EmitterAction[] BeginStep()
        {
            var actions = new EmitterAction[entered.Length];
            for (var i = 0; i < actions.Length; i++)
            {
                var ph = emitterPhases[i];
                if (ph == null) { actions[i] = EmitterAction.Idle; continue; } // sub emitter
                var active = PhaseActive(ph);
                var retrigger = restartProc && ph.Name == "proc";
                if (active && (!entered[i] || retrigger))
                {
                    entered[i] = true;
                    actions[i] = EmitterAction.Restart;
                }
                else if (!active && entered[i])
                {
                    entered[i] = false;
                    actions[i] = EmitterAction.EmissionOff;
                }
                else actions[i] = Started(i) ? EmitterAction.Simulate : EmitterAction.Idle;
                if (actions[i] != EmitterAction.Idle) started.Add(i);
            }
            restartProc = false;
            return actions;
        }

        private bool Started(int i) => started.Contains(i);

        /// <summary>Emitter i is in its phase (entered and not left yet): it spawns this step.</summary>
        public bool Emitting(int i) => entered[i];

        /// <summary>Moves the clock by dt; returns this step's events (pending stop/proc events first).</summary>
        public List<FxEvent> Advance(double dt)
        {
            var events = new List<FxEvent>();
            State = Clock.Advance(Fx, State, dt, events);
            return events;
        }

        /// <summary>loop/compound: jump to the outro at the next step. One-shot and repeated stops are no-ops. Returns true
        /// when this call started the stop (the engine then applies <see cref="StopRule"/> to live loop particles).</summary>
        public bool Stop()
        {
            var was = State.Stopping || State.Done;
            State = Clock.RequestStop(Fx, State);
            return !was && State.Stopping;
        }

        /// <summary>compound: restart the proc phase (its emitters restart at the next step). Otherwise a no-op.</summary>
        public void Proc()
        {
            if (Fx.Lifecycle != "compound" || State.Done || PhaseOf("proc") == null) return;
            State = Clock.TriggerProc(Fx, State);
            restartProc = true;
        }

        /// <summary>Local mesh angles in FXIR XYZ degrees before applying the aim heading.</summary>
        public (double x, double y, double z) MeshRotation(int emitter) =>
            SampleTrack(emitter, Fx.Emitters[emitter].Rotation3dOverPhase);

        /// <summary>Origin relative to the anchor in FXIR axes, before applying the aim heading.</summary>
        public (double x, double y, double z) EmitterOffset(int emitter) =>
            SampleTrack(emitter, Fx.Emitters[emitter].OffsetOverPhase);

        // Sample at the start of this step. Hold boundary values outside the phase
        // and use the independent proc clock when a compound effect is retriggered.
        (double x, double y, double z) SampleTrack(int emitter, List<FxCurveKey>[] axes)
        {
            var p = emitterPhases[emitter];
            if (axes == null || p == null) return (0, 0, 0);
            var len = p.End - p.Start;
            var elapsed = p.Name == "proc" ? (State.Proc ?? len) : State.T - p.Start;
            var t = len > 0 ? Math.Min(1.0, Math.Max(0.0, elapsed / len)) : 0;
            return (Curves.Evaluate(axes[0], t), Curves.Evaluate(axes[1], t), Curves.Evaluate(axes[2], t));
        }

        /// <summary>The light's intensity now: its curve over its phase (0..1), 0 while the phase is not active.</summary>
        public double LightIntensity(FxLight light)
        {
            var p = PhaseOf(light.Phase);
            if (!PhaseActive(p)) return 0;
            var len = p.End - p.Start;
            var into = p.Name == "proc" ? (State.Proc ?? 0) : State.T - p.Start;
            return Curves.Evaluate(light.Intensity, len > 0 ? into / len : 0);
        }
    }

    public static class Curves
    {
        /// <summary>Piecewise linear through the keys (sorted by t), clamped to the first and last value.</summary>
        public static double Evaluate(IReadOnlyList<FxCurveKey> keys, double x)
        {
            if (keys == null || keys.Count == 0) return 0;
            if (x <= keys[0].T) return keys[0].Value;
            for (var i = 1; i < keys.Count; i++)
            {
                var a = keys[i - 1];
                var b = keys[i];
                if (x <= b.T) return b.T > a.T ? a.Value + (b.Value - a.Value) * (x - a.T) / (b.T - a.T) : b.Value;
            }
            return keys[keys.Count - 1].Value;
        }
    }

    public static class Lights
    {
        /// <summary>Ramp stop used for <c>"color": "element"</c>. Guess (Claude, T12): the second-brightest of the 5 stops.</summary>
        public const int ElementStop = 3;

        /// <summary>"#rrggbb" of the light: its own colour, or the element's ramp stop (realistic ramp for style
        /// realistic when the element has one). Unknown elements give white.</summary>
        public static string Color(FxLight light, string element, string style)
        {
            if (light.Color != "element") return light.Color;
            if (element == null || !Palettes.Ramps.TryGetValue(element, out var r)) return "#ffffff";
            var ramp = style == "realistic" && r.RampRealistic != null ? r.RampRealistic : r.Ramp;
            return ramp[ElementStop];
        }
    }
}
