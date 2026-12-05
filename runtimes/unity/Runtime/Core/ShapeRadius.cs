using System;

namespace Tavlei.Fx.Core
{
    /// <summary>
    /// How far from the shape centre a particle spawns, as three.quarks (the web reference) draws it. quarks picks the
    /// radius of a sphere and of a circle as <c>radius * u</c> (u uniform 0..1: dense near the centre), Unity uniform in
    /// the volume (sphere: <c>radius * cbrt(u)</c>) and in the area (circle: <c>radius * sqrt(u)</c>), so Unity's
    /// sphere puffs started half again as far out (mean 0.75 vs 0.5 radius): explosion/magic smoke rose and spread more
    /// (parity 9, late centroid shift). The engine maps Unity's radius through Unity's CDF onto the quarks one, which
    /// keeps the direction and the distribution exact. Cones sample the base uniformly in area in both.
    /// A point emitter in quarks also scales each particle's speed by <c>cbrt(u)</c> (its PointEmitter picks the velocity
    /// in a ball, mean 0.75 of start speed); Unity's point (a tiny sphere) keeps the full speed, so its sparks flew a
    /// third further (parity 9 probe). <see cref="PointSpeed"/> gives that factor.
    /// </summary>
    public static class ShapeRadius
    {
        /// <summary>The quarks radius for a particle Unity spawned <paramref name="r"/> from the centre of a
        /// <paramref name="shape"/> of <paramref name="radius"/>; other shapes keep <paramref name="r"/>.</summary>
        public static double Remap(string shape, double r, double radius)
        {
            if (radius <= 0) return r;
            var x = Math.Min(1, Math.Max(0, r / radius));
            switch (shape)
            {
                case "sphere": return radius * x * x * x; // Unity CDF x^3 = u, quarks r = R u
                case "circle": return radius * x * x;     // Unity CDF x^2 = u, quarks r = R u
                default: return r;
            }
        }

        /// <summary>quarks' point-emitter speed factor for a uniform <paramref name="u"/> in 0..1: cbrt(u).</summary>
        public static double PointSpeed(double u) => Math.Pow(Math.Min(1, Math.Max(0, u)), 1.0 / 3);

        /// <summary>A uniform 0..1 value from a particle's random seed (murmur3 finaliser), for <see cref="PointSpeed"/>.</summary>
        public static double Uniform(uint seed)
        {
            var h = seed ^ 0x9e3779b9u;
            h ^= h >> 16; h *= 0x85ebca6bu; h ^= h >> 13; h *= 0xc2b2ae35u; h ^= h >> 16;
            return h / 4294967296.0;
        }

        /// <summary>Shapes whose spawn radius differs between quarks and Unity.</summary>
        public static bool Differs(string shape, double radius) => radius > 0 && (shape == "sphere" || shape == "circle");
    }
}
