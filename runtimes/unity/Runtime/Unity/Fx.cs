using System;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>The public API: <c>Fx.Play</c>, <c>Fx.Status</c>, <c>Fx.Loop</c>. The first call creates a hidden driver that steps
    /// every effect in <c>Update</c>; nothing to set up in the scene. An id is <c>"role/variant"</c> or <c>"role/variant:element"</c>
    /// (see <see cref="FxIds"/>); element and style default to the effect's own. Unknown names throw with a "Did you mean" line.</summary>
    public static class Fx
    {
        static string defaultStyle;

        /// <summary>Style used when a call gives none. Reads "toon" until set; while unset each effect plays its default style (toon, else realistic, else the alphabetically first).</summary>
        public static string DefaultStyle
        {
            get => defaultStyle ?? "toon";
            set => defaultStyle = value;
        }

        /// <summary>Opt-in camera shake: effects with shake feel move this camera (camera-local, additive, restored after). Null: no shake.</summary>
        public static Camera ShakeCamera { get; set; }

        /// <summary>Opt-in hitstop: raised with the seconds an effect's impact asks the game to freeze for. The library never touches Time.timeScale.</summary>
        public static event Action<float> Hitstop;

        /// <summary>Makes refraction bend the effects behind it as on the web: installs the URP pass that copies the colour
        /// after transparents and draws refraction last. The package does this on load, so a call is only needed after
        /// <see cref="FxRefraction.Uninstall"/>. Returns false (with a one-time warning) when it cannot: then refraction
        /// samples URP's opaque texture.</summary>
        public static bool EnsureRenderer() => FxRefraction.Ensure();

        internal static void RaiseHitstop(float seconds) => Hitstop?.Invoke(seconds);
        internal static string StyleOrNull => defaultStyle;

        /// <summary>Plays an effect at the position of <paramref name="from"/> (travelling to <paramref name="to"/> when the effect travels).
        /// Both are read when the effect starts; a homing effect keeps reading <paramref name="to"/> and flies on to its last position if it is destroyed.</summary>
        public static FxPlay Play(string id, string element = null, Transform from = null, Transform to = null, string style = null) =>
            FxDriver.Get().Play(id, element, style, from, to, Vector3.zero, Vector3.zero);

        /// <summary>Plays an effect from <paramref name="from"/> to <paramref name="to"/> (world positions).</summary>
        public static FxPlay Play(string id, Vector3 from, Vector3 to, string element = null, string style = null) =>
            FxDriver.Get().Play(id, element, style, null, null, from, to);

        /// <summary>Plays an effect at a world position.</summary>
        public static FxPlay Play(string id, Vector3 at, string element = null, string style = null) =>
            FxDriver.Get().Play(id, element, style, null, null, at, at);

        /// <summary>Shows a status effect on <paramref name="target"/> for <paramref name="seconds"/>. Applying it again sets the time left to the
        /// longer of the two, plays the effect's proc, and shows no second overlay. It ends silently when the target is destroyed.</summary>
        public static FxStatus Status(Component target, string id, float seconds, string element = null, string style = null) =>
            FxDriver.Get().Status(target, id, seconds, element, style);

        /// <summary>Starts an effect at a world position that lasts until <see cref="FxLoop.Stop"/>.</summary>
        public static FxLoop Loop(string id, Vector3 position, string element = null, string style = null) =>
            FxDriver.Get().Loop(id, element, style, null, position);

        /// <summary>Starts an effect under <paramref name="parent"/> (it follows and scales with it) that lasts until <see cref="FxLoop.Stop"/>.</summary>
        public static FxLoop Loop(string id, Transform parent, string element = null, string style = null) =>
            FxDriver.Get().Loop(id, element, style, parent, Vector3.zero);
    }
}
