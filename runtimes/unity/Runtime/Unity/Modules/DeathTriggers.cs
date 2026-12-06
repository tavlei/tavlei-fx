using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>Death sub emitters fired by the handle, for every particle that ends in a step, whatever ended it. Unity's
    /// own Death trigger skips particles it does not end itself: a ground kill (collision lifetimeLoss) and a particle
    /// <see cref="LifeValues"/> ends on the step three.quarks does (SetParticles drops it) fired nothing. While a handle
    /// drives, the parent's death entries are Manual; before each step the live particles are kept, after it every kept
    /// particle that is gone triggers them at its position at the step's start (put on the ground if it was under it), as
    /// the web's EmitSubParticleSystem does. A baked prefab keeps Unity's Death trigger.</summary>
    internal sealed class DeathTriggers
    {
        readonly ParticleSystem ps;
        readonly int[] entries;
        readonly bool ground;
        readonly HashSet<uint> live = new HashSet<uint>();
        ParticleSystem.Particle[] kept;
        int count;

        /// <summary>The last <see cref="After"/> fired at least one death sub emitter.</summary>
        public bool Fired { get; private set; }

        DeathTriggers(ParticleSystem ps, int[] entries, bool ground)
        {
            this.ps = ps;
            this.entries = entries;
            this.ground = ground;
        }

        /// <summary>Null when the emitter has no death sub emitters.</summary>
        public static DeathTriggers For(ParticleSystem ps, FxirEmitter em)
        {
            if (em.Sub || !em.SubEmitters.Exists(s => s.Trigger == "death")) return null;
            var module = ps.subEmitters;
            var entries = new List<int>();
            for (var k = 0; k < module.subEmittersCount; k++)
            {
                if (module.GetSubEmitterType(k) != ParticleSystemSubEmitterType.Death) continue;
                module.SetSubEmitterType(k, ParticleSystemSubEmitterType.Manual);
                entries.Add(k);
            }
            return entries.Count == 0 ? null : new DeathTriggers(ps, entries.ToArray(), em.Collision != null);
        }

        /// <summary>Right before the system advances: keeps its live particles.</summary>
        public void Before()
        {
            if (kept == null || kept.Length < ps.main.maxParticles) kept = new ParticleSystem.Particle[ps.main.maxParticles];
            count = ps.GetParticles(kept);
        }

        /// <summary>After the step (and the handle's own particle edits): fires the death entries for the kept particles
        /// that are gone. <paramref name="buf"/> is scratch; returns it, grown when needed.</summary>
        public ParticleSystem.Particle[] After(ParticleSystem.Particle[] buf)
        {
            Fired = false;
            if (count == 0) return buf;
            if (buf == null || buf.Length < ps.main.maxParticles) buf = new ParticleSystem.Particle[ps.main.maxParticles];
            var n = ps.GetParticles(buf);
            live.Clear();
            for (var i = 0; i < n; i++) live.Add(buf[i].randomSeed);
            var local = ps.main.simulationSpace == ParticleSystemSimulationSpace.Local;
            var t = ps.transform;
            for (var i = 0; i < count; i++)
            {
                if (live.Contains(kept[i].randomSeed)) continue;
                var p = kept[i];
                if (ground)
                {
                    var w = local ? t.TransformPoint(p.position) : p.position;
                    if (w.y < 0f)
                    {
                        w.y = 0f;
                        p.position = local ? t.InverseTransformPoint(w) : w;
                    }
                }
                foreach (var k in entries) ps.TriggerSubEmitter(k, ref p);
                Fired = true;
            }
            count = 0;
            return buf;
        }
    }
}
