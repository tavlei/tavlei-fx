namespace Tavlei.Fx
{
    /// <summary>An effect that lasts until <see cref="Stop"/> (torch, aura, portal ...), started by <c>Fx.Loop</c>.</summary>
    public sealed class FxLoop
    {
        internal readonly FxRun Run;
        bool stopping;

        internal FxLoop(FxRun run) => Run = run;

        /// <summary>Replays the burst of a compound effect, for example when a shield takes a hit.
        /// Ordinary loops and effects that have started stopping ignore this call.</summary>
        public void Proc()
        {
            if (!stopping && !Run.Released) Run.Handle.Proc();
        }

        /// <summary>Plays the outro, then the effect is gone. A second call does nothing.</summary>
        public void Stop()
        {
            if (stopping || Run.Released) return;
            stopping = true;
            Run.Handle.Stop();
        }

        /// <summary>True after <see cref="Stop"/> and the outro, or when the parent was destroyed.</summary>
        public bool Done => Run.Released || Run.Handle.Done;
    }
}
