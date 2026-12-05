using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>Particle textures. Procedural ones (white RGB, alpha from <see cref="ProceduralTextures"/>) are built once per
    /// name, same size, filtering and mips as the web runtime (soft: 64 px bilinear, no mips; hard masks: 512 px trilinear,
    /// anisotropic, over the spec's own mip chain, <see cref="ProceduralTextures.Mips"/>). File textures load from
    /// Resources/TavleiFx/Textures, where <c>npm run fx:build</c> copies them.</summary>
    public static class FxTextures
    {
        static readonly Dictionary<string, Texture2D> Cache = new Dictionary<string, Texture2D>();

        public static Texture2D Get(FxTextureRef t) => t.IsFile ? File(t.File) : Get(t.Name);

        static Texture2D File(string file)
        {
            var path = ResourcePaths.Texture(file);
            var tex = Resources.Load<Texture2D>(path);
            if (tex == null)
                throw new FxirException("render.texture", "texture file \"" + file + "\" not found at Resources/" + path + ".png\n" +
                                                          "Run: npm run fx:build (copies effect textures into the Unity package)");
            return tex;
        }

        public static Texture2D Get(string name)
        {
            if (Cache.TryGetValue(name, out var tex) && tex != null) return tex;
            var size = ProceduralTextures.Size(name);
            var hard = ProceduralTextures.IsHardMask(name);
            tex = new Texture2D(size, size, TextureFormat.RGBA32, hard, true)
            {
                name = "tavlei_fx_" + name,
                filterMode = hard ? FilterMode.Trilinear : FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp,
                // the web's level (spec textureAnisotropy): hard masks anisotropic, so a ground ring seen at a grazing
                // angle keeps its hard edge; soft textures 1. Quality "Forced On" would override the soft ones.
                anisoLevel = ProceduralTextures.Anisotropy(name),
                hideFlags = HideFlags.DontSave,
            };
            var levels = hard ? ProceduralTextures.Mips(name, size) : new[] { ProceduralTextures.Alpha(name, size) };
            for (var m = 0; m < levels.Length; m++)
            {
                var s = size >> m;
                var alpha = levels[m];
                var px = new Color32[s * s];
                for (var y = 0; y < s; y++)
                    for (var x = 0; x < s; x++)
                        px[(s - 1 - y) * s + x] = new Color32(255, 255, 255, alpha[y * s + x]); // Core rows are y down
                tex.SetPixels32(px, m);
            }
            tex.Apply(false, false);
            Cache[name] = tex;
            return tex;
        }
    }
}
