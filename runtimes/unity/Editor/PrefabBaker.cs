using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEditor;
using UnityEngine;

namespace Tavlei.Fx.Editor
{
    /// <summary>Turns a runtime-built effect into a plain prefab: meshes, ramp and base textures and materials become assets under
    /// <see cref="BakePlan"/>'s folder, then the prefab, with an <see cref="FxBakedPlayer"/> that replays the clock and raises the same events.</summary>
    public static class PrefabBaker
    {
        /// <summary>Bakes <paramref name="id"/> in <paramref name="style"/> (null: the registry's default) and <paramref name="element"/>
        /// (null: the effect's own). Returns the saved prefab asset. Baking again overwrites the same files.</summary>
        public static GameObject Bake(string id, string style = null, string element = null)
        {
            var registry = FxDriver.CurrentRegistry();
            var fx = registry.Get(id, style);
            style = fx.Style;
            element = element ?? fx.DefaultElement;
            var (prefabPath, folders) = BakePlan.For(id, style, element);
            foreach (var f in folders) EnsureFolder(f);

            var root = FxBuilder.Build(fx, element);
            try
            {
                var saved = new Dictionary<Object, Object>();
                var n = 0;
                foreach (var r in root.GetComponentsInChildren<ParticleSystemRenderer>(true))
                {
                    r.sharedMaterial = SaveMaterial(r.sharedMaterial, id, style, element, saved, ref n);
                    r.trailMaterial = SaveMaterial(r.trailMaterial, id, style, element, saved, ref n);
                    if (r.mesh != null) r.mesh = (Mesh)SaveMesh(r.mesh, id, style, element, saved, ref n);
                }
                var player = root.AddComponent<FxBakedPlayer>();
                player.Bind(registry.Json(id, style), element);
                var prefab = PrefabUtility.SaveAsPrefabAsset(root, prefabPath);
                AssetDatabase.SaveAssets();
                return prefab;
            }
            finally
            {
                Object.DestroyImmediate(root);
            }
        }

        static Material SaveMaterial(Material m, string id, string style, string element, Dictionary<Object, Object> saved, ref int n)
        {
            if (m == null || AssetDatabase.Contains(m)) return m;
            if (saved.TryGetValue(m, out var done)) return (Material)done;
            var copy = new Material(m) { name = "m" + n++ + "_" + m.name };
            copy.hideFlags = HideFlags.None;
            foreach (var prop in copy.GetTexturePropertyNames())
            {
                var t = copy.GetTexture(prop);
                if (t != null && !AssetDatabase.Contains(t)) copy.SetTexture(prop, (Texture)SaveTexture(t, prop, id, style, element, saved, ref n));
            }
            AssetDatabase.CreateAsset(copy, BakePlan.MaterialPath(id, style, element, copy.name));
            saved[m] = copy;
            return copy;
        }

        static Object SaveTexture(Texture t, string prop, string id, string style, string element, Dictionary<Object, Object> saved, ref int n)
        {
            if (saved.TryGetValue(t, out var done)) return done;
            var copy = Object.Instantiate(t);
            copy.name = "t" + n++ + prop;
            copy.hideFlags = HideFlags.None;
            AssetDatabase.CreateAsset(copy, BakePlan.TexturePath(id, style, element, copy.name));
            saved[t] = copy;
            return copy;
        }

        static Object SaveMesh(Mesh mesh, string id, string style, string element, Dictionary<Object, Object> saved, ref int n)
        {
            if (AssetDatabase.Contains(mesh)) return mesh;
            if (saved.TryGetValue(mesh, out var done)) return done;
            var copy = Object.Instantiate(mesh);
            copy.name = "mesh" + n++ + "_" + mesh.name;
            copy.hideFlags = HideFlags.None;
            AssetDatabase.CreateAsset(copy, BakePlan.MeshPath(id, style, element, copy.name));
            saved[mesh] = copy;
            return copy;
        }

        static void EnsureFolder(string path)
        {
            if (AssetDatabase.IsValidFolder(path)) return;
            var cut = path.LastIndexOf('/');
            var parent = path.Substring(0, cut);
            EnsureFolder(parent);
            AssetDatabase.CreateFolder(parent, path.Substring(cut + 1));
        }
    }
}
