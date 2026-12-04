using System.Collections.Generic;
using System.Globalization;
using Tavlei.Fx.Core;
using UnityEngine;
using UnityEngine.Rendering;

namespace Tavlei.Fx
{
    /// <summary>Particle meshes: procedural (<see cref="Meshes.Procedural"/>) or <c>.mesh.json</c> files copied by
    /// <c>npm run fx:build</c> into Resources/TavleiFx/Meshes. Built once per definition.</summary>
    public static class FxMeshes
    {
        static readonly Dictionary<string, Mesh> Cache = new Dictionary<string, Mesh>();

        public static Mesh Get(FxMeshRef m)
        {
            var key = Key(m);
            if (Cache.TryGetValue(key, out var mesh) && mesh != null) return mesh;
            var data = m.File != null ? Meshes.FromJson(LoadJson(m.File)) : Meshes.Procedural(m);
            mesh = ToMesh(data, key);
            Cache[key] = mesh;
            return mesh;
        }

        static string LoadJson(string file)
        {
            var path = ResourcePaths.Mesh(file);
            var asset = Resources.Load<TextAsset>(path);
            if (asset == null)
                throw new FxirException("render.mesh", "mesh file \"" + file + "\" not found at Resources/" + path + ".json\n" +
                                                       "Run: npm run fx:build (copies effect meshes into the Unity package)");
            return asset.text;
        }

        static string Key(FxMeshRef m)
        {
            if (m.File != null) return "file:" + m.File;
            var c = CultureInfo.InvariantCulture;
            return string.Join("_", m.Procedural, m.Inner.ToString("R", c), m.Outer.ToString("R", c), m.RadiusBottom.ToString("R", c),
                m.RadiusTop.ToString("R", c), m.Height.ToString("R", c), m.Radius.ToString("R", c), m.Width.ToString("R", c),
                m.Arc.ToString("R", c), m.Segments.ToString(c));
        }

        /// <summary>FXIR axes to Unity: z flipped, so every triangle's winding is reversed to keep its front face.</summary>
        public static Mesh ToMesh(MeshData d, string name)
        {
            var n = d.VertexCount;
            var pos = new Vector3[n];
            var nor = new Vector3[n];
            var uv = new Vector2[n];
            for (var i = 0; i < n; i++)
            {
                pos[i] = new Vector3((float)d.Positions[3 * i], (float)d.Positions[3 * i + 1], -(float)d.Positions[3 * i + 2]);
                if (d.Normals.Count == d.Positions.Count)
                    nor[i] = new Vector3((float)d.Normals[3 * i], (float)d.Normals[3 * i + 1], -(float)d.Normals[3 * i + 2]);
                if (d.Uvs.Count == 2 * n) uv[i] = new Vector2((float)d.Uvs[2 * i], (float)d.Uvs[2 * i + 1]);
            }
            var tri = new int[d.Indices.Count];
            for (var i = 0; i + 2 < tri.Length; i += 3)
            {
                tri[i] = d.Indices[i];
                tri[i + 1] = d.Indices[i + 2];
                tri[i + 2] = d.Indices[i + 1];
            }
            var mesh = new Mesh { name = "tavlei_fx_" + name, hideFlags = HideFlags.DontSave };
            if (n > 65535) mesh.indexFormat = IndexFormat.UInt32;
            mesh.vertices = pos;
            mesh.normals = nor;
            mesh.uv = uv;
            mesh.triangles = tri;
            mesh.RecalculateBounds();
            return mesh;
        }
    }
}
