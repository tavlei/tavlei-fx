namespace Tavlei.Fx
{
    /// <summary>An effect that lasts until <see cref="Stop"/> (torch, aura, portal ...), started by <c>Fx.Loop</c>.</summary>
    public sealed class FxLoop
    {
        internal readonly FxRun Run;

        internal FxLoop(FxRun run) => Run = run;

        /// <summary>Plays the outro, then the effect is gone. A second call does nothing.</summary>
        public void Stop()
        {
            if (!Run.Released) Run.Handle.Stop();
        }

        /// <summary>True after <see cref="Stop"/> and the outro, or when the parent was destroyed.</summary>
        public bool Done => Run.Released || Run.Handle.Done;
    }
}
