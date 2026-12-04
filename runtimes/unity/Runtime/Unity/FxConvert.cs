using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>FXIR values to Unity values (curves, gradients, colours, vectors). Shared by the builder and its modules.</summary>
    internal static class FxConvert
    {
        /// <summary>Unity gradients hold at most 8 colour and 8 alpha keys.</summary>
        public const int MaxGradientKeys = 8;

        public static ParticleSystem.MinMaxCurve Curve(FxRange r) =>
            r.Min == r.Max ? new ParticleSystem.MinMaxCurve((float)r.Min) : new ParticleSystem.MinMaxCurve((float)r.Min, (float)r.Max);

        /// <summary>Degrees range to a radians curve, multiplied by <paramref name="sign"/> (axis mirroring).</summary>
        public static ParticleSystem.MinMaxCurve Radians(FxRange r, int sign)
        {
            float a = (float)r.Min * Mathf.Deg2Rad * sign, b = (float)r.Max * Mathf.Deg2Rad * sign;
            return a == b ? new ParticleSystem.MinMaxCurve(a) : new ParticleSystem.MinMaxCurve(Mathf.Min(a, b), Mathf.Max(a, b));
        }

        /// <summary>FXIR gradient (sRGB) to a Unity gradient. Unity converts particle colours to linear in Linear space.</summary>
        public static Gradient ToGradient(FxGradient g, string path, string emitterId)
        {
            if (g.Keys.Count > MaxGradientKeys)
                throw new FxirException(path, "emitter \"" + emitterId + "\" gradient has " + g.Keys.Count +
                                              " keys; Unity supports at most " + MaxGradientKeys);
            if (g.Keys.Count == 0)
                throw new FxirException(path, "emitter \"" + emitterId + "\" gradient has no keys");
            var colors = new GradientColorKey[g.Keys.Count];
            var alphas = new GradientAlphaKey[g.Keys.Count];
            for (var i = 0; i < g.Keys.Count; i++)
            {
                var k = g.Keys[i];
                colors[i] = new GradientColorKey(new Color(k.R, k.G, k.B), k.T);
                alphas[i] = new GradientAlphaKey(k.A, k.T);
            }
            var u = new Gradient { mode = GradientMode.Blend };
            u.SetKeys(colors, alphas);
            return u;
        }

        /// <summary>Piecewise linear AnimationCurve through the keys, clamped outside.</summary>
        public static AnimationCurve LinearCurve(List<FxCurveKey> keys)
        {
            var c = new AnimationCurve();
            for (var i = 0; i < keys.Count; i++)
            {
                var inT = i > 0 ? Slope(keys[i - 1], keys[i]) : 0f;
                var outT = i < keys.Count - 1 ? Slope(keys[i], keys[i + 1]) : 0f;
                c.AddKey(new Keyframe((float)keys[i].T, (float)keys[i].Value, inT, outT));
            }
            c.preWrapMode = WrapMode.ClampForever;
            c.postWrapMode = WrapMode.ClampForever;
            return c;
        }

        static float Slope(FxCurveKey a, FxCurveKey b) =>
            b.T > a.T ? (float)((b.Value - a.Value) / (b.T - a.T)) : 0f;

        /// <summary>"#rrggbb" (sRGB) to a Unity colour.</summary>
        public static Color Hex(string hex, string path)
        {
            if (!ColorUtility.TryParseHtmlString(hex, out var c))
                throw new FxirException(path, "bad colour \"" + hex + "\", expected \"#rrggbb\"");
            return c;
        }

        public static Vector3 V(this (double x, double y, double z) p) => new Vector3((float)p.x, (float)p.y, (float)p.z);
        public static (double, double, double) D(this Vector3 v) => (v.x, v.y, v.z);
    }
}
