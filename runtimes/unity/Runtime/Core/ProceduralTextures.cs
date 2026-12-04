using System;

namespace Tavlei.Fx.Core
{
    public static class ProceduralTextures
    {
        private static double Clamp01(double v) => Math.Min(1.0, Math.Max(0.0, v));
        private const int NoisePeriod = 8;

        /// <summary>Integer hash to [0, 1) in 32-bit unsigned maths; same as ihash in spec/src/semantics/textures.ts.</summary>
        public static double IHash(int x, int y, int seed)
        {
            unchecked
            {
                var h = (uint)x * 374761393u + (uint)y * 668265263u + (uint)seed * 2246822519u;
                h = (h ^ (h >> 13)) * 1274126177u;
                h ^= h >> 16;
                return h / 4294967296.0;
            }
        }

        private static double Smooth(double f) => f * f * (3 - 2 * f);
        private static int Wrap(int a) => ((a % NoisePeriod) + NoisePeriod) % NoisePeriod;

        /// <summary>Tileable value noise, period 8 cells over u, v in [0, 1].</summary>
        public static double ValueNoise(double u, double v)
        {
            var x = u * NoisePeriod;
            var y = v * NoisePeriod;
            var i = (int)Math.Floor(x);
            var j = (int)Math.Floor(y);
            var fx = Smooth(x - i);
            var fy = Smooth(y - j);
            double H(int a, int b) => IHash(Wrap(a), Wrap(b), 0);
            var top = H(i, j) + (H(i + 1, j) - H(i, j)) * fx;
            var bottom = H(i, j + 1) + (H(i + 1, j + 1) - H(i, j + 1)) * fx;
            return top + (bottom - top) * fy;
        }

        /// <summary>Alpha bytes, row-major, y down. Same formula as spec/src/semantics/textures.ts.</summary>
        public static byte[] Alpha(string name, int size)
        {
            if (name != "soft_circle" && name != "ring" && name != "spark" && name != "noise")
                throw new FxirException("texture", "unknown texture \"" + name + "\", expected soft_circle | ring | spark | noise");
            var o = new byte[size * size];
            var c = size / 2.0;
            for (var y = 0; y < size; y++)
                for (var x = 0; x < size; x++)
                {
                    double a;
                    if (name == "noise") a = ValueNoise((double)x / size, (double)y / size);
                    else if (name == "spark")
                    {
                        var v = Clamp01(1 - 4 * Math.Abs((y + 0.5 - c) / c));
                        a = Clamp01(1 - Math.Abs((x + 0.5 - c) / c)) * v * v;
                    }
                    else
                    {
                        var dx = x + 0.5 - c;
                        var dy = y + 0.5 - c;
                        var r = Math.Sqrt(dx * dx + dy * dy) / c;
                        var k = name == "soft_circle" ? Clamp01(1 - r) : Clamp01(1 - Math.Abs(r - 0.8) / 0.2);
                        a = k * k;
                    }
                    o[y * size + x] = (byte)Math.Floor(a * 255 + 0.5); // JS Math.round: half up
                }
            return o;
        }
    }
}
