using System;
using System.Collections.Generic;
using System.Linq;

namespace Tavlei.Fx.Core
{
    /// <summary>
    /// Layer draw order (FXIR <c>render.order</c>, an integer -10..10, absent = 0). Layers draw in ascending order, higher
    /// on top. Within one order the web draws batches (<see cref="BatchKey"/>: emitters with the same texture, blend,
    /// mode, material and flipbook tiles merge) in the order of their first emitter, the emitters of a batch together:
    /// an emitter that shares a batch with an earlier one draws under the emitters listed between them. The web draws an
    /// order as its batch renderOrder; Unity as the renderer's sortingOrder = order * <see cref="Stride"/> + rank (place
    /// in that sequence), so an effect without shared batches keeps sortingOrder = index. Pinned by
    /// spec/test-vectors/layer-order.json (semantics/render.ts drawSequence, batchKey).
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

        /// <summary>Emitter ids bottom to top (<paramref name="layers"/>: id, batch key, order; in emitter order).</summary>
        public static IReadOnlyList<string> Sequence(IReadOnlyList<(string id, string batch, int order)> layers)
        {
            var so = SortingOrders(layers.Select(l => (l.batch, l.order)).ToList());
            return layers.Select((l, i) => (l.id, key: so[i])).OrderBy(l => l.key).Select(l => l.id).ToList();
        }

        /// <summary>Renderer sortingOrder per emitter (in emitter order): order * <see cref="Stride"/> + rank, where rank
        /// orders the batches of one order by their first emitter and keeps emitter order inside a batch.</summary>
        public static int[] SortingOrders(IReadOnlyList<(string batch, int order)> layers)
        {
            if (layers.Count > Stride) throw new ArgumentOutOfRangeException(nameof(layers), "an effect has at most " + Stride + " emitters");
            var first = new Dictionary<(int, string), int>();
            var rows = new List<(int i, int order, int batch)>();
            for (var i = 0; i < layers.Count; i++)
            {
                var k = (layers[i].order, layers[i].batch);
                if (!first.TryGetValue(k, out var f)) first[k] = f = i;
                rows.Add((i, layers[i].order, f));
            }
            var result = new int[layers.Count];
            var rank = 0;
            foreach (var r in rows.OrderBy(r => r.order).ThenBy(r => r.batch).ThenBy(r => r.i))
                result[r.i] = SortingOrder(r.order, rank++);
            return result;
        }

        /// <summary>The web batch of an emitter (semantics/render.ts batchKey): render mode (a trail is its own mode),
        /// texture, blend, material name and flipbook tiles. Only depth-writing file meshes with matching
        /// culling share geometry across emitters.</summary>
        public static string BatchKey(FxirEmitter e)
        {
            var r = e.Render;
            var mode = e.Trail != null ? "trail" : (r.Mode ?? "billboard");
            string geometry = "";
            if (mode == "mesh")
                geometry = r.Blend == "opaque" && r.Mesh?.File != null
                    ? "file:" + (r.Cull ?? "back") + ":" + r.Mesh.File
                    : "mesh:" + e.Id;
            return string.Join("|", geometry, mode, (string)r.Texture ?? "", r.Blend ?? "",
                r.Material ?? "", e.TextureSheet != null ? e.TextureSheet.Cols + "x" + e.TextureSheet.Rows : "");
        }

        internal static int Parse(double v, string path)
        {
            if (v != Math.Floor(v) || v < -Max || v > Max)
                throw new FxirException(path, "expected an integer -" + Max + ".." + Max + " (higher draws on top), got " + v);
            return (int)v;
        }
    }
}
