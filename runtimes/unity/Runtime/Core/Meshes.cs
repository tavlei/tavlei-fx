using System;
using System.Collections.Generic;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace Tavlei.Fx.Core
{
    /// <summary>Flat arrays, FXIR axes (+Y up, +Z forward; the Unity adapter flips z). Counter-clockwise front faces.</summary>
    public sealed class MeshData
    {
        public List<double> Positions = new List<double>();
        public List<double> Normals = new List<double>();
        public List<double> Uvs = new List<double>();
        public List<int> Indices = new List<int>();
        public int VertexCount => Positions.Count / 3;
    }

    /// <summary>Same as spec/src/semantics/meshes.ts; pinned by spec/test-vectors/meshes.json.</summary>
    public static class Meshes
    {
        private static void Vert(MeshData m, double px, double py, double pz, double nx, double ny, double nz, double u, double v)
        {
            m.Positions.Add(px); m.Positions.Add(py); m.Positions.Add(pz);
            m.Normals.Add(nx); m.Normals.Add(ny); m.Normals.Add(nz);
            m.Uvs.Add(u); m.Uvs.Add(v);
        }

        private static void Tri(MeshData m, int a, int b, int c) { m.Indices.Add(a); m.Indices.Add(b); m.Indices.Add(c); }

        /// <summary>Strip of <paramref name="segments"/> quads between two vertex rows, vertices interleaved a0 b0 a1 b1 ...</summary>
        private static void Strip(MeshData m, int segments, bool flip)
        {
            for (var i = 0; i < segments; i++)
            {
                int a = 2 * i, b = a + 1, c = a + 2, d = a + 3;
                if (flip) { Tri(m, a, c, b); Tri(m, b, c, d); }
                else { Tri(m, a, b, c); Tri(m, b, d, c); }
            }
        }

        public static MeshData Procedural(FxMeshRef def)
        {
            var m = new MeshData();
            var kind = def.Procedural;
            if (kind == "quad")
            {
                Vert(m, -0.5, -0.5, 0, 0, 0, 1, 0, 0);
                Vert(m, 0.5, -0.5, 0, 0, 0, 1, 1, 0);
                Vert(m, 0.5, 0.5, 0, 0, 0, 1, 1, 1);
                Vert(m, -0.5, 0.5, 0, 0, 0, 1, 0, 1);
                Tri(m, 0, 1, 2); Tri(m, 0, 2, 3);
            }
            else if (kind == "ring" || kind == "crescent")
            {
                var s = def.Segments;
                for (var i = 0; i <= s; i++)
                {
                    double th, rIn, rOut;
                    if (kind == "ring")
                    {
                        th = 2 * Math.PI * i / s;
                        rIn = def.Inner;
                        rOut = def.Outer;
                    }
                    else
                    {
                        var arc = def.Arc * Math.PI / 180;
                        th = -arc / 2 + arc * i / s;
                        rOut = def.Radius;
                        rIn = def.Radius - def.Width * Math.Sin(Math.PI * i / s);
                    }
                    var cx = Math.Cos(th);
                    var sz = Math.Sin(th);
                    Vert(m, rIn * cx, 0, rIn * sz, 0, 1, 0, (double)i / s, 0);
                    Vert(m, rOut * cx, 0, rOut * sz, 0, 1, 0, (double)i / s, 1);
                }
                Strip(m, s, true);
            }
            else if (kind == "cone")
            {
                var s = def.Segments;
                var dr = def.RadiusBottom - def.RadiusTop;
                var len = Math.Sqrt(def.Height * def.Height + dr * dr);
                for (var i = 0; i <= s; i++)
                {
                    var th = 2 * Math.PI * i / s;
                    var cx = Math.Cos(th);
                    var sz = Math.Sin(th);
                    double nx = def.Height * cx / len, ny = dr / len, nz = def.Height * sz / len;
                    Vert(m, def.RadiusBottom * cx, 0, def.RadiusBottom * sz, nx, ny, nz, (double)i / s, 0);
                    Vert(m, def.RadiusTop * cx, def.Height, def.RadiusTop * sz, nx, ny, nz, (double)i / s, 1);
                }
                Strip(m, s, false);
            }
            else if (kind == "dome")
            {
                var s = def.Segments;
                var rings = Math.Max(2, s / 2);
                for (var j = 0; j <= rings; j++)
                {
                    var phi = Math.PI / 2 * j / rings;
                    for (var i = 0; i <= s; i++)
                    {
                        var th = 2 * Math.PI * i / s;
                        double nx = Math.Sin(phi) * Math.Cos(th), ny = Math.Cos(phi), nz = Math.Sin(phi) * Math.Sin(th);
                        Vert(m, nx * def.Radius, ny * def.Radius, nz * def.Radius, nx, ny, nz, (double)i / s, Math.Cos(phi));
                    }
                }
                var row = s + 1;
                for (var j = 0; j < rings; j++)
                    for (var i = 0; i < s; i++)
                    {
                        int a = j * row + i, b = a + row, c = a + 1, d = b + 1;
                        Tri(m, a, c, b); Tri(m, b, c, d);
                    }
            }
            else throw new FxirException("mesh", "unknown procedural mesh \"" + kind + "\", expected quad | ring | cone | crescent | dome");
            return m;
        }

        /// <summary>Reads a ".mesh.json" ({ positions, normals, uvs, indices }); checks array lengths and index range.</summary>
        public static MeshData FromJson(string json)
        {
            JObject o;
            try { o = JToken.Parse(json) as JObject; }
            catch (JsonException e) { throw new FxirException("", "invalid mesh JSON: " + e.Message); }
            if (o == null) throw new FxirException("", "expected a JSON object");
            var m = new MeshData();
            foreach (var d in Doubles(o, "positions")) m.Positions.Add(d);
            foreach (var d in Doubles(o, "normals")) m.Normals.Add(d);
            foreach (var d in Doubles(o, "uvs")) m.Uvs.Add(d);
            foreach (var d in Doubles(o, "indices")) m.Indices.Add((int)d);
            var n = m.VertexCount;
            if (m.Positions.Count % 3 != 0) throw new FxirException("positions", "length must be a multiple of 3");
            if (m.Normals.Count != m.Positions.Count) throw new FxirException("normals", "expected " + m.Positions.Count + " numbers, got " + m.Normals.Count);
            if (m.Uvs.Count != n * 2) throw new FxirException("uvs", "expected " + n * 2 + " numbers, got " + m.Uvs.Count);
            if (m.Indices.Count % 3 != 0) throw new FxirException("indices", "length must be a multiple of 3");
            foreach (var i in m.Indices)
                if (i < 0 || i >= n) throw new FxirException("indices", "index " + i + " is out of range for " + n + " vertices");
            return m;
        }

        private static List<double> Doubles(JObject o, string key)
        {
            var a = o[key] as JArray;
            if (a == null) throw new FxirException(key, "missing required field (expected an array of numbers)");
            var list = new List<double>(a.Count);
            for (var i = 0; i < a.Count; i++)
            {
                if (a[i].Type != JTokenType.Integer && a[i].Type != JTokenType.Float)
                    throw new FxirException(key + "[" + i + "]", "expected a number");
                list.Add(a[i].Value<double>());
            }
            return list;
        }
    }
}
