using System;

namespace Tavlei.Fx.Core
{
    /// <summary>
    /// The step length a caller meant. Unity hands steps over as float, and 1f/60f widened to double is 0.0166666675,
    /// not 1/60: summed over the steps, rate emission crossed a whole particle a step early (rate 2.5 spawned at steps
    /// 24, 48, 72 against 25, 49, 73 on the web), which at a particle cap dropped the respawn quarks makes
    /// (pickup/coin rim and face, parity batch 5). Pinned by spec/test-vectors/emission.json (the 1/60 case).
    /// </summary>
    public static class StepTime
    {
        /// <summary>1.0 / n when <paramref name="dt"/> is exactly the float of 1 / n for a whole n (a fixed step rate),
        /// else <paramref name="dt"/> as it is.</summary>
        public static double Exact(float dt)
        {
            if (!(dt > 0f) || float.IsInfinity(dt)) return dt;
            var n = Math.Round(1.0 / dt);
            if (n >= 1 && n <= 100000 && (float)(1.0 / n) == dt) return 1.0 / n;
            return dt;
        }
    }
}
