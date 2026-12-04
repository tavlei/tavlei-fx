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
                Assert.InRange(Math.Abs(Timeline.HitTime(fx) - c["expected"].Value<double>()), 0, tol);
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
        public void HitTimeThrowsWithoutImpactPhase()
        {
            var fx = FxirParser.Parse(File.ReadAllText(Path.Combine(VectorDir, Vectors["effect"].Value<string>())));
            fx.Phases.Clear();
            Assert.Throws<FxirException>(() => Timeline.HitTime(fx));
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

        [Fact]
        public void CoordsFlipsZ()
        {
            Assert.Equal((1.0, 2.0, -3.0), Coords.ToUnity((1, 2, 3)));
        }

        private static (double, double, double) Vec(JToken t) =>
            (t[0].Value<double>(), t[1].Value<double>(), t[2].Value<double>());
    }
}
