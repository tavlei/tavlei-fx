using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>Colour and size over lifetime, evaluated one step late as three.quarks does (Core
    /// <see cref="Tavlei.Fx.Core.OverLife"/>). While a handle drives, Unity's colour / size modules are off and each step
    /// writes the values into the particles: start colour = gradient, start size = the particle's own start size (kept in
    /// custom data x) times the size curve. It also ends particles on the step three.quarks does (Core
    /// <see cref="Lifespan"/>): Unity's float lifetime ended a particle whose life is a whole number of steps a step off.</summary>
    internal sealed class LifeValues
    {
        readonly ParticleSystem ps;
        readonly Gradient color;
        readonly AnimationCurve size;
        readonly List<Vector4> custom = new List<Vector4>();
        // The emitter's fixed lifetime (NaN when random). Death is left to Unity for sub emitters (born inside Unity's
        // step, not at its start) and for emitters with death sub emitters (Unity fires them only on its own deaths).
        readonly double life = double.NaN;
        readonly bool death;

        LifeValues(ParticleSystem ps, Gradient color, AnimationCurve size, FxirEmitter em)
        {
            this.ps = ps;
            this.color = color;
            this.size = size;
            if (em == null) return;
            if (em.Lifetime != null && em.Lifetime.Min == em.Lifetime.Max) life = em.Lifetime.Min;
            death = !em.Sub && !em.SubEmitters.Exists(s => s.Trigger == "death");
        }

        /// <summary>Takes the system's colour / size over lifetime (built by FxBuilder) and turns the modules off.</summary>
        public static LifeValues TakeOver(ParticleSystem ps, FxirEmitter em = null)
        {
            var col = ps.colorOverLifetime;
            var gradient = col.enabled ? col.color.gradient : null;
            col.enabled = false;
            var sol = ps.sizeOverLifetime;
            AnimationCurve curve = null;
            if (sol.enabled)
            {
                curve = sol.size.curve;
                sol.enabled = false;
                // Custom1 holds script data only: an enabled custom data module would rewrite it every step.
                var cd = ps.customData;
                cd.enabled = false;
            }
            return new LifeValues(ps, gradient, curve, em);
        }

        /// <summary>After a step of <paramref name="dt"/>: a particle quarks has ended leaves; every live one gets its
        /// values at (age - dt) / life. Returns the buffer, grown when needed.</summary>
        public ParticleSystem.Particle[] Apply(double dt, ParticleSystem.Particle[] buf)
        {
            if (ps.particleCount == 0 || (color == null && size == null && !death)) return buf;
            if (buf == null || buf.Length < ps.main.maxParticles) buf = new ParticleSystem.Particle[ps.main.maxParticles];
            var n = ps.GetParticles(buf);
            if (size != null) ps.GetCustomParticleData(custom, ParticleSystemCustomData.Custom1);
            var changed = color != null || size != null;
            // Unity ends a particle in its next step once that step takes all its remaining lifetime
            var keep = (float)dt * 1.00001f;
            for (var i = 0; i < n; i++)
            {
                double age = buf[i].startLifetime - buf[i].remainingLifetime;
                if (death)
                {
                    var l = Lifespan.Life(buf[i].startLifetime, life);
                    var lived = Lifespan.StepsLived(age, dt);
                    if (!Lifespan.Alive(lived, l, dt))
                    {
                        buf[i].remainingLifetime = 0f; // SetParticles drops it
                        changed = true;
                        continue;
                    }
                    if (buf[i].remainingLifetime < keep && Lifespan.Alive(lived + 1, l, dt))
                    {
                        buf[i].remainingLifetime = keep; // quarks keeps it a step longer (age moves < 1e-6 s)
                        changed = true;
                    }
                }
                double lifetime = buf[i].startLifetime;
                var f = (float)Tavlei.Fx.Core.OverLife.Fraction(age, lifetime, dt);
                if (color != null) buf[i].startColor = color.Evaluate(f);
                if (size == null) continue;
                var c = custom[i];
                if (c.x == 0f)
                {
                    c.x = buf[i].startSize; // first step of this particle: its start size
                    custom[i] = c;
                }
                buf[i].startSize = c.x * size.Evaluate(f);
            }
            // custom data first: SetParticles kills particles with no lifetime left, and a longer custom list throws
            if (!changed) return buf;
            if (size != null) ps.SetCustomParticleData(custom, ParticleSystemCustomData.Custom1);
            ps.SetParticles(buf, n);
            return buf;
        }
    }
}
