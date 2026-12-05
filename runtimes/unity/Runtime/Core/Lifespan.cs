using System;

namespace Tavlei.Fx.Core
{
    /// <summary>
    /// When a particle dies, as three.quarks (the web reference) decides it: each step adds dt to the particle's age (a
    /// double) and removes the particle at the end of the step where age &gt;= life. With life a whole number of steps
    /// the summed rounding decides (life 0.2 at 1/60 lives 12 steps, life 0.8 lives 47). Unity keeps the remaining
    /// lifetime as float and ended such particles a step off (pickup/coin rim at life 0.8: a step late); the engine
    /// ends them here instead. Pinned by spec/test-vectors/death.json (checked against quarks).
    /// </summary>
    public static class Lifespan
    {
        /// <summary>Whether a particle of <paramref name="life"/> seconds is alive after <paramref name="steps"/> steps of
        /// <paramref name="dt"/> (its birth step counts as the first).</summary>
        public static bool Alive(int steps, double life, double dt)
        {
            var near = steps * dt;
            var tol = 1e-9 * Math.Max(1, Math.Abs(life));
            if (near < life - tol) return true;
            if (near > life + tol) return false;
            var age = 0.0;
            for (var i = 0; i < steps; i++) age += dt; // the sum quarks keeps
            return age < life;
        }

        /// <summary>Steps a particle of <paramref name="life"/> seconds stays alive (drawn) at a step of <paramref name="dt"/>.</summary>
        public static int Steps(double life, double dt)
        {
            if (!(dt > 0)) throw new ArgumentOutOfRangeException(nameof(dt), "dt must be > 0");
            var n = Math.Max(0, (int)Math.Floor(life / dt) - 1);
            while (n > 0 && !Alive(n, life, dt)) n--;
            while (Alive(n + 1, life, dt)) n++;
            return n;
        }

        /// <summary>Steps lived by a particle of <paramref name="age"/> seconds (Unity: startLifetime - remainingLifetime),
        /// born at the start of a step.</summary>
        public static int StepsLived(double age, double dt) => dt > 0 ? (int)Math.Round(age / dt) : 0;

        /// <summary>The life to judge a Unity particle by: <paramref name="fxir"/> (the emitter's fixed lifetime) when
        /// <paramref name="startLifetime"/> is its float, else the float as Unity holds it (a random lifetime, or one a
        /// stop shortened).</summary>
        public static double Life(float startLifetime, double fxir) => (float)fxir == startLifetime ? fxir : startLifetime;
    }
}
