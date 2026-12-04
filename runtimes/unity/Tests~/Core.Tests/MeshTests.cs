using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class MeshTests
    {
        private static readonly JObject Vectors = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "meshes.json")));
        public static IEnumerable<object[]> Cases() => Enumerable.Range(0, ((JArray)Vectors["cases"]).Count).Select(i => new object[] { i });

        private static FxMeshRef Def(JToken j)
        {
            var o = (JObject)j;
            double D(string k) => o[k] != null ? o[k].Value<double>() : 0;
            return new FxMeshRef
            {
                Procedural = o["procedural"].Value<string>(),
                Inner = D("inner"), Outer = D("outer"), RadiusBottom = D("radiusBottom"), RadiusTop = D("radiusTop"),
                Height = D("height"), Radius = D("radius"), Width = D("width"), Arc = D("arc"),
                Segments = (int)D("segments"),
            };
        }

        [Theory]
        [MemberData(nameof(Cases))]
        public void ProceduralVector(int index)
        {
            var c = Vectors["cases"][index];
            var tol = Vectors["tolerance"].Value<double>();
            var m = Meshes.Procedural(Def(c["mesh"]));
            var n = m.VertexCount;
            Assert.Equal(c["vertices"].Value<int>(), n);
            Assert.Equal(c["indices"].Value<int>(), m.Indices.Count);
            Assert.Equal(m.Positions.Count, m.Normals.Count);
            Assert.Equal(n * 2, m.Uvs.Count);
            for (var k = 0; k < 3; k++)
            {
                var col = Enumerable.Range(0, n).Select(i => m.Positions[3 * i + k]).ToList();
                Assert.InRange(Math.Abs(col.Min() - c["min"][k].Value<double>()), 0, tol);
                Assert.InRange(Math.Abs(col.Max() - c["max"][k].Value<double>()), 0, tol);
            }
            foreach (var uv in c["uvs"])
            {
                var vi = uv[0].Value<int>();
                Assert.InRange(Math.Abs(m.Uvs[2 * vi] - uv[1][0].Value<double>()), 0, tol);
                Assert.InRange(Math.Abs(m.Uvs[2 * vi + 1] - uv[1][1].Value<double>()), 0, tol);
            }
            foreach (var i in m.Indices) Assert.True(i < n);

            // every triangle's winding agrees with its stored normals
            var checkedTris = 0;
            for (var t = 0; t < m.Indices.Count; t += 3)
            {
                int a = m.Indices[t], b = m.Indices[t + 1], d = m.Indices[t + 2];
                double P(int i, int k) => m.Positions[3 * i + k];
                var e1 = new[] { P(b, 0) - P(a, 0), P(b, 1) - P(a, 1), P(b, 2) - P(a, 2) };
                var e2 = new[] { P(d, 0) - P(a, 0), P(d, 1) - P(a, 1), P(d, 2) - P(a, 2) };
                var f = new[] { e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0] };
                if (Math.Sqrt(f[0] * f[0] + f[1] * f[1] + f[2] * f[2]) < 1e-9) continue; // degenerate (crescent tips, dome pole)
                double dot = 0;
                foreach (var i in new[] { a, b, d }) dot += f[0] * m.Normals[3 * i] + f[1] * m.Normals[3 * i + 1] + f[2] * m.Normals[3 * i + 2];
                Assert.True(dot > 0);
                checkedTris++;
            }
            Assert.True(checkedTris > 0);
        }

        [Fact]
        public void FromJsonReadsAMeshFile()
        {
            var m = Meshes.FromJson("{\"positions\":[0,0,0,1,0,0,0,1,0],\"normals\":[0,0,1,0,0,1,0,0,1],\"uvs\":[0,0,1,0,0,1],\"indices\":[0,1,2]}");
            Assert.Equal(3, m.VertexCount);
            Assert.Equal(new[] { 0, 1, 2 }, m.Indices.ToArray());
        }

        [Fact]
        public void FromJsonRejectsOutOfRangeIndices()
        {
            var ex = Assert.Throws<FxirException>(() =>
                Meshes.FromJson("{\"positions\":[0,0,0],\"normals\":[0,0,1],\"uvs\":[0,0],\"indices\":[0,0,5]}"));
            Assert.Equal("indices", ex.Path);
        }
    }
}
