using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    public static class FxPlayer
    {
        /// <summary>Builds and starts the effect between two world points (Unity coordinates). Advance it with
        /// <see cref="FxHandle.Step"/>; the effect's seed drives every emitter (seed + emitter index).</summary>
        public static FxHandle Play(FxirEffect fx, Vector3 from, Vector3 to, string element = null)
        {
            var root = FxBuilder.Build(fx, element ?? fx.DefaultElement);
            return new FxHandle(fx, root, from, to);
        }
    }
}
