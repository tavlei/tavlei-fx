using System;
using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    /// <summary>
    /// How many particles one emitter spawns in a step, as three.quarks (the web reference) counts them. Quarks spawns at
    /// the start of a step, before the particles advance: <c>ceil(wait)</c> rate particles (so the first rate particle
    /// comes one step after the start, not after 1/rate), then every burst whose time is at or before the emission time
    /// (a burst between two steps waits for the next one), then <c>wait += dt · rate</c> and the emission time advances.
    /// A looping emitter wraps its time at the duration and repeats its bursts; a one-shot ends its rate emission there.
    /// Unity's emission module spawns inside the step instead (bursts and the first rate particle up to a step earlier,
    /// the first rate particle 1/rate late), which shifted counts and ages against the web; the engine emits these counts.
    /// </summary>
    public sealed class Emission
    {
        private readonly double rate;
        private readonly double duration;
        private readonly bool looping;
        private readonly List<FxirBurst> bursts;
        private double time;
        private int burstIndex;
        private double wait;
        private bool ended;

        public Emission(double rate, double duration, bool looping, List<FxirBurst> bursts)
        {
            this.rate = rate;
            this.duration = duration;
            this.looping = looping;
            this.bursts = bursts ?? new List<FxirBurst>();
        }

        public Emission(FxirEmitter em, double duration) : this(em.Rate, duration, em.Loop, em.Bursts) { }

        /// <summary>The emitter's phase was (re)entered: emission time and bursts start over (quarks keeps the rate
        /// remainder and the ended flag).</summary>
        public void Restart()
        {
            time = 0;
            burstIndex = 0;
        }

        /// <summary>Where the i-th of the n rate particles of one step sits on the emitter's path over the step: the fraction of
        /// the way back from its position now to its position at the previous step (0 = now). Same as spawnSpread in TS.</summary>
        public static double SpawnSpread(int i, int n) => n > 1 ? (double)(n - 1 - i) / n : 0;

        /// <summary>Rate particles of the last <see cref="Step"/> (they come first in its count, before the bursts).</summary>
        public int LastRate { get; private set; }

        /// <summary>Particles to spawn at the start of a step of <paramref name="dt"/> seconds while the phase is active.
        /// <paramref name="free"/>: slots under the emitter's cap (maxParticles minus live particles). Rate particles past
        /// it are dropped, but one stays owed and spawns at the first step a slot is free (the web's capParticles), so a
        /// loop whose burst refills the cap at each wrap keeps its rate particle. Bursts past the cap are left to the
        /// engine's cap (Unity's Emit drops them).</summary>
        public int Step(double dt, int free = int.MaxValue)
        {
            if (time > duration)
            {
                if (looping)
                {
                    time -= duration;
                    burstIndex = 0;
                }
                else ended = true;
            }
            var total = (int)Math.Ceiling(wait);
            var rateN = Math.Max(0, total);
            var n = Math.Min(rateN, Math.Max(0, free));
            wait -= total;
            if (n < rateN) wait += 1; // owed: the dropped rate particle is not lost
            LastRate = n;
            while (burstIndex < bursts.Count && bursts[burstIndex].Time <= time)
            {
                n += bursts[burstIndex].Count;
                burstIndex++;
            }
            if (!ended) wait += dt * rate;
            time += dt;
            return n;
        }
    }
}
