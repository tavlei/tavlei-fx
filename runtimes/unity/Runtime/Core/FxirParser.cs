using System;
using System.Collections.Generic;
using System.Globalization;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace Tavlei.Fx.Core
{
    /// <summary>Parses FXIR 1.0 JSON (stage 0 subset; full v1 fields come in stage 1 T7). Trusts files built by the compiler but rejects bad enums and shapes with the JSON path.</summary>
    public static class FxirParser
    {
        private static readonly string[] PhaseNames =
        {
            "telegraph", "anticipation", "release", "travel", "impact", "hold", "linger", "dissipation",
            "intro", "loop", "outro", "proc",
        };
        private static readonly string[] Anchors = { "source", "projectile", "target" };
        private static readonly string[] Spaces = { "local", "world" };
        private static readonly string[] Modes = { "billboard", "stretched" };
        private static readonly string[] Textures = { "soft_circle", "ring" };
        private static readonly string[] Blends = { "additive", "alpha" };
        private static readonly string[] MotionKinds = { "none", "straight", "arc" };
        private static readonly string[] ShapeTypes = { "point", "sphere", "cone", "circle" };

        public static FxirEffect Parse(string json)
        {
            JObject root;
            try
            {
                var tok = JToken.Parse(json);
                root = tok as JObject;
                if (root == null) throw new FxirException("", "expected a JSON object");
            }
            catch (JsonException e)
            {
                throw new FxirException("", "invalid JSON: " + e.Message);
            }

            var version = Str(root, "fxir", "");
            if (version != "1.0") throw new FxirException("fxir", "unsupported version \"" + version + "\", expected 1.0");

            var fx = new FxirEffect
            {
                Id = Str(root, "id", ""),
                Style = Str(root, "style", ""),
                Duration = Num(root, "duration", ""),
                Seed = (int)Num(root, "seed", ""),
                DefaultElement = Str(root, "defaultElement", ""),
            };

            var tax = Obj(root, "taxonomy", "");
            fx.Taxonomy = new FxirTaxonomy
            {
                Role = Str(tax, "role", "taxonomy"),
                Lifecycle = Str(tax, "lifecycle", "taxonomy"),
                Intensity = Str(tax, "intensity", "taxonomy"),
                Perf = Str(tax, "perf", "taxonomy"),
            };
            var attach = Arr(tax, "attach", "taxonomy");
            for (var i = 0; i < attach.Count; i++) fx.Taxonomy.Attach.Add(StrTok(attach[i], "taxonomy.attach[" + i + "]"));

            var phases = Arr(root, "phases", "");
            for (var i = 0; i < phases.Count; i++)
            {
                var path = "phases[" + i + "]";
                var p = ObjTok(phases[i], path);
                fx.Phases.Add(new FxirPhase
                {
                    Name = Enum(p, "name", path, PhaseNames),
                    Start = Num(p, "start", path),
                    End = Num(p, "end", path),
                });
            }

            fx.Motion = ParseMotion(Obj(root, "motion", ""), "motion");

            var elements = Obj(root, "elements", "");
            foreach (var prop in elements.Properties())
            {
                var epath = "elements." + prop.Name;
                var def = ObjTok(prop.Value, epath);
                var el = new FxirElement();
                var grads = Obj(def, "gradients", epath);
                foreach (var g in grads.Properties())
                    el.Gradients[g.Name] = ParseGradient(g.Value, epath + ".gradients." + g.Name);
                fx.Elements[prop.Name] = el;
                fx.ElementNames.Add(prop.Name);
            }
            if (!fx.Elements.ContainsKey(fx.DefaultElement))
                throw new FxirException("defaultElement", "unknown element \"" + fx.DefaultElement + "\", expected " +
                    (fx.ElementNames.Count == 0 ? "(no elements defined)" : string.Join(", ", fx.ElementNames)));

            var emitters = Arr(root, "emitters", "");
            if (emitters.Count == 0) throw new FxirException("emitters", "expected at least one emitter");
            for (var i = 0; i < emitters.Count; i++) fx.Emitters.Add(ParseEmitter(ObjTok(emitters[i], "emitters[" + i + "]"), "emitters[" + i + "]"));
            return fx;
        }

        public static FxirMotion ParseMotion(JObject m, string path)
        {
            var kind = Enum(m, "kind", path, MotionKinds);
            return new FxirMotion { Kind = kind, Height = kind == "arc" ? Num(m, "height", path) : 0 };
        }

        private static FxirEmitter ParseEmitter(JObject e, string path)
        {
            var em = new FxirEmitter
            {
                Id = Str(e, "id", path),
                Phase = Enum(e, "phase", path, PhaseNames),
                Anchor = Enum(e, "anchor", path, Anchors),
                Loop = Bool(e, "loop", path),
                MaxParticles = (int)Num(e, "maxParticles", path),
                Lifetime = Range(e, "lifetime", path, true),
                Speed = Range(e, "speed", path, true),
                Size = Range(e, "size", path, true),
                Rotation = Range(e, "rotation", path, false),
                Rate = Num(e, "rate", path),
                Space = Enum(e, "space", path, Spaces),
                ColorOverLifetime = ParseGradient(Req(e, "colorOverLifetime", path), path + ".colorOverLifetime"),
            };

            var bursts = Arr(e, "bursts", path);
            for (var i = 0; i < bursts.Count; i++)
            {
                var bp = path + ".bursts[" + i + "]";
                var b = ObjTok(bursts[i], bp);
                em.Bursts.Add(new FxirBurst { Time = Num(b, "time", bp), Count = (int)Num(b, "count", bp) });
            }

            var sp = path + ".shape";
            var s = Obj(e, "shape", path);
            var type = Enum(s, "type", sp, ShapeTypes);
            em.Shape = new FxirShape { Type = type };
            if (type == "sphere" || type == "circle" || type == "cone") em.Shape.Radius = Num(s, "radius", sp);
            if (type == "cone") em.Shape.Angle = Num(s, "angle", sp);

            if (e["sizeOverLifetime"] != null)
            {
                var cp = path + ".sizeOverLifetime";
                var keys = ArrTok(e["sizeOverLifetime"], cp);
                em.SizeOverLifetime = new List<FxCurveKey>();
                for (var i = 0; i < keys.Count; i++)
                {
                    var k = ArrTok(keys[i], cp + "[" + i + "]");
                    if (k.Count != 2) throw new FxirException(cp + "[" + i + "]", "expected [t, value]");
                    em.SizeOverLifetime.Add(new FxCurveKey { T = NumTok(k[0], cp + "[" + i + "][0]"), Value = NumTok(k[1], cp + "[" + i + "][1]") });
                }
            }

            if (e["velocity"] != null)
            {
                var vp = path + ".velocity";
                var v = ArrTok(e["velocity"], vp);
                if (v.Count != 3) throw new FxirException(vp, "expected [x, y, z]");
                em.Velocity = new[] { NumTok(v[0], vp + "[0]"), NumTok(v[1], vp + "[1]"), NumTok(v[2], vp + "[2]") };
            }
            if (e["gravity"] != null) em.Gravity = NumTok(e["gravity"], path + ".gravity");

            var rp = path + ".render";
            var r = Obj(e, "render", path);
            em.Render = new FxirRender
            {
                Mode = Enum(r, "mode", rp, Modes),
                Texture = Enum(r, "texture", rp, Textures),
                Blend = Enum(r, "blend", rp, Blends),
                Intensity = Num(r, "intensity", rp),
                Stretch = r["stretch"] != null ? NumTok(r["stretch"], rp + ".stretch") : 0,
            };
            return em;
        }

        private static FxGradient ParseGradient(JToken tok, string path)
        {
            var arr = ArrTok(tok, path);
            if (arr.Count == 0) throw new FxirException(path, "expected at least one gradient key");
            var g = new FxGradient();
            for (var i = 0; i < arr.Count; i++)
            {
                var kp = path + "[" + i + "]";
                var k = ObjTok(arr[i], kp);
                var hex = Str(k, "color", kp);
                if (!TryHex(hex, out var r, out var gr, out var b))
                    throw new FxirException(kp + ".color", "expected a colour like \"#rrggbb\", got \"" + hex + "\"");
                g.Keys.Add(new FxGradientKey { T = (float)Num(k, "t", kp), R = r, G = gr, B = b, A = (float)Num(k, "a", kp) });
            }
            return g;
        }

        private static bool TryHex(string s, out float r, out float g, out float b)
        {
            r = g = b = 0;
            if (s.Length != 7 || s[0] != '#') return false;
            if (!int.TryParse(s.Substring(1, 2), NumberStyles.HexNumber, CultureInfo.InvariantCulture, out var ri)) return false;
            if (!int.TryParse(s.Substring(3, 2), NumberStyles.HexNumber, CultureInfo.InvariantCulture, out var gi)) return false;
            if (!int.TryParse(s.Substring(5, 2), NumberStyles.HexNumber, CultureInfo.InvariantCulture, out var bi)) return false;
            r = ri / 255f; g = gi / 255f; b = bi / 255f;
            return true;
        }

        // ---- typed accessors that report the JSON path ----

        private static string Join(string path, string key) => path.Length == 0 ? key : path + "." + key;

        private static JToken Req(JObject o, string key, string path)
        {
            var t = o[key];
            if (t == null || t.Type == JTokenType.Null) throw new FxirException(Join(path, key), "missing required field");
            return t;
        }

        private static string Str(JObject o, string key, string path) => StrTok(Req(o, key, path), Join(path, key));
        private static double Num(JObject o, string key, string path) => NumTok(Req(o, key, path), Join(path, key));
        private static bool Bool(JObject o, string key, string path)
        {
            var t = Req(o, key, path);
            if (t.Type != JTokenType.Boolean) throw new FxirException(Join(path, key), "expected true or false");
            return t.Value<bool>();
        }
        private static JObject Obj(JObject o, string key, string path) => ObjTok(Req(o, key, path), Join(path, key));
        private static JArray Arr(JObject o, string key, string path) => ArrTok(Req(o, key, path), Join(path, key));

        private static string StrTok(JToken t, string path)
        {
            if (t.Type != JTokenType.String) throw new FxirException(path, "expected a string");
            return t.Value<string>();
        }

        private static double NumTok(JToken t, string path)
        {
            if (t.Type != JTokenType.Integer && t.Type != JTokenType.Float) throw new FxirException(path, "expected a number");
            return t.Value<double>();
        }

        private static JObject ObjTok(JToken t, string path)
        {
            var o = t as JObject;
            if (o == null) throw new FxirException(path, "expected an object");
            return o;
        }

        private static JArray ArrTok(JToken t, string path)
        {
            var a = t as JArray;
            if (a == null) throw new FxirException(path, "expected an array");
            return a;
        }

        private static string Enum(JObject o, string key, string path, string[] allowed)
        {
            var p = Join(path, key);
            var v = StrTok(Req(o, key, path), p);
            if (Array.IndexOf(allowed, v) < 0)
                throw new FxirException(p, "unknown value \"" + v + "\", expected " + string.Join(" | ", allowed));
            return v;
        }

        private static FxRange Range(JObject o, string key, string path, bool required)
        {
            var t = o[key];
            var p = Join(path, key);
            if (t == null || t.Type == JTokenType.Null)
            {
                if (required) throw new FxirException(p, "missing required field");
                return null;
            }
            if (t.Type == JTokenType.Integer || t.Type == JTokenType.Float)
            {
                var v = t.Value<double>();
                return new FxRange { Min = v, Max = v };
            }
            var a = t as JArray;
            if (a == null || a.Count != 2) throw new FxirException(p, "expected a number or [min, max]");
            var min = NumTok(a[0], p + "[0]");
            var max = NumTok(a[1], p + "[1]");
            if (min > max) throw new FxirException(p, "range [min, max] needs min <= max");
            return new FxRange { Min = min, Max = max };
        }
    }
}
