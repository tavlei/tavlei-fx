using System;
using System.Collections.Generic;
using System.Globalization;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace Tavlei.Fx.Core
{
    /// <summary>Parses FXIR 1.0 JSON. Trusts files built by the compiler but rejects bad enums and shapes with the JSON path.</summary>
    public static class FxirParser
    {
        private static readonly string[] PhaseNames =
        {
            "telegraph", "anticipation", "release", "travel", "impact", "hold", "linger", "dissipation",
            "intro", "loop", "outro", "proc",
        };
        private static readonly string[] Anchors = { "source", "projectile", "target" };
        private static readonly string[] Spaces = { "local", "world" };
        private static readonly string[] Modes = { "billboard", "stretched", "horizontal", "mesh" };
        private static readonly string[] Textures = { "soft_circle", "ring", "spark", "noise", "disc", "ring_hard", "star", "puff", "streak", "crescent", "flash" };
        private static readonly string[] Blends = { "additive", "alpha", "premultiplied", "opaque" };
        private static readonly string[] Culls = { "none", "back", "front" };
        private static readonly string[] MotionKinds = { "none", "straight", "arc", "homing" };
        private static readonly string[] Lifecycles = { "one_shot", "loop", "compound" };
        private static readonly string[] MeshKinds = { "quad", "ring", "cone", "crescent", "dome" };
        private static readonly string[] NodeNames = { "flipbook", "distortion", "noise", "ramp", "dissolve", "fresnel", "soft", "emissive", "refraction" };
        private static readonly string[] RefractionSources = { "noise", "radial", "normal" };
        private static readonly string[] RampInputs = { "mask", "alpha", "luma" };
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
            if (version != "1.0")
                throw new FxirException("fxir", "version \"" + version + "\" is not read by this library, expected \"1.0\". " +
                    "Migrate: set fxir \"1.0\" (defineEffect does it) and rename phase \"charge\" to \"anticipation\"");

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
                Lifecycle = Enum(tax, "lifecycle", "taxonomy", Lifecycles),
                Intensity = Str(tax, "intensity", "taxonomy"),
                Perf = Str(tax, "perf", "taxonomy"),
            };
            var attach = Arr(tax, "attach", "taxonomy");
            for (var i = 0; i < attach.Count; i++) fx.Taxonomy.Attach.Add(StrTok(attach[i], "taxonomy.attach[" + i + "]"));

            fx.Phases = ParsePhases(Arr(root, "phases", ""), "phases");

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

            if (root["materials"] != null)
            {
                foreach (var m in Obj(root, "materials", "").Properties())
                {
                    var mp = "materials." + m.Name;
                    var nodes = Arr(ObjTok(m.Value, mp), "nodes", mp);
                    var stack = new FxMaterialStack();
                    for (var i = 0; i < nodes.Count; i++) stack.Nodes.Add(ParseNode(ObjTok(nodes[i], mp + ".nodes[" + i + "]"), mp + ".nodes[" + i + "]"));
                    fx.Materials[m.Name] = stack;
                }
            }

            if (root["lights"] != null)
            {
                var lights = Arr(root, "lights", "");
                for (var i = 0; i < lights.Count; i++)
                {
                    var lp = "lights[" + i + "]";
                    var l = ObjTok(lights[i], lp);
                    var color = Str(l, "color", lp);
                    if (color != "element" && !TryHex(color, out _, out _, out _))
                        throw new FxirException(lp + ".color", "expected a colour like \"#rrggbb\" or \"element\", got \"" + color + "\"");
                    fx.Lights.Add(new FxLight
                    {
                        Id = Str(l, "id", lp),
                        Anchor = Enum(l, "anchor", lp, Anchors),
                        Phase = Enum(l, "phase", lp, PhaseNames),
                        Color = color,
                        Intensity = ParseCurve(Req(l, "intensity", lp), lp + ".intensity"),
                        Range = Num(l, "range", lp),
                    });
                }
            }

            if (root["feel"] != null) fx.Feel = ParseFeel(Obj(root, "feel", ""), "feel");
            if (root["rigView"] != null) fx.RigView = Enum(root, "rigView", "", new[] { "side", "elevated" });
            return fx;
        }

        public static List<FxirPhase> ParsePhases(JArray phases, string path)
        {
            var list = new List<FxirPhase>();
            for (var i = 0; i < phases.Count; i++)
            {
                var pp = path + "[" + i + "]";
                var p = ObjTok(phases[i], pp);
                list.Add(new FxirPhase
                {
                    Name = Enum(p, "name", pp, PhaseNames),
                    Start = Num(p, "start", pp),
                    End = Num(p, "end", pp),
                });
            }
            return list;
        }

        public static FxFeel ParseFeel(JObject f, string path)
        {
            var feel = new FxFeel();
            if (f["shake"] != null)
            {
                var shakes = Arr(f, "shake", path);
                for (var i = 0; i < shakes.Count; i++)
                {
                    var sp = path + ".shake[" + i + "]";
                    var s = ObjTok(shakes[i], sp);
                    feel.Shakes.Add(new FxShake
                    {
                        Phase = Enum(s, "phase", sp, PhaseNames),
                        Amplitude = Num(s, "amplitude", sp),
                        Frequency = Num(s, "frequency", sp),
                        Seconds = Num(s, "seconds", sp),
                    });
                }
            }
            if (f["hitstop"] != null) feel.HitstopSeconds = Num(Obj(f, "hitstop", path), "seconds", path + ".hitstop");
            return feel;
        }

        private static FxMaterialNode ParseNode(JObject n, string path)
        {
            var node = Enum(n, "node", path, NodeNames);
            var o = new FxMaterialNode { Node = node };
            switch (node)
            {
                case "flipbook":
                    o.Blend = Bool(n, "blend", path);
                    if (n["recolor"] != null) o.Recolor = Bool(n, "recolor", path);
                    break;
                case "distortion":
                    o.Strength = Num(n, "strength", path);
                    o.Scale = Num(n, "scale", path);
                    Vec2(n, "scroll", path, out o.ScrollX, out o.ScrollY);
                    break;
                case "noise":
                    o.Scale = Num(n, "scale", path);
                    Vec2(n, "scroll", path, out o.ScrollX, out o.ScrollY);
                    o.Octaves = (int)Num(n, "octaves", path);
                    o.Seed = (int)Num(n, "seed", path);
                    break;
                case "ramp":
                    o.Input = Enum(n, "input", path, RampInputs);
                    var g = Req(n, "gradient", path);
                    if (g.Type == JTokenType.String && g.Value<string>() == "element") o.ElementGradient = true;
                    else o.Gradient = ParseGradient(g, Join(path, "gradient"));
                    break;
                case "dissolve":
                    o.From = Num(n, "from", path);
                    o.To = Num(n, "to", path);
                    o.Edge = Num(n, "edge", path);
                    o.EdgeColor = Str(n, "edgeColor", path);
                    if (!TryHex(o.EdgeColor, out _, out _, out _))
                        throw new FxirException(Join(path, "edgeColor"), "expected a colour like \"#rrggbb\", got \"" + o.EdgeColor + "\"");
                    break;
                case "fresnel": o.Power = Num(n, "power", path); o.Bias = Num(n, "bias", path); break;
                case "soft": o.Distance = Num(n, "distance", path); break;
                case "emissive": o.Intensity = Num(n, "intensity", path); break;
                case "refraction":
                    o.Strength = Num(n, "strength", path);
                    o.Scale = Num(n, "scale", path);
                    Vec2(n, "scroll", path, out o.ScrollX, out o.ScrollY);
                    o.Source = Enum(n, "source", path, RefractionSources);
                    break;
            }
            return o;
        }

        private static void Vec2(JObject o, string key, string path, out double x, out double y)
        {
            var p = Join(path, key);
            var a = ArrTok(Req(o, key, path), p);
            if (a.Count != 2) throw new FxirException(p, "expected [x, y]");
            x = NumTok(a[0], p + "[0]");
            y = NumTok(a[1], p + "[1]");
        }

        private static List<FxCurveKey> ParseCurve(JToken tok, string cp)
        {
            var keys = ArrTok(tok, cp);
            var list = new List<FxCurveKey>();
            for (var i = 0; i < keys.Count; i++)
            {
                var k = ArrTok(keys[i], cp + "[" + i + "]");
                if (k.Count != 2) throw new FxirException(cp + "[" + i + "]", "expected [t, value]");
                list.Add(new FxCurveKey { T = NumTok(k[0], cp + "[" + i + "][0]"), Value = NumTok(k[1], cp + "[" + i + "][1]") });
            }
            return list;
        }

        private static FxTextureRef ParseTexture(JToken t, string path)
        {
            if (t.Type == JTokenType.String)
            {
                var name = t.Value<string>();
                if (Array.IndexOf(Textures, name) < 0)
                    throw new FxirException(path, "unknown value \"" + name + "\", expected " + string.Join(" | ", Textures) + " | { file }");
                return new FxTextureRef { Name = name };
            }
            var o = ObjTok(t, path);
            return new FxTextureRef { File = Str(o, "file", path) };
        }

        private static FxMeshRef ParseMesh(JToken t, string path)
        {
            var o = ObjTok(t, path);
            if (o["file"] != null) return new FxMeshRef { File = Str(o, "file", path) };
            var kind = Enum(o, "procedural", path, MeshKinds);
            var m = new FxMeshRef { Procedural = kind };
            if (kind != "quad") m.Segments = (int)Num(o, "segments", path);
            switch (kind)
            {
                case "ring": m.Inner = Num(o, "inner", path); m.Outer = Num(o, "outer", path); break;
                case "cone":
                    m.RadiusBottom = Num(o, "radiusBottom", path); m.RadiusTop = Num(o, "radiusTop", path); m.Height = Num(o, "height", path); break;
                case "crescent": m.Radius = Num(o, "radius", path); m.Width = Num(o, "width", path); m.Arc = Num(o, "arc", path); break;
                case "dome": m.Radius = Num(o, "radius", path); break;
            }
            return m;
        }

        public static FxirMotion ParseMotion(JObject m, string path)
        {
            var kind = Enum(m, "kind", path, MotionKinds);
            return new FxirMotion { Kind = kind, Height = kind == "arc" || (kind == "homing" && m["height"] != null) ? Num(m, "height", path) : 0 };
        }

        private static FxirEmitter ParseEmitter(JObject e, string path)
        {
            var em = new FxirEmitter
            {
                Id = Str(e, "id", path),
                Phase = e["phase"] != null ? Enum(e, "phase", path, PhaseNames) : null,
                Sub = e["sub"] != null && Bool(e, "sub", path),
                Aim = e["aim"] != null && Bool(e, "aim", path),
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

            if (em.Phase == null && !em.Sub) throw new FxirException(Join(path, "phase"), "missing required field");

            if (e["sizeOverLifetime"] != null) em.SizeOverLifetime = ParseCurve(e["sizeOverLifetime"], path + ".sizeOverLifetime");

            if (e["rotation3d"] != null)
            {
                var r3 = path + ".rotation3d";
                var a = ArrTok(e["rotation3d"], r3);
                if (a.Count != 3) throw new FxirException(r3, "expected three ranges [x, y, z]");
                em.Rotation3d = new FxRange[3];
                for (var i = 0; i < 3; i++) em.Rotation3d[i] = RangeTok(a[i], r3 + "[" + i + "]");
            }

            if (e["textureSheet"] != null)
            {
                var tp = path + ".textureSheet";
                var t = Obj(e, "textureSheet", path);
                em.TextureSheet = new FxTextureSheet
                {
                    Cols = (int)Num(t, "cols", tp),
                    Rows = (int)Num(t, "rows", tp),
                    Frames = t["frames"] != null ? (int)NumTok(t["frames"], tp + ".frames") : (int?)null,
                    Mode = Enum(t, "mode", tp, new[] { "lifetime", "fps" }),
                    Fps = t["fps"] != null ? NumTok(t["fps"], tp + ".fps") : (double?)null,
                    Cycles = t["cycles"] != null ? NumTok(t["cycles"], tp + ".cycles") : (double?)null,
                    StartFrame = Range(t, "startFrame", tp, false),
                };
            }

            if (e["noise"] != null)
            {
                var np = path + ".noise";
                var n = Obj(e, "noise", path);
                em.Noise = new FxNoise
                {
                    Strength = Num(n, "strength", np),
                    Frequency = Num(n, "frequency", np),
                    ScrollSpeed = Num(n, "scrollSpeed", np),
                    Octaves = (int)Num(n, "octaves", np),
                };
            }

            if (e["collision"] != null)
            {
                var kp = path + ".collision";
                var c = Obj(e, "collision", path);
                em.Collision = new FxCollision
                {
                    Plane = Enum(c, "plane", kp, new[] { "ground" }),
                    Bounce = Num(c, "bounce", kp),
                    Dampen = Num(c, "dampen", kp),
                    LifetimeLoss = Num(c, "lifetimeLoss", kp),
                };
            }

            if (e["trail"] != null)
            {
                var yp = path + ".trail";
                var y = Obj(e, "trail", path);
                em.Trail = new FxTrail
                {
                    Lifetime = Num(y, "lifetime", yp),
                    Width = ParseCurve(Req(y, "width", yp), yp + ".width"),
                    ColorOverTrail = ParseGradient(Req(y, "colorOverTrail", yp), yp + ".colorOverTrail"),
                    MinVertexDistance = Num(y, "minVertexDistance", yp),
                };
            }

            if (e["subEmitters"] != null)
            {
                var sp2 = path + ".subEmitters";
                var subs = Arr(e, "subEmitters", path);
                for (var i = 0; i < subs.Count; i++)
                {
                    var ip = sp2 + "[" + i + "]";
                    var so = ObjTok(subs[i], ip);
                    em.SubEmitters.Add(new FxSubEmitter
                    {
                        Trigger = Enum(so, "trigger", ip, new[] { "birth", "death" }),
                        Emitter = Str(so, "emitter", ip),
                    });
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
                Texture = ParseTexture(Req(r, "texture", rp), rp + ".texture"),
                Blend = Enum(r, "blend", rp, Blends),
                Intensity = Num(r, "intensity", rp),
                Stretch = r["stretch"] != null ? NumTok(r["stretch"], rp + ".stretch") : 0,
                Mesh = r["mesh"] != null ? ParseMesh(r["mesh"], rp + ".mesh") : null,
                Material = r["material"] != null ? Str(r, "material", rp) : null,
                Cull = r["cull"] != null ? Enum(r, "cull", rp, Culls) : "back",
                Order = r["order"] != null ? LayerOrder.Parse(NumTok(r["order"], rp + ".order"), rp + ".order") : 0,
            };
            if (e["rotation3dOverPhase"] != null)
            {
                var track = path + ".rotation3dOverPhase";
                if (em.Render.Mode != "mesh" || em.Space != "local" || em.Sub || em.Phase == null)
                    throw new FxirException(track, "expected a local mesh emitter with its own phase");
                em.Rotation3dOverPhase = ParsePhaseTrack(e["rotation3dOverPhase"], track);
            }
            if (e["offsetOverPhase"] != null)
            {
                var track = path + ".offsetOverPhase";
                if (em.Sub || em.Phase == null)
                    throw new FxirException(track, "expected an emitter with its own phase");
                em.OffsetOverPhase = ParsePhaseTrack(e["offsetOverPhase"], track);
            }
            if (em.Render.Blend == "opaque" && (em.Render.Mode != "mesh" || em.Trail != null || em.Render.Material != null))
                throw new FxirException(rp + ".blend", "opaque needs a solid mesh without a trail or material stack");
            if (r["cull"] != null && em.Render.Mode != "mesh")
                throw new FxirException(rp + ".cull", "render.cull works only with render.mode \"mesh\"; remove it from sprite emitters");
            return em;
        }

        private static List<FxCurveKey>[] ParsePhaseTrack(JToken token, string path)
        {
            var axes = ArrTok(token, path);
            if (axes.Count != 3) throw new FxirException(path, "expected three curves [x, y, z]");
            var result = new List<FxCurveKey>[3];
            for (var i = 0; i < result.Length; i++)
            {
                var axis = path + "[" + i + "]";
                var curve = ParseCurve(axes[i], axis);
                if (curve.Count == 0) throw new FxirException(axis, "expected one or more keys");
                var previous = 0.0;
                foreach (var key in curve)
                {
                    if (double.IsNaN(key.Value) || double.IsInfinity(key.Value))
                        throw new FxirException(axis, "expected finite track values");
                    if (double.IsNaN(key.T) || key.T < previous || key.T > 1)
                        throw new FxirException(axis, "expected ascending times in [0, 1]");
                    previous = key.T;
                }
                result[i] = curve;
            }
            return result;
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
            return RangeTok(t, p);
        }

        private static FxRange RangeTok(JToken t, string p)
        {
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
