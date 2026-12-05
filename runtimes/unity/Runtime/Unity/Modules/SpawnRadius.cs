using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>Spawn radius of sphere and circle emitters as three.quarks draws it (Core <see cref="ShapeRadius"/>).
    /// Runs right after <c>ParticleSystem.Emit</c>, before the step moves the new particles: each one moves along its
    /// offset from the shape centre (the system's position in world space, its origin in local space) to the quarks
    /// radius. A point emitter's new particles get quarks' speed factor instead (Core <see cref="ShapeRadius.PointSpeed"/>).
    /// Sub emitters spawn inside Unity's step and keep Unity's radius and speed.</summary>
    internal static class SpawnRadius
    {
        public static ParticleSystem.Particle[] Apply(ParticleSystem ps, FxirShape shape, int before, ParticleSystem.Particle[] buf)
        {
            if (shape == null) return buf;
            var point = shape.Type == "point";
            if (!point && !ShapeRadius.Differs(shape.Type, shape.Radius)) return buf;
            var n = ps.particleCount;
            var count = n - before;
            if (count <= 0) return buf;
            if (buf == null || buf.Length < ps.main.maxParticles) buf = new ParticleSystem.Particle[ps.main.maxParticles];
            var got = ps.GetParticles(buf, count, before);
            var world = ps.main.simulationSpace == ParticleSystemSimulationSpace.World;
            var centre = world ? ps.transform.position : Vector3.zero;
            var scale = world ? ps.transform.lossyScale.x : 1f; // the shape radius scales with the hierarchy
            var radius = shape.Radius * (scale > 0f ? scale : 1f);
            for (var i = 0; i < got; i++)
            {
                if (point)
                {
                    buf[i].velocity *= (float)ShapeRadius.PointSpeed(ShapeRadius.Uniform(buf[i].randomSeed));
                    continue;
                }
                var d = buf[i].position - centre;
                var r = d.magnitude;
                if (r <= 0f) continue;
                buf[i].position = centre + d * (float)(ShapeRadius.Remap(shape.Type, r, radius) / r);
            }
            ps.SetParticles(buf, got, before);
            return buf;
        }
    }
}
