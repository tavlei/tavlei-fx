using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>Particle textures. Procedural ones (white RGB, alpha from <see cref="ProceduralTextures"/>) are built once per
    /// name, same size and filtering as the web runtime (64 px, bilinear, no mipmaps). File textures load from
    /// Resources/TavleiFx/Textures, where <c>npm run fx:build</c> copies them.</summary>
    public static class FxTextures
    {
        public const int Size = 64;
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
            var alpha = ProceduralTextures.Alpha(name, Size);
            tex = new Texture2D(Size, Size, TextureFormat.RGBA32, false, true)
            {
                name = "tavlei_fx_" + name,
                filterMode = FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp,
                hideFlags = HideFlags.DontSave,
            };
            var px = new Color32[Size * Size];
            for (var y = 0; y < Size; y++)
                for (var x = 0; x < Size; x++)
                    px[(Size - 1 - y) * Size + x] = new Color32(255, 255, 255, alpha[y * Size + x]); // Core rows are y down
            tex.SetPixels32(px);
            tex.Apply(false, false);
            Cache[name] = tex;
            return tex;
        }
    }
}
