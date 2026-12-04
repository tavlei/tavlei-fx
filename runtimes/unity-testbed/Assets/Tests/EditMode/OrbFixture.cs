using System.IO;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    static class OrbFixture
    {
        public static readonly string RepoRoot = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "..", ".."));
        // the stage 0 orb, frozen as a fixture when T16 redrew the real effect: these tests pin the runtime, not the look
        public static string OrbPath => Path.Combine(RepoRoot, "spec", "test", "fixtures", "orb-stage0.json");
        public static FxirEffect Load() => FxirParser.Parse(File.ReadAllText(OrbPath));
        public static readonly Vector3 From = new Vector3(-2, 1, 0);
        public static readonly Vector3 To = new Vector3(2, 1, 0);
        public const float Dt = 1f / 60f;
    }
}
