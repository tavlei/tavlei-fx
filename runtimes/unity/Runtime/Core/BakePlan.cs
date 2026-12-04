using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    /// <summary>Where "Bake to prefab" writes: everything for one (effect, style, element) under
    /// <c>Assets/TavleiFx/Baked/&lt;role&gt;_&lt;variant&gt;_&lt;style&gt;_&lt;element&gt;/</c>. Pure paths, no Unity.</summary>
    public static class BakePlan
    {
        public const string Root = "Assets/TavleiFx/Baked";

        /// <summary>The folder of one bake, no trailing slash: "projectile/orb", "toon", "fire" → ".../projectile_orb_toon_fire".</summary>
        public static string Folder(string id, string style, string element)
        {
            Check(id, style, element);
            return Root + "/" + id.Replace('/', '_') + "_" + style + "_" + element;
        }

        /// <summary>The prefab path and the folders its generated assets go into (meshes, materials, textures).</summary>
        public static (string prefabPath, string[] assetPaths) For(string id, string style, string element)
        {
            var dir = Folder(id, style, element);
            return (dir + "/" + id.Replace('/', '_') + ".prefab", new[] { dir + "/Meshes", dir + "/Materials", dir + "/Textures" });
        }

        public static string MeshPath(string id, string style, string element, string name) =>
            Folder(id, style, element) + "/Meshes/" + Safe(name) + ".asset";

        public static string MaterialPath(string id, string style, string element, string name) =>
            Folder(id, style, element) + "/Materials/" + Safe(name) + ".mat";

        public static string TexturePath(string id, string style, string element, string name) =>
            Folder(id, style, element) + "/Textures/" + Safe(name) + ".asset";

        /// <summary>File-name safe: letters, digits, '_' and '-' stay; everything else becomes '_'.</summary>
        public static string Safe(string name)
        {
            var sb = new System.Text.StringBuilder();
            foreach (var c in name) sb.Append(char.IsLetterOrDigit(c) || c == '_' || c == '-' ? c : '_');
            return sb.ToString();
        }

        private static void Check(string id, string style, string element)
        {
            if (string.IsNullOrEmpty(id) || id.IndexOf('/') <= 0 || id.IndexOf('/') == id.Length - 1)
                throw new FxirException("id", "bake needs an effect id \"role/variant\", got \"" + id + "\"\nUse e.g. \"projectile/orb\"");
            if (string.IsNullOrEmpty(style)) throw new FxirException("style", "bake needs a style\nUse e.g. \"toon\"");
            if (string.IsNullOrEmpty(element)) throw new FxirException("element", "bake needs an element\nUse e.g. \"fire\"");
        }
    }
}
