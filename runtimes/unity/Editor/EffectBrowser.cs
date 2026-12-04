using System;
using System.Collections.Generic;
using System.Linq;
using Tavlei.Fx.Core;
using UnityEditor;
using UnityEngine;

namespace Tavlei.Fx.Editor
{
    /// <summary>Window &gt; Tavlei FX &gt; Effect Browser. Thin adapter: the listing and filtering is <see cref="EffectCatalog"/>, the code
    /// line is <see cref="CopyCode"/>, the paths are <see cref="BakePlan"/>. The preview plays in the Scene view, stepped by
    /// <see cref="EditorApplication.update"/> at 1/60 s (the stepping protocol of every runtime).</summary>
    public sealed class EffectBrowser : EditorWindow
    {
        const float Step = 1f / 60f;
        const string All = "(all)";

        List<CatalogEntry> entries = new List<CatalogEntry>();
        CatalogEntry selected;
        readonly CatalogFilter filter = new CatalogFilter();
        string element, style, status = "";
        Vector2 scroll;
        FxHandle preview;
        double lastTime;
        float carry;

        [MenuItem("Window/Tavlei FX/Effect Browser")]
        public static void Open() => GetWindow<EffectBrowser>("Tavlei FX").Show();

        void OnEnable()
        {
            titleContent = new GUIContent("Tavlei FX");
            Reload();
            EditorApplication.update += Tick;
        }

        void OnDisable()
        {
            EditorApplication.update -= Tick;
            StopPreview();
        }

        void Reload()
        {
            var elements = Palettes.Ramps.Keys.OrderBy(k => k, StringComparer.Ordinal).ToList();
            entries = EffectCatalog.Build(FxDriver.CurrentRegistry(), elements);
        }

        void OnGUI()
        {
            DrawFilters();
            var shown = EffectCatalog.Filter(entries, filter);
            scroll = EditorGUILayout.BeginScrollView(scroll);
            foreach (var e in shown)
            {
                var label = e.Id + "   (" + e.Lifecycle + ")";
                if (GUILayout.Toggle(selected == e, label, "Button") && selected != e) Select(e);
            }
            if (shown.Count == 0) EditorGUILayout.HelpBox("No effect matches. Clear a filter.", MessageType.Info);
            EditorGUILayout.EndScrollView();
            DrawActions();
        }

        void DrawFilters()
        {
            EditorGUILayout.BeginHorizontal();
            filter.Text = EditorGUILayout.TextField("Search", filter.Text ?? "");
            if (GUILayout.Button("Reload", GUILayout.Width(60))) Reload();
            EditorGUILayout.EndHorizontal();
            filter.Role = Popup("Role", filter.Role, EffectCatalog.Roles(entries));
            filter.Element = Popup("Element", filter.Element, entries.Count > 0 ? entries[0].Elements : new string[0]);
            filter.Style = Popup("Style", filter.Style, entries.SelectMany(e => e.Styles).Distinct().OrderBy(s => s, StringComparer.Ordinal).ToList());
        }

        static string Popup(string label, string current, IReadOnlyList<string> values)
        {
            var names = new List<string> { All };
            names.AddRange(values);
            var i = Mathf.Max(0, names.IndexOf(current ?? All));
            i = EditorGUILayout.Popup(label, i, names.ToArray());
            return i == 0 ? null : names[i];
        }

        void Select(CatalogEntry e)
        {
            selected = e;
            element = filter.Element ?? e.DefaultElement;
            style = filter.Style != null && e.Styles.Contains(filter.Style) ? filter.Style : FxDriver.CurrentRegistry().DefaultStyle(e.Id);
            StartPreview();
        }

        void DrawActions()
        {
            using (new EditorGUI.DisabledScope(selected == null))
            {
                if (selected != null)
                {
                    element = Popup2("Play as element", element, selected.Elements);
                    style = Popup2("Play as style", style, selected.Styles);
                }
                EditorGUILayout.BeginHorizontal();
                if (GUILayout.Button("Replay")) StartPreview();
                if (GUILayout.Button("Stop")) preview?.Stop();
                if (GUILayout.Button("Copy code") && selected != null)
                {
                    var fx = FxDriver.CurrentRegistry().Get(selected.Id, style);
                    EditorGUIUtility.systemCopyBuffer = CopyCode.For(fx, element, style, FxDriver.CurrentRegistry().DefaultStyle(selected.Id));
                    status = "Copied: " + EditorGUIUtility.systemCopyBuffer;
                }
                if (GUILayout.Button("Bake to prefab") && selected != null) BakeSelected();
                EditorGUILayout.EndHorizontal();
            }
            if (status.Length > 0) EditorGUILayout.HelpBox(status, MessageType.None);
        }

        static string Popup2(string label, string current, IReadOnlyList<string> values)
        {
            var arr = values.ToArray();
            var i = Mathf.Max(0, Array.IndexOf(arr, current));
            return arr.Length == 0 ? current : arr[EditorGUILayout.Popup(label, i, arr)];
        }

        void BakeSelected()
        {
            try
            {
                var prefab = PrefabBaker.Bake(selected.Id, style, element);
                status = "Baked " + AssetDatabase.GetAssetPath(prefab);
                EditorGUIUtility.PingObject(prefab);
            }
            catch (Exception ex)
            {
                status = ex.Message;
                Debug.LogException(ex);
            }
        }

        // ---- Scene view preview -----------------------------------------------------------------------------------------

        void StartPreview()
        {
            StopPreview();
            if (selected == null) return;
            try
            {
                var fx = FxDriver.CurrentRegistry().Get(selected.Id, style);
                var pivot = SceneView.lastActiveSceneView != null ? SceneView.lastActiveSceneView.pivot : Vector3.zero;
                // Guess: 4 m apart along X around the Scene view pivot, so travelling effects have room.
                preview = FxPlayer.Play(fx, pivot + Vector3.left * 2f, pivot + Vector3.right * 2f, element);
                preview.GameObject.hideFlags = HideFlags.HideAndDontSave;
                lastTime = EditorApplication.timeSinceStartup;
                carry = 0f;
                status = "";
            }
            catch (Exception ex)
            {
                status = ex.Message;
            }
        }

        void StopPreview()
        {
            if (preview != null && preview.GameObject != null) DestroyImmediate(preview.GameObject);
            preview = null;
        }

        void Tick()
        {
            if (preview == null) return;
            var now = EditorApplication.timeSinceStartup;
            carry += Mathf.Min((float)(now - lastTime), 0.25f);
            lastTime = now;
            while (carry >= Step && !preview.Done)
            {
                preview.Step(Step);
                carry -= Step;
            }
            if (preview.Done) { StopPreview(); return; }
            SceneView.RepaintAll();
        }
    }
}
