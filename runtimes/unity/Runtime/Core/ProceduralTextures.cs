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

        /// <summary>Lobes of <c>puff</c> as (cx, cy, r) in the -1..1 square (y down); same as PUFF_LOBES in TS.</summary>
        private static readonly double[][] PuffLobes =
        {
            new[] { 0.0, 0.0, 0.45 }, new[] { 0.5, 0.0, 0.36 }, new[] { 0.25, 0.433, 0.32 }, new[] { -0.25, 0.433, 0.38 },
            new[] { -0.5, 0.0, 0.34 }, new[] { -0.25, -0.433, 0.37 }, new[] { 0.25, -0.433, 0.33 },
        };

        /// <summary>Rays of <c>flash</c> as (cos, sin, length); same as FLASH_RAYS in TS.</summary>
        private static readonly double[][] FlashRays =
        {
            new[] { 1.0, 0.0, 0.95 }, new[] { 0.5, 0.8660254037844386, 0.75 }, new[] { -0.5, 0.8660254037844386, 0.75 },
        };
        private const double FlashRayWidth = 0.14;

        private static bool IsHard(string name) => name == "disc" || name == "ring_hard" || name == "star" || name == "puff" ||
                                                   name == "streak" || name == "crescent" || name == "flash";

        /// <summary>Hard-edged masks: inside test at a point of the -1..1 square (only + - * and sqrt, as in TS).</summary>
        private static bool InsideHard(string name, double px, double py)
        {
            var d2 = px * px + py * py;
            if (name == "disc") return d2 <= 0.81;
            if (name == "ring_hard") return d2 <= 0.81 && d2 >= 0.5184;
            if (name == "star")
            {
                var ax = Math.Abs(px);
                var ay = Math.Abs(py);
                return 0.7 * (Math.Sqrt(ax) + Math.Sqrt(ay)) + 0.3 * (ax + ay) <= 0.95;
            }
            if (name == "streak")
            {
                var hx = px - 0.6;
                if (hx * hx + py * py <= 0.0625) return true;
                return px >= -0.95 && px <= 0.6 && Math.Abs(py) <= (0.25 * (px + 0.95)) / 1.55;
            }
            if (name == "crescent")
            {
                var iy = py - 0.3;
                return d2 <= 0.81 && px * px + iy * iy > 0.49;
            }
            if (name == "flash")
            {
                if (d2 <= 0.0484) return true;
                foreach (var r in FlashRays)
                    if (Math.Abs(px * r[0] + py * r[1]) / r[2] + Math.Abs(py * r[0] - px * r[1]) / FlashRayWidth <= 1) return true;
                return false;
            }
            foreach (var l in PuffLobes)
                if ((px - l[0]) * (px - l[0]) + (py - l[1]) * (py - l[1]) <= l[2] * l[2]) return true;
            return false;
        }

        /// <summary>Supersamples per axis for the hard masks (alpha = covered samples / 16).</summary>
        private const int SS = 4;

        /// <summary>Alpha bytes, row-major, y down. Same formula as spec/src/semantics/textures.ts.</summary>
        public static byte[] Alpha(string name, int size)
        {
            if (name != "soft_circle" && name != "ring" && name != "spark" && name != "noise" && !IsHard(name))
                throw new FxirException("texture", "unknown texture \"" + name + "\", expected soft_circle | ring | spark | noise | disc | ring_hard | star | puff | streak | crescent | flash");
            var o = new byte[size * size];
            var c = size / 2.0;
            for (var y = 0; y < size; y++)
                for (var x = 0; x < size; x++)
                {
                    double a;
                    if (IsHard(name))
                    {
                        var n = 0;
                        for (var j = 0; j < SS; j++)
                            for (var i = 0; i < SS; i++)
                                if (InsideHard(name, (x + (i + 0.5) / SS - c) / c, (y + (j + 0.5) / SS - c) / c)) n++;
                        a = (double)n / (SS * SS);
                    }
                    else if (name == "noise") a = ValueNoise((double)x / size, (double)y / size);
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
