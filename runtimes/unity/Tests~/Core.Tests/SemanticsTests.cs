using System;
using System.Collections.Generic;
using System.IO;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public static class Paths
    {
        public static string RepoRoot()
        {
            var dir = new DirectoryInfo(AppContext.BaseDirectory);
            while (dir != null && !File.Exists(Path.Combine(dir.FullName, "spec", "test-vectors", "semantics.json")))
                dir = dir.Parent;
            if (dir == null) throw new InvalidOperationException("repo root with spec/test-vectors not found");
            return dir.FullName;
        }
    }

    public class SemanticsTests
    {
        private static readonly string VectorDir = Path.Combine(Paths.RepoRoot(), "spec", "test-vectors");
        private static readonly JObject Vectors = JObject.Parse(File.ReadAllText(Path.Combine(VectorDir, "semantics.json")));

        public static IEnumerable<object[]> Cases()
        {
            var i = 0;
            foreach (var c in (JArray)Vectors["cases"])
                yield return new object[] { i++ };
        }

        [Theory]
        [MemberData(nameof(Cases))]
        public void SharedVector(int index)
        {
            var c = (JObject)Vectors["cases"][index];
            var tol = Vectors["positionTolerance"].Value<double>();
            var fx = FxirParser.Parse(File.ReadAllText(Path.Combine(VectorDir, Vectors["effect"].Value<string>())));
            var kind = c["kind"].Value<string>();
            if (kind == "anchor")
            {
                if (c["motion"] != null) fx.Motion = FxirParser.ParseMotion((JObject)c["motion"], "motion");
                var p = Motion.AnchorPosition(fx, c["anchor"].Value<string>(), Vec(c["from"]), Vec(c["to"]), c["t"].Value<double>());
                var e = (JArray)c["expected"];
                Assert.False(double.IsNaN(p.x) || double.IsNaN(p.y) || double.IsNaN(p.z));
                Assert.InRange(Math.Abs(p.x - e[0].Value<double>()), 0, tol);
                Assert.InRange(Math.Abs(p.y - e[1].Value<double>()), 0, tol);
                Assert.InRange(Math.Abs(p.z - e[2].Value<double>()), 0, tol);
            }
            else if (kind == "phase")
            {
                var exp = c["expected"].Type == JTokenType.Null ? null : c["expected"].Value<string>();
                Assert.Equal(exp, Timeline.PhaseAt(fx, c["t"].Value<double>()));
            }
            else if (kind == "hitTime")
                Assert.InRange(Math.Abs(Timeline.HitTime(fx).Value - c["expected"].Value<double>()), 0, tol);
            else if (kind == "texture")
            {
                var size = c["size"].Value<int>();
                var a = ProceduralTextures.Alpha(c["name"].Value<string>(), size);
                Assert.Equal(size * size, a.Length);
                Assert.Equal(c["expected"].Value<int>(), (int)a[c["y"].Value<int>() * size + c["x"].Value<int>()]);
            }
            else if (kind == "stretch")
                Assert.InRange(Math.Abs(RenderSemantics.StretchedLength(c["size"].Value<double>(), c["speed"].Value<double>(),
                    c["stretch"].Value<double>()) - c["expected"].Value<double>()), 0, tol);
            else if (kind == "spread")
                Assert.Equal(c["expected"].Value<double>(), Emission.SpawnSpread(c["i"].Value<int>(), c["n"].Value<int>()));
            else if (kind == "anisotropy")
                Assert.Equal(c["expected"].Value<int>(), ProceduralTextures.Anisotropy(c["name"].Value<string>()));
            else if (kind == "quad")
                Assert.InRange(Math.Abs(RenderSemantics.QuadSide(c["mode"].Value<string>(), c["size"].Value<double>()) -
                    c["expected"].Value<double>()), 0, tol);
            else if (kind == "blend")
            {
                var px = RenderSemantics.BlendPixel(c["blend"].Value<string>(), c["dst"].Value<string>(), c["src"].Value<string>(),
                    c["intensity"].Value<double>(), c["alpha"].Value<double>());
                var e = (JArray)c["expected"];
                Assert.Equal(new[] { e[0].Value<int>(), e[1].Value<int>(), e[2].Value<int>() }, px);
            }
            else throw new InvalidOperationException("unknown case kind " + kind);
        }

        [Fact]
        public void HitTimeIsNullWithoutImpactPhase()
        {
            var fx = FxirParser.Parse(File.ReadAllText(Path.Combine(VectorDir, Vectors["effect"].Value<string>())));
            fx.Phases.Clear();
            Assert.Null(Timeline.HitTime(fx));
        }

        [Fact]
        public void ZeroDistanceNeverNaN()
        {
            var fx = FxirParser.Parse(File.ReadAllText(Path.Combine(VectorDir, Vectors["effect"].Value<string>())));
            foreach (var t in new[] { 0.0, 0.3, 0.7, 1.1, 2.0 })
            {
                var p = Motion.AnchorPosition(fx, "projectile", (0, 0, 0), (0, 0, 0), t);
                Assert.False(double.IsNaN(p.x) || double.IsNaN(p.y) || double.IsNaN(p.z));
            }
        }

        [Theory]
        [InlineData(0.07, 5, 0.12)]
        [InlineData(0.2, 0, 0.5)]
        [InlineData(0.3, 4, 0)]
        public void UnityStretchScalesGiveTheFxirLength(double size, double speed, double stretch)
        {
            // Shuriken stretched billboard: length = size * lengthScale + speed * velocityScale.
            var (lengthScale, velocityScale) = RenderSemantics.UnityStretchScales(stretch);
            Assert.InRange(Math.Abs(size * lengthScale + speed * velocityScale - RenderSemantics.StretchedLength(size, speed, stretch)), 0, 1e-9);
        }

        [Theory]
        [InlineData("billboard", 1.6)]
        [InlineData("horizontal", 2.4)]
        [InlineData("stretched", 0.3)]
        [InlineData("mesh", 0.5)]
        public void UnityStartSizeScaleGivesTheFxirQuad(string mode, double size)
        {
            // Shuriken draws a billboard quad startSize across and a HorizontalBillboard quad startSize / sqrt(2) across
            // (measured on the rig, parity run 7: ParityTests.Horizontal_sprite_is_as_wide_as_a_billboard).
            var shuriken = mode == "horizontal" ? Math.Sqrt(0.5) : 1.0;
            var drawn = size * RenderSemantics.UnityStartSizeScale(mode) * shuriken;
            var want = mode == "billboard" || mode == "horizontal" ? RenderSemantics.QuadSide(mode, size) : size;
            Assert.InRange(Math.Abs(drawn - want), 0, 1e-9);
        }

        [Fact]
        public void CoordsFlipsZ()
        {
            Assert.Equal((1.0, 2.0, -3.0), Coords.ToUnity((1, 2, 3)));
        }

        [Theory]
        [InlineData(62, 32, 0)]
        [InlineData(62, 68, 0)]
        [InlineData(180, 0, 0)]
        [InlineData(10, -40, 75)]
        [InlineData(0, 0, 30)]
        [InlineData(30, 90, 10)]
        public void EulerToUnityGivesTheMirroredRotation(double x, double y, double z)
        {
            // three.js Euler XYZ: R = Rx Ry Rz. Unity Euler: R = Ry Rx Rz. Mirroring z: M R M with M = diag(1, 1, -1).
            var mirror = new double[,] { { 1, 0, 0 }, { 0, 1, 0 }, { 0, 0, -1 } };
            var want = Mul(Mul(mirror, Mul(Mul(Rx(x), Ry(y)), Rz(z))), mirror);
            var u = Coords.EulerToUnity(x, y, z);
            var got = Mul(Mul(Ry(u.y), Rx(u.x)), Rz(u.z));
            for (var i = 0; i < 3; i++)
                for (var j = 0; j < 3; j++)
                    Assert.InRange(got[i, j] - want[i, j], -1e-9, 1e-9);
        }

        [Fact]
        public void EulerToUnityOneAxisIsASignFlip()
        {
            var u = Coords.EulerToUnity(40, 0, 0);
            Assert.InRange(u.x + 40, -1e-9, 1e-9);
            u = Coords.EulerToUnity(0, 0, 25);
            Assert.InRange(u.z - 25, -1e-9, 1e-9);
        }

        private static double[,] Rx(double deg) { var a = deg * Math.PI / 180; return new[,] { { 1, 0, 0 }, { 0, Math.Cos(a), -Math.Sin(a) }, { 0, Math.Sin(a), Math.Cos(a) } }; }
        private static double[,] Ry(double deg) { var a = deg * Math.PI / 180; return new[,] { { Math.Cos(a), 0, Math.Sin(a) }, { 0, 1, 0 }, { -Math.Sin(a), 0, Math.Cos(a) } }; }
        private static double[,] Rz(double deg) { var a = deg * Math.PI / 180; return new[,] { { Math.Cos(a), -Math.Sin(a), 0 }, { Math.Sin(a), Math.Cos(a), 0 }, { 0, 0, 1 } }; }
        private static double[,] Mul(double[,] a, double[,] b)
        {
            var o = new double[3, 3];
            for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) for (var k = 0; k < 3; k++) o[i, j] += a[i, k] * b[k, j];
            return o;
        }

        private static (double, double, double) Vec(JToken t) =>
            (t[0].Value<double>(), t[1].Value<double>(), t[2].Value<double>());
    }
}
