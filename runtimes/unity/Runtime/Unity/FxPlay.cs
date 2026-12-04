using System;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>Passed to <see cref="FxPlay.OnHit"/>: where the effect landed (the target's position at that step) and what played.</summary>
    public readonly struct FxHitEvent
    {
        public readonly Vector3 Position;
        public readonly string Id, Element;

        public FxHitEvent(Vector3 position, string id, string element)
        {
            Position = position;
            Id = id;
            Element = element;
        }
    }

    /// <summary>A one-shot (or any) effect started by <c>Fx.Play</c>. Callbacks run inside the driver's step, so register
    /// them right after the call.</summary>
    public sealed class FxPlay
    {
        internal readonly FxRun Run;

        internal FxPlay(FxRun run) => Run = run;

        /// <summary>Called once, at the effect's <c>impact</c> start (by the clock, no physics), also when the target died mid-flight.</summary>
        public FxPlay OnHit(Action<FxHitEvent> cb)
        {
            var run = Run;
            if (run.Released) return this;
            run.Handle.On("hit", _ => cb(new FxHitEvent(run.Handle.TargetPosition, run.Id, run.Element)));
            return this;
        }

        /// <summary>Called when the named lifecycle phase (<c>anticipation</c>, <c>travel</c>, <c>impact</c> ...) starts.</summary>
        public FxPlay On(string phase, Action cb)
        {
            var known = Run.Fx.Phases.ConvertAll(p => p.Name);
            if (!known.Contains(phase))
                throw new ArgumentException("unknown phase \"" + phase + "\" for " + Run.Id + ", expected " + string.Join(" | ", known));
            if (!Run.Released) Run.Handle.On("phase:" + phase, _ => cb());
            return this;
        }

        /// <summary>Called once when the effect has finished (a loop or compound effect: after <see cref="Stop"/> and its outro).</summary>
        public FxPlay OnDone(Action cb)
        {
            if (!Run.Released) Run.Handle.On("done", _ => cb());
            return this;
        }

        /// <summary>Loop or compound effect: jump to the outro. A one-shot, or a second call: nothing happens.</summary>
        public void Stop()
        {
            if (!Run.Released) Run.Handle.Stop();
        }

        public bool Done => Run.Released || Run.Handle.Done;
    }
}
