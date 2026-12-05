using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>Point emitter speed as three.quarks draws it (Core <see cref="ShapeRadius.PointSpeed"/>). Runs right after
    /// <c>ParticleSystem.Emit</c>, before the step moves the new particles. Sphere and circle radii stay Unity's own
    /// (uniform in volume / area, as the web). Sub emitters spawn inside Unity's step and keep Unity's speed.</summary>
    internal static class SpawnRadius
    {
        public static ParticleSystem.Particle[] Apply(ParticleSystem ps, FxirShape shape, int before, ParticleSystem.Particle[] buf)
        {
            if (shape == null || shape.Type != "point") return buf;
            var n = ps.particleCount;
            var count = n - before;
            if (count <= 0) return buf;
            if (buf == null || buf.Length < ps.main.maxParticles) buf = new ParticleSystem.Particle[ps.main.maxParticles];
            var got = ps.GetParticles(buf, count, before);
            for (var i = 0; i < got; i++)
                buf[i].velocity *= (float)ShapeRadius.PointSpeed(ShapeRadius.Uniform(buf[i].randomSeed));
            ps.SetParticles(buf, got, before);
            return buf;
        }
    }
}
