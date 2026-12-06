using System;

namespace Tavlei.Fx.Core
{
    /// <summary>
    /// Shape sampling as three.quarks (the web reference) draws it, where it differs from Unity's shape module. Sphere and
    /// circle radii need nothing: both engines spawn uniform in the volume / area (the web moves quarks' own
    /// <c>radius * u</c> there, runtimes/web/src/modules/shapes.ts). A point emitter in quarks scales each particle's speed
    /// by <c>cbrt(u)</c> (its PointEmitter picks the velocity in a ball, mean 0.75 of start speed); Unity's point (a tiny
    /// sphere) keeps the full speed, so its sparks flew a third further (parity 9 probe). <see cref="PointSpeed"/> gives
    /// that factor.
    /// </summary>
    public static class ShapeRadius
    {
        /// <summary>quarks' point-emitter speed factor for a uniform <paramref name="u"/> in 0..1: cbrt(u).</summary>
        public static double PointSpeed(double u) => Math.Pow(Math.Min(1, Math.Max(0, u)), 1.0 / 3);

        /// <summary>A uniform 0..1 value from a particle's random seed (murmur3 finaliser), for <see cref="PointSpeed"/>.</summary>
        public static double Uniform(uint seed)
        {
            var h = seed ^ 0x9e3779b9u;
            h ^= h >> 16; h *= 0x85ebca6bu; h ^= h >> 13; h *= 0xc2b2ae35u; h ^= h >> 16;
            return h / 4294967296.0;
        }
    }
}
