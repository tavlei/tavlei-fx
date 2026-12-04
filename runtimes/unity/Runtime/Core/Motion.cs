using System;

namespace Tavlei.Fx.Core
{
    public static class Motion
    {
        public static (double x, double y, double z) AnchorPosition(FxirEffect fx, string anchor,
            (double, double, double) from, (double, double, double) to, double t)
        {
            if (anchor == "source") return from;
            if (anchor == "target") return to;
            if (anchor != "projectile")
                throw new FxirException("anchor", "unknown anchor \"" + anchor + "\", expected source | projectile | target");
            if (fx.Motion.Kind == "none") return from;
            FxirPhase travel = null;
            foreach (var p in fx.Phases)
                if (p.Name == "travel") { travel = p; break; }
            var s = 0.0;
            if (travel != null)
                s = Math.Min(1.0, Math.Max(0.0, (t - travel.Start) / (travel.End - travel.Start)));
            var x = from.Item1 + (to.Item1 - from.Item1) * s;
            var y = from.Item2 + (to.Item2 - from.Item2) * s;
            var z = from.Item3 + (to.Item3 - from.Item3) * s;
            if (fx.Motion.Kind == "arc" || fx.Motion.Kind == "homing") y += fx.Motion.Height * 4 * s * (1 - s);
            return (x, y, z);
        }
    }
}
