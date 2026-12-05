using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>FXIR <c>collision</c> (plane "ground") → Collision module in Planes mode against a hidden <c>tfx_ground</c>
    /// transform at world y = 0 (normal +Y). bounce scales the reflected velocity, dampen removes that fraction of speed,
    /// lifetimeLoss removes that fraction of the start lifetime per contact (Unity's rule; the web side mirrors it). The
    /// particle collides as a point, as on the web.</summary>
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
            // the web tests the particle's centre against the plane (a point); Unity's default collides its size sphere, so
            // particles stopped and died a radius above the ground (GroundDeathTests)
            c.radiusScale = 0f;
        }

        /// <summary>After a step: a particle below the ground (born there, e.g. a death sub emitter under a dying parent) is put
        /// on it, and if it still moves down it bounces as a contact would, as the web collision behaviour does (Unity's
        /// plane collision only catches particles that cross the plane). Returns the buffer, grown when needed.</summary>
        public static ParticleSystem.Particle[] KeepAboveGround(ParticleSystem ps, FxirEmitter em, ParticleSystem.Particle[] buf)
        {
            var src = em.Collision;
            if (src == null || ps.particleCount == 0) return buf;
            if (buf == null || buf.Length < ps.main.maxParticles) buf = new ParticleSystem.Particle[ps.main.maxParticles];
            var n = ps.GetParticles(buf);
            var local = ps.main.simulationSpace == ParticleSystemSimulationSpace.Local;
            var t = ps.transform;
            var changed = false;
            for (var i = 0; i < n; i++)
            {
                var pos = local ? t.TransformPoint(buf[i].position) : buf[i].position;
                if (pos.y >= 0f) continue;
                var vel = local ? t.TransformDirection(buf[i].velocity) : buf[i].velocity;
                if (vel.y < 0f)
                {
                    var keep = 1f - (float)src.Dampen;
                    vel = new Vector3(vel.x * keep, -vel.y * (float)src.Bounce * keep, vel.z * keep);
                    var age = buf[i].startLifetime - buf[i].remainingLifetime;
                    buf[i].startLifetime *= 1f - (float)src.LifetimeLoss;
                    buf[i].remainingLifetime = buf[i].startLifetime - age;
                }
                pos.y = 0f;
                buf[i].position = local ? t.InverseTransformPoint(pos) : pos;
                buf[i].velocity = local ? t.InverseTransformDirection(vel) : vel;
                changed = true;
            }
            if (changed) ps.SetParticles(buf, n);
            return buf;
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
