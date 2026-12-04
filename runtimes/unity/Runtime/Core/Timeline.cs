namespace Tavlei.Fx.Core
{
    public static class Timeline
    {
        /// <summary>Phase name with start &lt;= t &lt; end; null if none or t &gt;= duration.</summary>
        public static string PhaseAt(FxirEffect fx, double t)
        {
            if (t >= fx.Duration) return null;
            foreach (var p in fx.Phases)
                if (p.Start <= t && t < p.End) return p.Name;
            return null;
        }

        /// <summary>Start of the impact phase; throws if the effect has none.</summary>
        public static double HitTime(FxirEffect fx)
        {
            foreach (var p in fx.Phases)
                if (p.Name == "impact") return p.Start;
            throw new FxirException("phases", "effect \"" + fx.Id + "\" has no impact phase");
        }
    }
}
