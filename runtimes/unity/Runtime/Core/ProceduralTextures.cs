using System;

namespace Tavlei.Fx.Core
{
    public static class ProceduralTextures
    {
        private static double Clamp01(double v) => Math.Min(1.0, Math.Max(0.0, v));

        /// <summary>Alpha bytes, row-major, y down. Same formula as spec/src/semantics/textures.ts.</summary>
        public static byte[] Alpha(string name, int size)
        {
            if (name != "soft_circle" && name != "ring")
                throw new FxirException("texture", "unknown texture \"" + name + "\", expected soft_circle | ring");
            var o = new byte[size * size];
            var c = size / 2.0;
            for (var y = 0; y < size; y++)
                for (var x = 0; x < size; x++)
                {
                    var dx = x + 0.5 - c;
                    var dy = y + 0.5 - c;
                    var r = Math.Sqrt(dx * dx + dy * dy) / c;
                    var k = name == "soft_circle" ? Clamp01(1 - r) : Clamp01(1 - Math.Abs(r - 0.8) / 0.2);
                    var a = k * k;
                    o[y * size + x] = (byte)Math.Floor(a * 255 + 0.5); // JS Math.round: half up
                }
            return o;
        }
    }
}
