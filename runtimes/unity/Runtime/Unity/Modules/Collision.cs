using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>FXIR <c>collision</c> (plane "ground") → Collision module in Planes mode against a hidden <c>tfx_ground</c>
    /// transform at world y = 0 (normal +Y). bounce scales the reflected velocity, dampen removes that fraction of speed,
    /// lifetimeLoss removes that fraction of the start lifetime per contact (Unity's rule; the web side mirrors it).</summary>
    internal static class Collision
    {
        public const string GroundName = "tfx_ground";

        public static void Apply(ParticleSystem ps, FxirEmitter em, Transform root)
        {
            var src = em.Collision;
            if (src == null) return;
            var c = ps.collision;
            c.enabled = true;
            c.type = ParticleSystemCollisionType.Planes;
            c.mode = ParticleSystemCollisionMode.Collision3D;
            c.SetPlane(0, Ground(root));
            c.bounce = (float)src.Bounce;
            c.dampen = (float)src.Dampen;
            c.lifetimeLoss = (float)src.LifetimeLoss;
        }

        /// <summary>The effect's ground plane: one hidden child of the root, kept at world y = 0, facing up.</summary>
        static Transform Ground(Transform root)
        {
            var t = root.Find(GroundName);
            if (t != null) return t;
            var go = new GameObject(GroundName) { hideFlags = HideFlags.HideInHierarchy };
            go.transform.SetParent(root, false);
            go.transform.SetPositionAndRotation(Vector3.zero, Quaternion.identity);
            return go.transform;
        }
    }
}
