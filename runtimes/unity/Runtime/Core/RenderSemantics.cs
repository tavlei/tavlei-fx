using System;

namespace Tavlei.Fx.Core
{
    /// <summary>Render semantics of an emitter's render block. Same as spec/src/semantics/render.ts; checked by the
    /// shared vectors in spec/test-vectors/semantics.json.</summary>
    public static class RenderSemantics
    {
        /// <summary>Stretched billboard length in metres: <c>size + speed * stretch</c> (stretch in seconds). Width is size.</summary>
        public static double StretchedLength(double size, double speed, double stretch) => size + speed * stretch;

        /// <summary>Shuriken renderer scales that give <see cref="StretchedLength"/>: Unity draws
        /// <c>size * lengthScale + speed * velocityScale</c>.</summary>
        public static (double lengthScale, double velocityScale) UnityStretchScales(double stretch) => (1.0, stretch);

        /// <summary>Side of the quad a <c>billboard</c> or <c>horizontal</c> sprite draws, in metres: <c>size</c> (a horizontal
        /// sprite lies flat, facing up, as wide as a billboard of the same size). Same as spec quadSide.</summary>
        public static double QuadSide(string mode, double size)
        {
            if (mode != "billboard" && mode != "horizontal")
                throw new FxirException("render.mode", "quad side is defined for billboard | horizontal, not \"" + mode + "\"");
            return size;
        }

        /// <summary>Shuriken start size per metre of FXIR size, so the drawn quad is <see cref="QuadSide"/> across. Shuriken's
        /// HorizontalBillboard quad is startSize / sqrt(2) across (its corners lie startSize / 2 from the centre; baked
        /// mesh, parity run 7), the other modes draw startSize.</summary>
        public static double UnityStartSizeScale(string mode) => mode == "horizontal" ? Math.Sqrt(2) : 1.0;

        public static double SrgbToLinear(double c) => c <= 0.04045 ? c / 12.92 : Math.Pow((c + 0.055) / 1.055, 2.4);
        public static double LinearToSrgb(double c) => c <= 0.0031308 ? c * 12.92 : 1.055 * Math.Pow(c, 1 / 2.4) - 0.055;

        /// <summary>Displayed sRGB bytes of one fragment of colour <paramref name="src"/> (sRGB hex, times linear
        /// intensity, coverage alpha) drawn over <paramref name="dst"/>, blended in linear light.</summary>
        public static int[] BlendPixel(string blend, string dst, string src, double intensity, double alpha)
        {
            if (blend != "additive" && blend != "alpha")
                throw new FxirException("render.blend", "unknown blend \"" + blend + "\", expected additive | alpha");
            var o = new int[3];
            for (var i = 0; i < 3; i++)
            {
                var s = SrgbToLinear(Byte(src, i) / 255.0) * intensity;
                var d = SrgbToLinear(Byte(dst, i) / 255.0);
                var v = blend == "additive" ? d + s * alpha : d * (1 - alpha) + s * alpha;
                o[i] = (int)Math.Floor(LinearToSrgb(Math.Min(1, Math.Max(0, v))) * 255 + 0.5); // JS Math.round: half up
            }
            return o;
        }

        static int Byte(string hex, int i) => Convert.ToInt32(hex.Substring(1 + 2 * i, 2), 16);
    }
}
