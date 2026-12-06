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

        public static ParticleSystem.MinMaxCurve Curve(FxRange r, double scale = 1) =>
            r.Min == r.Max ? new ParticleSystem.MinMaxCurve((float)(r.Min * scale))
                : new ParticleSystem.MinMaxCurve((float)(r.Min * scale), (float)(r.Max * scale));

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
            var times = KeyTimes(g);
            for (var i = 0; i < g.Keys.Count; i++)
            {
                var k = g.Keys[i];
                colors[i] = new GradientColorKey(new Color(k.R, k.G, k.B), times[i]);
                alphas[i] = new GradientAlphaKey(k.A, times[i]);
            }
            var u = new Gradient { mode = GradientMode.Blend };
            u.SetKeys(colors, alphas);
            return u;
        }

        /// <summary>Hard band edges (two keys at one time, as FXIR writes them) are drawn wrong by the particle renderer: it
        /// blends towards the next key across the whole band (burn ring in parity batch 1). Key times as Unity keeps them
        /// (16-bit), each strictly after the one before. At a repeated time the later key stays at the edge (rounded down
        /// to a 16-bit time) and the earlier key moves <see cref="EdgeStep"/> back, as the web map does (quarks-map EDGE):
        /// from the edge on the later colour shows. A particle whose life fraction lands on the edge (pickup/coin pop at
        /// 0.5) showed the earlier colour when the later key moved on instead (spec/test-vectors/gradient-edge.json).
        /// An edge at t = 0 moves the later key on.</summary>
        public static float[] KeyTimes(FxGradient g)
        {
            var t = new float[g.Keys.Count];
            for (var i = 0; i < t.Length; i++) t[i] = Mathf.Clamp01(g.Keys[i].T);
            for (var i = t.Length - 1; i > 0; i--)
            {
                if (t[i] > t[i - 1] + EdgeStep / 2) continue;
                var at = Mathf.Floor(t[i] * 65535f) / 65535f;
                if (at >= EdgeStep) { t[i] = at; t[i - 1] = at - EdgeStep; }
                else { t[i - 1] = 0f; t[i] = EdgeStep; }
            }
            return t;
        }

        /// <summary>Gap between the two keys of a hard band edge: 8/65535, a few steps of Unity's 16-bit key time.</summary>
        public const float EdgeStep = 8f / 65535f;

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
