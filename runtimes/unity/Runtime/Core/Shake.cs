using System;

namespace Tavlei.Fx.Core
{
    public static class Rng
    {
        /// <summary>mulberry32; the first value for seed 1 is 0.6270739405881613.</summary>
        public static Func<double> Mulberry32(int seed)
        {
            var a = unchecked((uint)seed);
            return () =>
            {
                unchecked
                {
                    a += 0x6d2b79f5u;
                    var t = (a ^ (a >> 15)) * (1u | a);
                    t = (t + (t ^ (t >> 7)) * (61u | t)) ^ t;
                    return (t ^ (t >> 14)) / 4294967296.0;
                }
            };
        }
    }

    public static class Shake
    {
        /// <summary>Camera-local shake offset <paramref name="tau"/> seconds after the shake phase was entered (z stays 0).</summary>
        public static (double x, double y, double z) Offset(FxShake sh, double tau, int seed)
        {
            var u = tau / sh.Seconds;
            if (u >= 1) return (0, 0, 0);
            var env = (1 - u) * (1 - u);
            var rnd = Rng.Mulberry32(seed);
            var r1 = rnd();
            var r2 = rnd();
            var tp = 2 * Math.PI * sh.Frequency * tau;
            return (sh.Amplitude * env * Math.Sin(tp + 2 * Math.PI * r1),
                    sh.Amplitude * env * Math.Sin(tp * 1.37 + 2 * Math.PI * r2),
                    0);
        }
    }
}
