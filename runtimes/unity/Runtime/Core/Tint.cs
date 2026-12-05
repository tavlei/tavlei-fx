using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;

namespace Tavlei.Fx.Core
{
    public static class Tint
    {
        private static double[] ToLin(float r, float g, float b) => new[]
        {
            RenderSemantics.SrgbToLinear(Math.Round(r * 255.0) / 255.0),
            RenderSemantics.SrgbToLinear(Math.Round(g * 255.0) / 255.0),
            RenderSemantics.SrgbToLinear(Math.Round(b * 255.0) / 255.0),
        };

        private static double[] ToLin(string hex) => new[]
        {
            RenderSemantics.SrgbToLinear(int.Parse(hex.Substring(1, 2), NumberStyles.HexNumber, CultureInfo.InvariantCulture) / 255.0),
            RenderSemantics.SrgbToLinear(int.Parse(hex.Substring(3, 2), NumberStyles.HexNumber, CultureInfo.InvariantCulture) / 255.0),
            RenderSemantics.SrgbToLinear(int.Parse(hex.Substring(5, 2), NumberStyles.HexNumber, CultureInfo.InvariantCulture) / 255.0),
        };

        private static double Lum(double[] c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

        private static float Byte(double linear) =>
            (float)(Math.Floor(Math.Min(1, Math.Max(0, RenderSemantics.LinearToSrgb(linear))) * 255 + 0.5) / 255.0); // JS Math.round: half up

        /// <summary>Recolours a gradient onto a 5-stop sRGB ramp (tint fallback) keeping each key's value: the key keeps its
        /// linear luminance and takes the colour of that luminance on the ramp extended with black below and white above
        /// (linear-light segments), so bands and value order stay as authored. Alpha and t are unchanged.
        /// Same as tintGradient in spec/src/palettes.ts.</summary>
        public static FxGradient Apply(FxGradient g, IReadOnlyList<string> ramp)
        {
            if (ramp.Count != 5) throw new FxirException("ramp", "expected 5 \"#rrggbb\" stops, got " + ramp.Count);
            var list = new List<double[]> { new double[] { 0, 0, 0 } };
            for (var i = 0; i < 5; i++) list.Add(ToLin(ramp[i]));
            list.Add(new double[] { 1, 1, 1 });
            var stops = list.OrderBy(Lum).ToArray(); // stable, as Array.prototype.sort
            var ls = stops.Select(Lum).ToArray();
            var o = new FxGradient();
            foreach (var k in g.Keys)
            {
                var l = Lum(ToLin(k.R, k.G, k.B));
                var j = 0;
                while (j < stops.Length - 2 && l > ls[j + 1]) j++;
                var a = stops[j];
                var b = stops[j + 1];
                var f = ls[j + 1] - ls[j] < 1e-9 ? 1 : Math.Min(1, Math.Max(0, (l - ls[j]) / (ls[j + 1] - ls[j])));
                var key = k;
                key.R = Byte(a[0] + (b[0] - a[0]) * f);
                key.G = Byte(a[1] + (b[1] - a[1]) * f);
                key.B = Byte(a[2] + (b[2] - a[2]) * f);
                o.Keys.Add(key);
            }
            return o;
        }

        /// <summary>Whether the tint fallback recolours an emitter's gradient. Not when its material has a ramp node with input
        /// "luma" and gradient "element": the colours are value steps that pick ramp stops, so recolouring would pick the
        /// wrong ones. Same as tintsEmitterGradient in spec/src/palettes.ts.</summary>
        public static bool TintsEmitter(IReadOnlyDictionary<string, FxMaterialStack> materials, string material)
        {
            if (material == null || materials == null || !materials.TryGetValue(material, out var stack) || stack == null) return true;
            if (Recolors(stack)) return false; // the inserted ramp carries the colour; the white gradient stays white
            foreach (var n in stack.Nodes)
                if (n.Node == "ramp" && n.Input == "luma" && n.ElementGradient) return false;
            return true;
        }

        private static readonly string[] NodeOrder = { "flipbook", "distortion", "noise", "ramp", "dissolve", "fresnel", "soft", "emissive", "refraction" };

        /// <summary>A flipbook node with recolor: the clip's brightness picks the element's ramp in the tint fallback.</summary>
        public static bool Recolors(FxMaterialStack stack)
        {
            if (stack == null) return false;
            foreach (var n in stack.Nodes) if (n.Node == "flipbook" && n.Recolor) return true;
            return false;
        }

        /// <summary>Tint fallback for a material stack: ramp nodes with an authored gradient are recoloured with <see cref="Apply"/>
        /// (hard bands stay hard); "element" ramps and other nodes are shared unchanged. A stack whose flipbook recolours (and
        /// has no ramp node) gets a ramp node by luma onto the element's ramp, in node order. Null stays null. Same as
        /// tintMaterials in spec/src/palettes.ts.</summary>
        public static FxMaterialStack Stack(FxMaterialStack stack, IReadOnlyList<string> ramp)
        {
            if (stack == null) return null;
            var o = new FxMaterialStack();
            foreach (var n in stack.Nodes)
            {
                if (n.Node != "ramp" || n.ElementGradient || n.Gradient == null) { o.Nodes.Add(n); continue; }
                var c = n.MemberwiseCloneNode();
                c.Gradient = Apply(n.Gradient, ramp);
                o.Nodes.Add(c);
            }
            if (Recolors(stack) && !o.Nodes.Exists(n => n.Node == "ramp"))
            {
                var rank = Array.IndexOf(NodeOrder, "ramp");
                var at = o.Nodes.FindIndex(n => Array.IndexOf(NodeOrder, n.Node) > rank);
                o.Nodes.Insert(at < 0 ? o.Nodes.Count : at, new FxMaterialNode { Node = "ramp", Input = "luma", ElementGradient = true });
            }
            return o;
        }
    }
}
