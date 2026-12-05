using System.Collections.Generic;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>Colour and size over lifetime, evaluated one step late as three.quarks does (Core
    /// <see cref="Tavlei.Fx.Core.OverLife"/>). While a handle drives, Unity's colour / size modules are off and each step
    /// writes the values into the particles: start colour = gradient, start size = the particle's own start size (kept in
    /// custom data x) times the size curve.</summary>
    internal sealed class LifeValues
    {
        readonly ParticleSystem ps;
        readonly Gradient color;
        readonly AnimationCurve size;
        readonly List<Vector4> custom = new List<Vector4>();

        LifeValues(ParticleSystem ps, Gradient color, AnimationCurve size)
        {
            this.ps = ps;
            this.color = color;
            this.size = size;
        }

        /// <summary>Takes the system's colour / size over lifetime (built by FxBuilder) and turns the modules off.</summary>
        public static LifeValues TakeOver(ParticleSystem ps)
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
            return new LifeValues(ps, gradient, curve);
        }

        /// <summary>After a step of <paramref name="dt"/>: every live particle gets its values at
        /// (age - dt) / life. Returns the buffer, grown when needed.</summary>
        public ParticleSystem.Particle[] Apply(double dt, ParticleSystem.Particle[] buf)
        {
            if (ps.particleCount == 0 || (color == null && size == null)) return buf;
            if (buf == null || buf.Length < ps.main.maxParticles) buf = new ParticleSystem.Particle[ps.main.maxParticles];
            var n = ps.GetParticles(buf);
            if (size != null) ps.GetCustomParticleData(custom, ParticleSystemCustomData.Custom1);
            for (var i = 0; i < n; i++)
            {
                double life = buf[i].startLifetime;
                var f = (float)Tavlei.Fx.Core.OverLife.Fraction(life - buf[i].remainingLifetime, life, dt);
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
            if (size != null) ps.SetCustomParticleData(custom, ParticleSystemCustomData.Custom1);
            ps.SetParticles(buf, n);
            return buf;
        }
    }
}
