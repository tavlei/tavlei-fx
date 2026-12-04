using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>FXIR <c>trail</c> → Trails module, one trail per particle. lifetime is a 0..1 ratio of the particle's
    /// lifetime (as Unity's trail lifetime); width and colour run over the trail; the trail uses the particle material.</summary>
    internal static class Trail
    {
        public static void Apply(ParticleSystem ps, ParticleSystemRenderer r, FxirEmitter em, Material material, string path)
        {
            var src = em.Trail;
            if (src == null) return;
            var t = ps.trails;
            t.enabled = true;
            t.mode = ParticleSystemTrailMode.PerParticle;
            t.ratio = 1f;
            t.lifetime = (float)src.Lifetime;
            t.minVertexDistance = (float)src.MinVertexDistance;
            t.widthOverTrail = new ParticleSystem.MinMaxCurve(1f, FxConvert.LinearCurve(src.Width));
            t.colorOverTrail = new ParticleSystem.MinMaxGradient(FxConvert.ToGradient(src.ColorOverTrail, path + ".trail.colorOverTrail", em.Id));
            t.inheritParticleColor = true;
            t.dieWithParticles = true;
            // A trail on a local emitter records world positions (rides its anchor, ribbon stays behind; web: trail.ts).
            t.worldSpace = em.Space == "local";
            t.textureMode = ParticleSystemTrailTextureMode.Stretch;
            r.trailMaterial = material;
        }
    }
}
