using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    /// <summary>The camera shakes running at once. Each shake follows <see cref="Shake.Offset"/> from the moment it was
    /// added; overlapping shakes add up. The engine adds the returned offset to the camera's local position (and takes the
    /// previous one away).</summary>
    public sealed class ShakeMixer
    {
        private sealed class Active
        {
            public FxShake Shake;
            public int Seed;
            public double Tau;
        }

        private readonly List<Active> active = new List<Active>();

        public bool Idle => active.Count == 0;

        /// <summary>Starts a shake now (tau 0).</summary>
        public void Add(FxShake shake, int seed) => active.Add(new Active { Shake = shake, Seed = seed });

        /// <summary>The summed offset at the current time of every shake, then moves them on by dt; finished ones leave.
        /// Camera-local, z stays 0. With nothing running: zero.</summary>
        public (double x, double y, double z) Next(double dt)
        {
            double x = 0, y = 0;
            foreach (var a in active)
            {
                var o = Shake.Offset(a.Shake, a.Tau, a.Seed);
                x += o.x;
                y += o.y;
                a.Tau += dt;
            }
            active.RemoveAll(a => a.Tau >= a.Shake.Seconds);
            return (x, y, 0);
        }
    }
}
