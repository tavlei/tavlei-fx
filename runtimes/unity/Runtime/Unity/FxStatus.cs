using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>A status overlay on a unit, started by <c>Fx.Status</c>. Applying the same status again extends it.</summary>
    public sealed class FxStatus
    {
        internal readonly FxRun Run;
        internal readonly Component Target;
        internal readonly string Id;

        internal FxStatus(FxRun run, Component target, string id)
        {
            Run = run;
            Target = target;
            Id = id;
        }

        /// <summary>Ends the status now (its outro still plays). Does nothing when it already ended.</summary>
        public void Remove() => FxDriver.RemoveStatus(this);

        /// <summary>Seconds left; 0 when the status ended.</summary>
        public float Remaining => FxDriver.RemainingOf(this);
    }
}
