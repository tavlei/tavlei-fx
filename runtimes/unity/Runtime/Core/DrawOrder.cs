using System;
using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    /// <summary>
    /// The order three.quarks (the web reference) keeps one system's particles in, which is the order its batch draws
    /// them in (alpha blending: later ones on top). A step spawns new particles at the end, then scans from the front:
    /// a dead particle swaps with the last live one and is checked again. Unity keeps its particles oldest first, so
    /// the youngest drew on top. Pinned by spec/test-vectors/draw-order.json (checked against quarks).
    /// </summary>
    public sealed class DrawOrder
    {
        readonly List<int> ids = new List<int>();
        int next = 1;

        /// <summary>Particle ids in draw order.</summary>
        public IReadOnlyList<int> Ids => ids;

        /// <summary>Appends <paramref name="count"/> new particles (the start of a step); returns their ids (1, 2, ... over
        /// the life of the order, in spawn order).</summary>
        public IReadOnlyList<int> Spawn(int count)
        {
            var born = new List<int>(count);
            for (var i = 0; i < count; i++)
            {
                ids.Add(next);
                born.Add(next++);
            }
            return born;
        }

        /// <summary>The end of a step: every particle <paramref name="dead"/> says is gone leaves, as quarks removes it.</summary>
        public void Kill(Func<int, bool> dead)
        {
            var n = ids.Count;
            for (var i = 0; i < n; i++)
            {
                if (!dead(ids[i])) continue;
                ids[i] = ids[n - 1];
                n--;
                i--;
            }
            ids.RemoveRange(n, ids.Count - n);
        }
    }
}
