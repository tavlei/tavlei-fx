using System;
using System.Collections.Generic;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>Where refraction (material node "refraction") reads the scene behind. The web copies the frame after the
    /// other transparents, so a refraction particle bends the effect behind it. URP's <c>_CameraOpaqueTexture</c> is taken
    /// before transparents, so a refraction particle sampling it paints plain background over the effect.
    /// <para>The <c>Tavlei.Fx.Urp</c> assembly (compiled when URP is installed) installs itself on load: for every game and
    /// scene camera it copies the colour after transparents into <c>_TfxSceneColor</c> and then draws the refraction
    /// materials (shader pass <see cref="PassTag"/>). Nothing to add to the URP renderer.</para>
    /// <para>Not installed (for example <see cref="Uninstall"/>): refraction materials draw in URP's transparent pass and
    /// sample the opaque texture, with a one-time warning.</para></summary>
    public static class FxRefraction
    {
        /// <summary>LightMode of the shader pass that samples <c>_TfxSceneColor</c>.</summary>
        public const string PassTag = "TavleiFxRefraction";
        /// <summary>LightMode of the shader pass URP draws in its transparent pass (the fallback for refraction).</summary>
        public const string ForwardTag = "UniversalForward";

        static readonly List<Material> Materials = new List<Material>();
        static Func<bool> install;
        static Action uninstall;
        static bool warned;

        /// <summary>True while the after-transparents pass is installed.</summary>
        public static bool AfterTransparents { get; private set; }

        /// <summary>True once a refraction material exists (the pass skips its colour copy until then).</summary>
        public static bool Needed
        {
            get
            {
                Materials.RemoveAll(m => m == null);
                return Materials.Count > 0;
            }
        }

        /// <summary>Installs the after-transparents pass (idempotent; the URP assembly already does it on load).
        /// Returns false, with a one-time warning, when it cannot be installed (no URP assembly).</summary>
        public static bool Ensure()
        {
            if (!AfterTransparents && install != null) install();
            if (!AfterTransparents) WarnFallback();
            return AfterTransparents;
        }

        /// <summary>Removes the after-transparents pass: refraction falls back to URP's opaque texture.</summary>
        public static void Uninstall()
        {
            if (uninstall != null) uninstall(); // calls Set(false)
            else if (AfterTransparents) Set(false);
        }

        /// <summary>Called by the URP assembly: how to install and uninstall its pass.</summary>
        public static void Register(Func<bool> installPass, Action uninstallPass)
        {
            install = installPass;
            uninstall = uninstallPass;
        }

        /// <summary>Called by the URP assembly when its pass goes on or off; switches every refraction material's passes.</summary>
        public static void Set(bool on)
        {
            AfterTransparents = on;
            warned = false;
            Materials.RemoveAll(m => m == null);
            foreach (var m in Materials) Apply(m);
            if (!on && Materials.Count > 0) WarnFallback();
        }

        /// <summary>A new refraction material: draws once, in the pass the current mode needs.</summary>
        internal static void Track(Material m)
        {
            Materials.Add(m);
            Apply(m);
            if (!AfterTransparents) WarnFallback();
        }

        static void Apply(Material m)
        {
            m.SetShaderPassEnabled(ForwardTag, !AfterTransparents);
            m.SetShaderPassEnabled(PassTag, AfterTransparents);
        }

        static void WarnFallback()
        {
            if (warned) return;
            warned = true;
            Debug.LogWarning("tavlei-fx: refraction samples URP's opaque texture, taken before transparents, so it does not bend " +
                             "the effect behind it (the web does)\nThe after-transparents pass (assembly Tavlei.Fx.Urp) is not " +
                             "installed: call Fx.EnsureRenderer() on URP");
        }
    }
}
