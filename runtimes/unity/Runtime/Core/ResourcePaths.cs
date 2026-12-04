namespace Tavlei.Fx.Core
{
    /// <summary>Where `npm run fx:build` copies effect files inside an engine package's resources
    /// (Unity: Runtime/Resources/TavleiFx; names without the last extension, as Resources.Load wants them).</summary>
    public static class ResourcePaths
    {
        private static string Strip(string file, string dir, string ext)
        {
            var f = file.Replace('\\', '/');
            if (f.StartsWith(dir + "/")) f = f.Substring(dir.Length + 1);
            if (f.EndsWith(ext)) f = f.Substring(0, f.Length - ext.Length);
            return f;
        }

        /// <summary>"projectile/orb", "toon" → "TavleiFx/Effects/projectile/orb/toon.fx" (the asset is toon.fx.json).</summary>
        public static string Effect(string id, string style) => "TavleiFx/Effects/" + id + "/" + style + ".fx";

        /// <summary>"textures/fire/x.png" or "fire/x" → "TavleiFx/Textures/fire/x".</summary>
        public static string Texture(string file) => "TavleiFx/Textures/" + Strip(file, "textures", ".png");

        /// <summary>"meshes/blade.mesh.json" or "blade" → "TavleiFx/Meshes/blade.mesh" (the asset is blade.mesh.json).</summary>
        public static string Mesh(string file) => "TavleiFx/Meshes/" + Strip(file, "meshes", ".mesh.json") + ".mesh";
    }
}
