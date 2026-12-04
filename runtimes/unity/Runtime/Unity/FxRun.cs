using Tavlei.Fx.Core;

namespace Tavlei.Fx
{
    /// <summary>One effect the driver steps: its pooled handle, the pool key, and what the caller holds.</summary>
    internal sealed class FxRun
    {
        public FxHandle Handle;
        public FxirEffect Fx;
        public string Id, Element, PoolKey;
        public FxStatus Status;
        /// <summary>Set once the driver let go of the handle (finished, or its objects were destroyed).</summary>
        public bool Released;
    }
}
