using System;

namespace Tavlei.Fx.Core
{
    public static class Aim
    {
        /// <summary>FXIR (three.js) frame: the Y rotation that turns local +X toward the horizontal direction from → to
        /// (rotation.y = a maps +X to (cos a, 0, -sin a)). 0 when there is no horizontal distance.</summary>
        public static double YawRadians((double x, double y, double z) from, (double x, double y, double z) to)
        {
            double dx = to.x - from.x, dz = to.z - from.z;
            if (dx * dx + dz * dz < 1e-18) return 0;
            return Math.Atan2(-dz, dx);
        }
    }

    /// <summary>
    /// Snapshot the launch point for a travelling shot. Only homing reads its destination
    /// on each step. A position whose read throws (the target was destroyed) keeps its last known value
    /// and is never read again.
    /// </summary>
    public sealed class Targets
    {
        private readonly Func<(double, double, double)> toRead;
        private readonly (double, double, double) from;
        private (double, double, double) to;
        private bool fromLost, toLost;

        public bool FromLost => fromLost;
        public bool ToLost => toLost;

        public Targets(FxirEffect fx, Func<(double, double, double)> from, Func<(double, double, double)> to)
        {
            toRead = fx.Motion?.Kind == "homing" ? to : null;
            this.from = Try(from, default, ref fromLost);
            this.to = Try(to, default, ref toLost);
        }

        private static (double, double, double) Try(Func<(double, double, double)> read, (double, double, double) last, ref bool lost)
        {
            if (lost || read == null) return last;
            try { return read(); }
            catch (Exception) { lost = true; return last; }
        }

        public ((double x, double y, double z) from, (double x, double y, double z) to) Read()
        {
            if (toRead != null) to = Try(toRead, to, ref toLost);
            return (from, to);
        }
    }

    /// <summary>Texture sheet numbers for engines whose frame values are fractions of the whole grid (Unity; it scales
    /// frame-over-time by 0.9999 itself so 1 does not wrap to frame 0).</summary>
    public static class Sheet
    {

        public static int FrameCount(FxTextureSheet s) => s.Frames ?? s.Cols * s.Rows;
        public static double Cycles(FxTextureSheet s) => s.Cycles ?? 1;

        /// <summary>Frame-over-lifetime end value: the used frames as a fraction of the grid.</summary>
        public static double FrameOverTimeEnd(FxTextureSheet s) => (double)FrameCount(s) / (s.Cols * s.Rows);

        /// <summary>Start frame range as fractions of the grid; (0, 0) when absent.</summary>
        public static (double min, double max) StartFrame(FxTextureSheet s)
        {
            if (s.StartFrame == null) return (0, 0);
            double n = s.Cols * s.Rows;
            return (s.StartFrame.Min / n, s.StartFrame.Max / n);
        }
    }
}
