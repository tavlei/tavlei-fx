using System;
using System.Collections.Generic;
using System.Globalization;

namespace Tavlei.Fx.Core
{
    /// <summary>Keywords and parameters for the one uber-shader; port of compiler/src/plan.ts (same vectors).</summary>
    public sealed class MaterialPlan
    {
        public string Shader = "Tavlei/FX/Particle", Blend;
        public List<string> Keywords = new List<string>();
        public Dictionary<string, float> Floats = new Dictionary<string, float>();
        public Dictionary<string, float[]> Vectors = new Dictionary<string, float[]>();
        public byte[] Ramp; // 256x1 RGBA8 sRGB when a ramp node is present, else null
    }

    public static class MaterialPlanner
    {
        public const int RampWidth = 256;
        private static readonly string[] NodeOrder = { "flipbook", "distortion", "noise", "ramp", "dissolve", "fresnel", "soft", "emissive", "refraction" };

        private static string Pascal(string s) => char.ToUpperInvariant(s[0]) + s.Substring(1);
        private static string Name(string node, string param) => "_Tfx" + Pascal(node) + Pascal(param);

        private static double[] HexLinear(string hex) => new[]
        {
            RenderSemantics.SrgbToLinear(int.Parse(hex.Substring(1, 2), NumberStyles.HexNumber, CultureInfo.InvariantCulture) / 255.0),
            RenderSemantics.SrgbToLinear(int.Parse(hex.Substring(3, 2), NumberStyles.HexNumber, CultureInfo.InvariantCulture) / 255.0),
            RenderSemantics.SrgbToLinear(int.Parse(hex.Substring(5, 2), NumberStyles.HexNumber, CultureInfo.InvariantCulture) / 255.0),
        };

        private struct Key { public double T, R, G, B, A; }

        private static int Round(double x) => (int)Math.Floor(x + 0.5); // JS Math.round

        private static byte[] Bake(List<Key> keys)
        {
            var o = new byte[RampWidth * 4];
            for (var i = 0; i < RampWidth; i++)
            {
                var t = i / (double)(RampWidth - 1);
                var j = 0;
                while (j < keys.Count - 1 && keys[j + 1].T <= t) j++;
                var a = keys[j];
                var b = keys[Math.Min(j + 1, keys.Count - 1)];
                var f = t <= a.T || b.T <= a.T ? 0 : Math.Min(1, (t - a.T) / (b.T - a.T));
                var rgb = new[] { a.R + (b.R - a.R) * f, a.G + (b.G - a.G) * f, a.B + (b.B - a.B) * f };
                for (var k = 0; k < 3; k++)
                    o[i * 4 + k] = (byte)Round(Math.Min(1, Math.Max(0, RenderSemantics.LinearToSrgb(rgb[k]))) * 255);
                o[i * 4 + 3] = (byte)Round(Math.Min(1, Math.Max(0, a.A + (b.A - a.A) * f)) * 255);
            }
            return o;
        }

        /// <summary>Bakes a gradient (keys sRGB 0..1) into a 256x1 RGBA8 sRGB strip; colours blend in linear light.</summary>
        public static byte[] BakeRamp(FxGradient g)
        {
            var keys = new List<Key>();
            foreach (var k in g.Keys)
                keys.Add(new Key { T = k.T, R = RenderSemantics.SrgbToLinear(k.R), G = RenderSemantics.SrgbToLinear(k.G), B = RenderSemantics.SrgbToLinear(k.B), A = k.A });
            return Bake(keys);
        }

        private static byte[] BakeElement(IReadOnlyList<string> stops)
        {
            var keys = new List<Key>();
            for (var i = 0; i < stops.Count; i++)
            {
                var c = HexLinear(stops[i]);
                keys.Add(new Key { T = stops.Count > 1 ? i / (double)(stops.Count - 1) : 0, R = c[0], G = c[1], B = c[2], A = 1 });
            }
            return Bake(keys);
        }

        private static void F(MaterialPlan p, string node, string name, double v) => p.Floats[Name(node, name)] = (float)v;
        private static void V(MaterialPlan p, string node, string name, params double[] v)
        {
            var a = new float[4];
            for (var i = 0; i < v.Length; i++) a[i] = (float)v[i];
            p.Vectors[Name(node, name)] = a;
        }

        /// <summary>ramp: the effect element's 5-stop ramp (for gradient "element"); blend: the emitter's render.blend.</summary>
        public static MaterialPlan Plan(FxMaterialStack stack, IReadOnlyList<string> ramp, string blend = "additive")
        {
            var p = new MaterialPlan { Blend = blend };
            var nodes = new List<FxMaterialNode>(stack?.Nodes ?? new List<FxMaterialNode>());
            var order = new Dictionary<FxMaterialNode, int>();
            foreach (var n in nodes) order[n] = Array.IndexOf(NodeOrder, n.Node);
            // stable sort by NODE_ORDER
            for (var i = 1; i < nodes.Count; i++)
                for (var j = i; j > 0 && order[nodes[j - 1]] > order[nodes[j]]; j--)
                { var t = nodes[j]; nodes[j] = nodes[j - 1]; nodes[j - 1] = t; }
            foreach (var n in nodes)
            {
                p.Keywords.Add("_TFX_" + n.Node.ToUpperInvariant());
                switch (n.Node)
                {
                    case "flipbook": F(p, n.Node, "blend", n.Blend ? 1 : 0); break;
                    case "distortion":
                        F(p, n.Node, "strength", n.Strength); F(p, n.Node, "scale", n.Scale); V(p, n.Node, "scroll", n.ScrollX, n.ScrollY);
                        break;
                    case "noise":
                        F(p, n.Node, "scale", n.Scale); V(p, n.Node, "scroll", n.ScrollX, n.ScrollY);
                        F(p, n.Node, "octaves", n.Octaves); F(p, n.Node, "seed", n.Seed);
                        break;
                    case "ramp":
                        V(p, n.Node, "input", n.Input == "mask" ? 1 : 0, n.Input == "alpha" ? 1 : 0, n.Input == "luma" ? 1 : 0, 0);
                        if (n.ElementGradient)
                        {
                            if (ramp == null || ramp.Count == 0)
                                throw new FxirException(null, "ramp node uses the \"element\" gradient but no element ramp was given\n" +
                                    "Pass the ramp of the effect element: rampFor(palettes, element, style)");
                            p.Ramp = BakeElement(ramp);
                        }
                        else p.Ramp = BakeRamp(n.Gradient);
                        break;
                    case "dissolve":
                    {
                        F(p, n.Node, "from", n.From); F(p, n.Node, "to", n.To); F(p, n.Node, "edge", n.Edge);
                        var c = HexLinear(n.EdgeColor);
                        V(p, n.Node, "edgeColor", c[0], c[1], c[2], 1);
                        break;
                    }
                    case "fresnel": F(p, n.Node, "power", n.Power); F(p, n.Node, "bias", n.Bias); break;
                    case "soft": F(p, n.Node, "distance", n.Distance); break;
                    case "emissive": F(p, n.Node, "intensity", n.Intensity); break;
                    case "refraction":
                        F(p, n.Node, "strength", n.Strength); F(p, n.Node, "scale", n.Scale); V(p, n.Node, "scroll", n.ScrollX, n.ScrollY);
                        V(p, n.Node, "source", n.Source == "noise" ? 1 : 0, n.Source == "radial" ? 1 : 0, n.Source == "normal" ? 1 : 0, 0);
                        break;
                }
            }
            return p;
        }
    }
}
