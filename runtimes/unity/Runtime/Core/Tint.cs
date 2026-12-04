using System;
using System.Collections.Generic;
using System.Globalization;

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

        /// <summary>Recolours a gradient by luminance onto a 5-stop sRGB ramp (tint fallback). Alpha and t are unchanged.
        /// Same as tintGradient in spec/src/palettes.ts.</summary>
        public static FxGradient Apply(FxGradient g, IReadOnlyList<string> ramp)
        {
            if (ramp.Count != 5) throw new FxirException("ramp", "expected 5 \"#rrggbb\" stops, got " + ramp.Count);
            var lins = new double[5][];
            for (var i = 0; i < 5; i++) lins[i] = ToLin(ramp[i]);
            var ls = new double[g.Keys.Count];
            double lo = double.PositiveInfinity, hi = double.NegativeInfinity;
            for (var i = 0; i < ls.Length; i++)
            {
                var k = g.Keys[i];
                ls[i] = Lum(ToLin(k.R, k.G, k.B));
                lo = Math.Min(lo, ls[i]);
                hi = Math.Max(hi, ls[i]);
            }
            var o = new FxGradient();
            for (var i = 0; i < ls.Length; i++)
            {
                var u = hi - lo < 1e-6 ? 1 : (ls[i] - lo) / (hi - lo);
                var p = 4 * u;
                var j = Math.Min(3, (int)Math.Floor(p));
                var f = p - j;
                var a = lins[j];
                var b = lins[j + 1];
                var key = g.Keys[i];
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
            foreach (var n in stack.Nodes)
                if (n.Node == "ramp" && n.Input == "luma" && n.ElementGradient) return false;
            return true;
        }

        /// <summary>Tint fallback for a material stack: ramp nodes with an authored gradient are recoloured with <see cref="Apply"/>
        /// (hard bands stay hard); "element" ramps and other nodes are shared unchanged. Null stays null. Same as tintMaterials
        /// in spec/src/palettes.ts.</summary>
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
            return o;
        }
    }
}
