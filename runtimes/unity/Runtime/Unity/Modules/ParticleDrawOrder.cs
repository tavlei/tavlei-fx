using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>Particle draw order as three.quarks keeps it (Core <see cref="Tavlei.Fx.Core.DrawOrder"/>). Unity keeps a
    /// system's particles oldest first, so the youngest drew on top; quarks swaps a dead particle with its last one, so
    /// younger particles move under older ones. Only blends where the order shows (not additive), and only systems with
    /// more than one particle. Each particle carries its id in custom data 2 (x); after every step the particles (and
    /// both custom data streams) are written back in the quarks order.</summary>
    internal sealed class ParticleDrawOrder
    {
        readonly ParticleSystem ps;
        readonly Tavlei.Fx.Core.DrawOrder order = new Tavlei.Fx.Core.DrawOrder();
        readonly List<Vector4> c1 = new List<Vector4>(), c2 = new List<Vector4>();
        readonly List<Vector4> o1 = new List<Vector4>(), o2 = new List<Vector4>();
        readonly Dictionary<int, int> slot = new Dictionary<int, int>();
        ParticleSystem.Particle[] sorted;

        ParticleDrawOrder(ParticleSystem ps) { this.ps = ps; }

        /// <summary>The order for an emitter, or null where Unity's own order draws the same (additive, one particle, trails).</summary>
        public static ParticleDrawOrder For(ParticleSystem ps, FxirEmitter em)
        {
            if (em.Render.Blend == "additive" || em.MaxParticles <= 1 || em.Trail != null) return null;
            return new ParticleDrawOrder(ps);
        }

        /// <summary>After a step: new particles (id 0) get ids in Unity's order (spawn order), gone ones leave as quarks
        /// removes them, and the system is rewritten in that order. Returns the buffer, grown when needed.</summary>
        public ParticleSystem.Particle[] Apply(ParticleSystem.Particle[] buf)
        {
            var n = ps.particleCount;
            if (n == 0)
            {
                order.Kill(_ => true);
                return buf;
            }
            if (buf == null || buf.Length < ps.main.maxParticles) buf = new ParticleSystem.Particle[ps.main.maxParticles];
            if (sorted == null || sorted.Length < buf.Length) sorted = new ParticleSystem.Particle[buf.Length];
            n = ps.GetParticles(buf);
            ps.GetCustomParticleData(c1, ParticleSystemCustomData.Custom1);
            ps.GetCustomParticleData(c2, ParticleSystemCustomData.Custom2);
            var fresh = 0;
            for (var i = 0; i < n; i++) if (c2[i].x == 0f) fresh++;
            var born = order.Spawn(fresh);
            slot.Clear();
            for (int i = 0, k = 0; i < n; i++)
            {
                var c = c2[i];
                if (c.x == 0f)
                {
                    c.x = born[k++];
                    c2[i] = c;
                }
                slot[(int)c.x] = i;
            }
            order.Kill(id => !slot.ContainsKey(id));
            var ids = order.Ids;
            o1.Clear();
            o2.Clear();
            for (var j = 0; j < ids.Count; j++)
            {
                var i = slot[ids[j]];
                sorted[j] = buf[i];
                o1.Add(c1[i]);
                o2.Add(c2[i]);
            }
            // custom data first: SetParticles kills particles with no lifetime left, and a longer custom list throws
            ps.SetCustomParticleData(o1, ParticleSystemCustomData.Custom1);
            ps.SetCustomParticleData(o2, ParticleSystemCustomData.Custom2);
            ps.SetParticles(sorted, ids.Count);
            return buf;
        }
    }
}
