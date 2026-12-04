using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    /// <summary>Shared v1 vectors: clock, status, homing anchors, textures, shake and rng.</summary>
    public class ClockTests
    {
        private static readonly string VectorDir = Path.Combine(Paths.RepoRoot(), "spec", "test-vectors");
        private static JObject Load(string f) => JObject.Parse(File.ReadAllText(Path.Combine(VectorDir, f)));
        private static readonly JObject V1 = Load("semantics-v1.json");
        private static readonly JObject Shakes = Load("shake.json");

        private static FxirEffect Base() => FxirParser.Parse(File.ReadAllText(Path.Combine(VectorDir, V1["effect"].Value<string>())));

        public static IEnumerable<object[]> ClockCases() => Enumerable.Range(0, ((JArray)V1["clock"]).Count).Select(i => new object[] { i });
        public static IEnumerable<object[]> StatusCases() => Enumerable.Range(0, ((JArray)V1["status"]).Count).Select(i => new object[] { i });
        public static IEnumerable<object[]> AnchorCases() => Enumerable.Range(0, ((JArray)V1["anchor"]).Count).Select(i => new object[] { i });
        public static IEnumerable<object[]> TextureCases() => Enumerable.Range(0, ((JArray)V1["texture"]).Count).Select(i => new object[] { i });
        public static IEnumerable<object[]> ShakeCases() => Enumerable.Range(0, ((JArray)Shakes["shake"]).Count).Select(i => new object[] { i });

        private static (double, double, double) Vec(JToken t) => (t[0].Value<double>(), t[1].Value<double>(), t[2].Value<double>());

        [Theory]
        [MemberData(nameof(ClockCases))]
        public void ClockVector(int index)
        {
            var c = (JObject)V1["clock"][index];
            var tol = V1["tolerance"].Value<double>();
            var fx = Base();
            var p = (JObject)c["fx"];
            fx.Taxonomy.Lifecycle = p["lifecycle"].Value<string>();
            fx.Duration = p["duration"].Value<double>();
            fx.Phases = FxirParser.ParsePhases((JArray)p["phases"], "phases");
            fx.Feel = p["feel"] != null ? FxirParser.ParseFeel((JObject)p["feel"], "feel") : null;

            var s = default(ClockState);
            var step = 0;
            foreach (var st in c["steps"])
            {
                var op = st["op"].Value<string>();
                var events = new List<FxEvent>();
                if (op == "start") s = Clock.Start(fx, events);
                else if (op == "advance") s = Clock.Advance(fx, s, st["dt"].Value<double>(), events);
                else if (op == "repeat")
                    for (var k = 0; k < st["count"].Value<int>(); k++) s = Clock.Advance(fx, s, st["dt"].Value<double>(), events);
                else if (op == "stop") s = Clock.RequestStop(fx, s);
                else if (op == "proc") s = Clock.TriggerProc(fx, s);
                else throw new InvalidOperationException("unknown op " + op);
                var where = c["name"] + " step " + step++ + " (" + op + ")";

                // stop and proc return state only; their events come out of the next advance and are checked there.
                if (op != "stop" && op != "proc" && st["events"] != null)
                    Assert.True(((JArray)st["events"]).Select(e => e.Value<string>()).SequenceEqual(events.Select(e => e.ToString())),
                        where + ": events " + string.Join(",", events));
                if (st["state"] != null)
                    foreach (var kv in (JObject)st["state"])
                    {
                        switch (kv.Key)
                        {
                            case "t": Assert.True(Math.Abs(s.T - kv.Value.Value<double>()) <= tol, where + ": t " + s.T); break;
                            case "proc":
                                if (kv.Value.Type == JTokenType.Null) Assert.False(s.Proc.HasValue, where + ": proc");
                                else Assert.True(s.Proc.HasValue && Math.Abs(s.Proc.Value - kv.Value.Value<double>()) <= tol, where + ": proc");
                                break;
                            case "stopping": Assert.Equal(kv.Value.Value<bool>(), s.Stopping); break;
                            case "done": Assert.Equal(kv.Value.Value<bool>(), s.Done); break;
                            default: throw new InvalidOperationException("unknown state key " + kv.Key);
                        }
                    }
                if (st["active"] != null)
                    foreach (var kv in (JObject)st["active"])
                        Assert.True(kv.Value.Value<bool>() == Clock.PhaseActive(fx, s, kv.Key), where + ": active " + kv.Key);
            }
        }

        [Theory]
        [MemberData(nameof(StatusCases))]
        public void StatusVector(int index)
        {
            var c = V1["status"][index];
            double? s = null;
            foreach (var st in c["steps"])
            {
                if (st["op"].Value<string>() == "tick")
                    s = s.HasValue ? Math.Max(0, s.Value - st["dt"].Value<double>()) : (double?)null;
                else
                {
                    var (rem, started) = Status.Apply(s, st["seconds"].Value<double>());
                    s = rem;
                    Assert.Equal(st["started"].Value<bool>(), started);
                    if (st["remaining"] != null) Assert.Equal(st["remaining"].Value<double>(), rem, 9);
                }
            }
        }

        [Theory]
        [MemberData(nameof(AnchorCases))]
        public void AnchorVector(int index)
        {
            var c = V1["anchor"][index];
            var tol = V1["positionTolerance"].Value<double>();
            var fx = Base();
            fx.Motion = FxirParser.ParseMotion((JObject)c["motion"], "motion");
            var p = Motion.AnchorPosition(fx, c["anchor"].Value<string>(), Vec(c["from"]), Vec(c["to"]), c["t"].Value<double>());
            var e = Vec(c["expected"]);
            Assert.False(double.IsNaN(p.x) || double.IsNaN(p.y) || double.IsNaN(p.z));
            Assert.InRange(Math.Abs(p.x - e.Item1), 0, tol);
            Assert.InRange(Math.Abs(p.y - e.Item2), 0, tol);
            Assert.InRange(Math.Abs(p.z - e.Item3), 0, tol);
        }

        [Theory]
        [MemberData(nameof(TextureCases))]
        public void TextureVector(int index)
        {
            var c = V1["texture"][index];
            if (c["kind"].Value<string>() == "texture")
            {
                var size = c["size"].Value<int>();
                var a = ProceduralTextures.Alpha(c["name"].Value<string>(), size);
                Assert.Equal(c["expected"].Value<int>(), (int)a[c["y"].Value<int>() * size + c["x"].Value<int>()]);
            }
            else
            {
                var u = c["u"].Value<double>();
                var v = c["v"].Value<double>();
                Assert.InRange(Math.Abs(ProceduralTextures.ValueNoise(u, v) - ProceduralTextures.ValueNoise(u + 1, v)), 0, V1["tolerance"].Value<double>());
            }
        }

        [Fact]
        public void NoiseIsNotConstantAndSparkIsAStreakAlongU()
        {
            Assert.True(ProceduralTextures.Alpha("noise", 32).Distinct().Count() > 10);
            var s = ProceduralTextures.Alpha("spark", 64);
            Assert.True(s[32 * 64 + 5] > s[8 * 64 + 5]);
        }

        [Fact]
        public void Mulberry32MatchesVectors()
        {
            var tol = Shakes["tolerance"].Value<double>();
            foreach (var c in Shakes["rng"])
            {
                var rnd = Rng.Mulberry32(c["seed"].Value<int>());
                foreach (var e in c["expected"]) Assert.InRange(Math.Abs(rnd() - e.Value<double>()), 0, tol);
            }
        }

        [Theory]
        [MemberData(nameof(ShakeCases))]
        public void ShakeVector(int index)
        {
            var c = Shakes["shake"][index];
            var sh = new FxShake
            {
                Phase = "impact",
                Amplitude = c["shake"]["amplitude"].Value<double>(),
                Frequency = c["shake"]["frequency"].Value<double>(),
                Seconds = c["shake"]["seconds"].Value<double>(),
            };
            var o = Shake.Offset(sh, c["tau"].Value<double>(), c["seed"].Value<int>());
            var e = Vec(c["expected"]);
            var tol = Shakes["tolerance"].Value<double>();
            Assert.InRange(Math.Abs(o.x - e.Item1), 0, tol);
            Assert.InRange(Math.Abs(o.y - e.Item2), 0, tol);
            Assert.InRange(Math.Abs(o.z - e.Item3), 0, tol);
        }

        [Fact]
        public void RequestStopReturnsStateOnlyAndEventsComeOutOfTheNextAdvance()
        {
            var fx = Base();
            fx.Taxonomy.Lifecycle = "loop";
            fx.Duration = 4;
            fx.Phases = new List<FxirPhase>
            {
                new FxirPhase { Name = "loop", Start = 0, End = 1 },
                new FxirPhase { Name = "outro", Start = 1, End = 1.5 },
            };
            var ev = new List<FxEvent>();
            var s = Clock.Start(fx, ev);
            s = Clock.RequestStop(fx, s);
            Assert.True(s.Stopping);
            var again = Clock.RequestStop(fx, s); // no-op: the pending outro event is not doubled
            Assert.Single(again.Pending);
            ev.Clear();
            Clock.Advance(fx, again, 0.1, ev);
            Assert.Equal(new[] { "phase:outro" }, ev.Select(e => e.ToString()).ToArray());
        }
    }
}
