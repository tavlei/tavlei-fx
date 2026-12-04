using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>FXIR <c>subEmitters</c> → Sub Emitters module (birth / death). A sub system becomes a child of its first
    /// parent; the clock never plays it (Playback leaves sub emitters idle), the parent's Simulate drives it. Each trigger
    /// emits the sub emitter's bursts.</summary>
    internal static class SubEmitters
    {
        public static void Wire(FxirEffect fx, IReadOnlyDictionary<string, ParticleSystem> systems, Transform root)
        {
            foreach (var em in fx.Emitters)
            {
                if (em.SubEmitters.Count == 0) continue;
                var parent = systems[em.Id];
                var module = parent.subEmitters;
                module.enabled = true;
                foreach (var s in em.SubEmitters)
                {
                    var sub = systems[s.Emitter];
                    if (sub.transform.parent == root) sub.transform.SetParent(parent.transform, false);
                    var type = s.Trigger == "birth" ? ParticleSystemSubEmitterType.Birth : ParticleSystemSubEmitterType.Death;
                    module.AddSubEmitter(sub, type, ParticleSystemSubEmitterProperties.InheritNothing);
                }
            }
        }

        /// <summary>True when the emitter spawns sub emitters (its Simulate must include its children).</summary>
        public static bool HasSubs(FxirEmitter em) => em.SubEmitters.Count > 0;
    }
}
