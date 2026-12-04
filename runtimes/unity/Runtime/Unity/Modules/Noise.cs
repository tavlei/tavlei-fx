using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>FXIR <c>noise</c> → Noise module (one strength for all axes). Mirrors the web quarks Noise (strength → power);
    /// the two noise fields differ, so matching motion is a parity question, not a mapping one.</summary>
    internal static class Noise
    {
        public static void Apply(ParticleSystem ps, FxirEmitter em)
        {
            var src = em.Noise;
            if (src == null) return;
            var n = ps.noise;
            n.enabled = true;
            n.separateAxes = false;
            n.strength = (float)src.Strength;
            n.frequency = (float)src.Frequency;
            n.scrollSpeed = (float)src.ScrollSpeed;
            n.octaveCount = src.Octaves;
            n.damping = true;
            n.quality = ParticleSystemNoiseQuality.High;
        }
    }
}
