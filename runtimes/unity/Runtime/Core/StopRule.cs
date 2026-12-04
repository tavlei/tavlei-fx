using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    /// <summary>What <c>Stop()</c> does to live particles. Same as spec/src/semantics/stop.ts, pinned by
    /// spec/test-vectors/stop.json. Loop-phase particles still alive at the stop keep their normalised age and reach the
    /// end of their life within <see cref="Fade"/> seconds (the outro's length; 0 without an outro: they die at once).
    /// Particles of other phases are untouched.</summary>
    public static class StopRule
    {
        /// <summary>Seconds a live loop particle may still live after the stop: the outro's length, 0 without an outro.</summary>
        public static double Fade(FxirEffect fx)
        {
            foreach (var p in fx.Phases) if (p.Name == "outro") return p.End - p.Start;
            return 0;
        }

        /// <summary>Ids (FXIR order) of the emitters whose live particles the stop fades: loop-phase emitters and their sub emitters.</summary>
        public static List<string> Emitters(FxirEffect fx)
        {
            var ids = new HashSet<string>();
            foreach (var e in fx.Emitters)
            {
                if (e.Phase != "loop") continue;
                ids.Add(e.Id);
                foreach (var s in e.SubEmitters) ids.Add(s.Emitter);
            }
            var o = new List<string>();
            foreach (var e in fx.Emitters) if (ids.Contains(e.Id)) o.Add(e.Id);
            return o;
        }

        /// <summary>One live particle at the stop (seconds). Unchanged when it dies within <paramref name="fade"/> anyway;
        /// otherwise the same normalised age with life - age = fade. fade &lt;= 0: age = life (dead at its next update).</summary>
        public static (double age, double life) Particle(double age, double life, double fade)
        {
            if (life - age <= fade) return (age, life);
            if (fade <= 0 || life <= 0 || age >= life) return (life, life);
            var p = age / life;
            var next = fade / (1 - p);
            return (p * next, next);
        }
    }
}
