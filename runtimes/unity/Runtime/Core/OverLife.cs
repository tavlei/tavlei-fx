using System;

namespace Tavlei.Fx.Core
{
    /// <summary>
    /// Where colour and size over lifetime are evaluated, as three.quarks (the web reference) does it. quarks runs its
    /// behaviours with the particle's age before the step adds dt, so a frame shows each particle at its values of one
    /// step earlier: <c>(age - dt) / life</c>, where age is the age after the step (a particle born in the step shows
    /// its start values). Unity's colour / size modules use the current age; the engine applies these values instead.
    /// Pinned by spec/test-vectors/over-life.json (checked against quarks).
    /// </summary>
    public static class OverLife
    {
        /// <summary>Life fraction (0..1) to evaluate over-lifetime values at, for a particle of <paramref name="age"/>
        /// seconds after a step of <paramref name="dt"/> seconds.</summary>
        public static double Fraction(double age, double life, double dt)
        {
            if (life <= 0) return 0;
            return Math.Min(1, Math.Max(0, age - dt) / life);
        }
    }
}
