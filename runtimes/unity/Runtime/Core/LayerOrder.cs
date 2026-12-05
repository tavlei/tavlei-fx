using System;
using System.Collections.Generic;
using System.Linq;

namespace Tavlei.Fx.Core
{
    /// <summary>
    /// Layer draw order (FXIR <c>render.order</c>, an integer -10..10, absent = 0). Layers draw in ascending order, higher
    /// on top; equal orders keep emitter order. The web draws an order as its batch renderOrder; Unity as the renderer's
    /// sortingOrder = order * <see cref="Stride"/> + emitter index, so order 0 keeps sortingOrder = index. Pinned by
    /// spec/test-vectors/layer-order.json (semantics/render.ts drawSequence).
    /// </summary>
    public static class LayerOrder
    {
        public const int Max = 10;
        /// <summary>Room for the emitter index inside one order (sortingOrder is a 16-bit value: 10 * 1000 + 999 fits).</summary>
        public const int Stride = 1000;

        public static int SortingOrder(int order, int index)
        {
            if (index < 0 || index >= Stride) throw new ArgumentOutOfRangeException(nameof(index), "an effect has at most " + Stride + " emitters");
            return order * Stride + index;
        }

        /// <summary>Emitter ids bottom to top.</summary>
        public static IReadOnlyList<string> Sequence(IReadOnlyList<(string id, int order)> layers) =>
            layers.Select((l, i) => (l.id, key: SortingOrder(l.order, i))).OrderBy(l => l.key).Select(l => l.id).ToList();

        internal static int Parse(double v, string path)
        {
            if (v != Math.Floor(v) || v < -Max || v > Max)
                throw new FxirException(path, "expected an integer -" + Max + ".." + Max + " (higher draws on top), got " + v);
            return (int)v;
        }
    }
}
