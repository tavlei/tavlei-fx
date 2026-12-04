using System;
using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>Steps every playing effect with <c>Time.deltaTime</c> in <c>Update</c>; created on the first <see cref="Fx"/> call
    /// (hidden, <c>DontDestroyOnLoad</c>). Also owns what the pure Core provides: the effect registry, the handle pool, the status
    /// book and the camera shake mixer. <see cref="Step"/>, <see cref="UseSource"/> and <see cref="Shutdown"/> are for tests and custom loops.</summary>
    public sealed class FxDriver : MonoBehaviour
    {
        /// <summary>Handles kept per effect, element and style. Guess (same as the web runtime and Core's FxPool tests); past it new ones are made and extras destroyed.</summary>
        const int PoolRetain = 8;
        /// <summary>Only "toon" is authored for stage 1; Resources cannot be listed, so the registry assumes it for every id in <see cref="FxIds.All"/>.
        /// When a second style ships (T19) the publisher has to list styles per id.</summary>
        const string AuthoredStyle = "toon";

        static FxDriver instance;
        static Func<FxRegistry> source;

        FxRegistry registry;
        readonly FxPool<FxHandle> pool = new FxPool<FxHandle>(PoolRetain);
        readonly StatusBook<Component> book = new StatusBook<Component>();
        readonly ShakeMixer shakes = new ShakeMixer();
        readonly List<FxRun> runs = new List<FxRun>();
        readonly List<FxRun> scratch = new List<FxRun>();
        readonly List<FxStatus> statuses = new List<FxStatus>();
        Vector3 shakeApplied;
        Camera shakeCamera;

        // ---- test and custom-loop hooks -------------------------------------------------------------------------

        /// <summary>Steps every effect by <paramref name="dt"/> seconds. <c>Update</c> calls it with <c>Time.deltaTime</c>; call it yourself to step by hand.</summary>
        public static void Step(float dt)
        {
            if (instance != null) instance.StepAll(dt);
        }

        /// <summary>Replaces where effects come from: <paramref name="keys"/> are "role/variant/style", <paramref name="loadJson"/> returns the FXIR text of a key.
        /// Call <see cref="Shutdown"/> first when effects already played.</summary>
        public static void UseSource(IReadOnlyList<string> keys, Func<string, string> loadJson)
        {
            source = () => new FxRegistry(keys, loadJson);
            if (instance != null) instance.registry = null;
        }

        /// <summary>Destroys the driver and every effect it made, and goes back to the packaged effects.</summary>
        public static void Shutdown()
        {
            source = null;
            if (instance == null) return;
            var d = instance;
            instance = null;
            foreach (var r in d.runs) Kill(r.Handle.GameObject);
            d.runs.Clear();
            if (d.shakeCamera != null) d.shakeCamera.transform.localPosition -= d.shakeApplied;
            Kill(d.gameObject);
        }

        /// <summary>The effects the runtime plays (packaged, or the source set by <see cref="UseSource"/>), for editor tools. Does not create the driver.</summary>
        public static FxRegistry CurrentRegistry() => instance != null ? instance.Registry : (source != null ? source() : Packaged());

        /// <summary>Effects currently playing.</summary>
        public static int ActiveCount => instance == null ? 0 : instance.runs.Count;

        /// <summary>Finished handles waiting in the pool for this effect (element null: its default, style null: the default style).</summary>
        public static int PooledCount(string id, string element = null, string style = null)
        {
            if (instance == null) return 0;
            var r = EffectRef.Parse(id);
            var fx = instance.Registry.Get(r.Id, style ?? Fx.StyleOrNull);
            return instance.pool.Retained(KeyOf(r.Id, fx, element ?? r.Element ?? fx.DefaultElement));
        }

        // ---- creation ---------------------------------------------------------------------------------------------

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
        static void ResetStatics()
        {
            instance = null;
            source = null;
        }

        internal static FxDriver Get()
        {
            if (instance != null) return instance;
            var go = new GameObject("TavleiFx.Driver") { hideFlags = HideFlags.HideAndDontSave };
            if (Application.isPlaying) DontDestroyOnLoad(go);
            instance = go.AddComponent<FxDriver>();
            return instance;
        }

        FxRegistry Registry => registry ?? (registry = source != null ? source() : Packaged());

        static FxRegistry Packaged()
        {
            var keys = new List<string>();
            foreach (var id in FxIds.All) keys.Add(id + "/" + AuthoredStyle);
            return new FxRegistry(keys, key =>
            {
                var id = key.Substring(0, key.LastIndexOf('/'));
                var asset = Resources.Load<TextAsset>(ResourcePaths.Effect(id));
                if (asset == null)
                    throw new InvalidOperationException("effect file TavleiFx/Effects/" + id + ".fx.json is missing from the package\n" +
                                                        "Run npm run fx:build in the tavlei-fx repo, or reinstall com.tavlei.fx");
                return asset.text;
            });
        }

        static string KeyOf(string id, FxirEffect fx, string element) => id + "|" + fx.Style + "|" + element;

        static void Kill(GameObject go)
        {
            if (go == null) return;
            if (Application.isPlaying) Destroy(go);
            else DestroyImmediate(go);
        }

        void Update() => StepAll(Time.deltaTime);

        // ---- the three calls --------------------------------------------------------------------------------------

        /// <summary>A pooled handle for the effect, started at <paramref name="from"/> / <paramref name="to"/> (world positions, or local to <paramref name="parent"/>).</summary>
        FxRun Start(string idOrShort, string element, string style, Vector3 from, Vector3 to, Transform parent)
        {
            var r = EffectRef.Parse(idOrShort);
            var fx = Registry.Get(r.Id, style ?? Fx.StyleOrNull);
            var el = element ?? r.Element ?? fx.DefaultElement;
            var key = KeyOf(r.Id, fx, el);
            FxHandle h;
            var fresh = false;
            while (true)
            {
                h = pool.Rent(key, () => { fresh = true; return FxPlayer.Play(fx, from, to, el); });
                if (h.GameObject != null) break;
                pool.Discard(key, h); // destroyed while it waited (should not happen: pooled roots live under the driver)
                fresh = false;
            }
            if (!fresh) h.Reuse(from, to);
            var root = h.GameObject.transform;
            root.SetParent(parent != null ? parent : transform, false);
            h.GameObject.SetActive(true);
            var run = new FxRun { Handle = h, Fx = fx, Id = r.Id, Element = el, PoolKey = key };
            h.On("hitstop", e => Fx.RaiseHitstop((float)e.Seconds));
            h.On("shake", e =>
            {
                if (Fx.ShakeCamera != null) shakes.Add(fx.Feel.Shakes[e.Index], fx.Seed + e.Index); // seed: guess, effect seed + shake index
            });
            runs.Add(run);
            return run;
        }

        internal FxPlay Play(string id, string element, string style, Transform fromT, Transform toT, Vector3 from, Vector3 to)
        {
            if (fromT != null || toT != null)
            {
                from = fromT != null ? fromT.position : toT.position;
                to = toT != null ? toT.position : from;
            }
            var run = Start(id, element, style, from, to, null);
            if (fromT != null || toT != null) // live reads; a destroyed Transform throws and Targets keeps its last position
            {
                var f = fromT;
                var t = toT;
                var lastFrom = from;
                var lastTo = to;
                run.Handle.SetTargets(
                    () => f != null ? (lastFrom = f.position) : lastFrom,
                    () => t != null ? (lastTo = t.position) : lastTo);
            }
            return new FxPlay(run);
        }

        internal FxLoop Loop(string id, string element, string style, Transform parent, Vector3 position)
        {
            // at a world position: from = to = position; under a parent: local zero, the root rides on the parent
            return new FxLoop(Start(id, element, style, position, position, parent));
        }

        internal FxStatus Status(Component target, string id, float seconds, string element, string style)
        {
            if (target == null)
                throw new ArgumentException("Fx.Status target is null or was destroyed\nPass a live Component (for example the unit's Transform)");
            var existing = statuses.Find(s => ReferenceEquals(s.Target, target) && s.Id == EffectRef.Parse(id).Id);
            if (existing != null)
            {
                book.Apply(target, existing.Id, seconds);
                existing.Run.Handle.Proc();
                return existing;
            }
            var run = Start(id, element, style, Vector3.zero, Vector3.zero, target.transform);
            var status = new FxStatus(run, target, run.Id);
            run.Status = status;
            book.Apply(target, run.Id, seconds);
            statuses.Add(status);
            return status;
        }

        internal static void RemoveStatus(FxStatus s)
        {
            if (instance == null) return;
            instance.book.Remove(s.Target, s.Id);
            instance.statuses.Remove(s);
            if (!s.Run.Released) s.Run.Handle.Stop();
        }

        internal static float RemainingOf(FxStatus s) => instance == null ? 0f : (float)instance.book.Remaining(s.Target, s.Id);

        // ---- stepping ---------------------------------------------------------------------------------------------

        void StepAll(float dt)
        {
            // statuses: time out (their outro plays), or their unit is gone (they end silently)
            foreach (var (target, id) in book.Tick(dt))
            {
                var s = statuses.Find(x => ReferenceEquals(x.Target, target) && x.Id == id);
                if (s == null) continue;
                statuses.Remove(s);
                if (!s.Run.Released) s.Run.Handle.Stop();
            }
            foreach (var s in statuses.ToArray())
            {
                if (s.Target != null) continue;
                book.Remove(s.Target, s.Id);
                statuses.Remove(s);
                Drop(s.Run);
            }

            scratch.Clear();
            scratch.AddRange(runs);
            foreach (var run in scratch)
            {
                if (run.Released) continue;
                if (run.Handle.GameObject == null) { Drop(run); continue; } // the parent (or the scene) was destroyed
                try { run.Handle.Step(dt); }
                catch (Exception e) { Debug.LogException(e); }
                if (!run.Released && run.Handle.GameObject != null && run.Handle.Done) Release(run);
            }
            ApplyShake(dt);
        }

        /// <summary>The effect finished: its handle goes back to the pool (over the cap it is destroyed).</summary>
        void Release(FxRun run)
        {
            runs.Remove(run);
            run.Released = true;
            if (run.Status != null) { book.Remove(run.Status.Target, run.Status.Id); statuses.Remove(run.Status); }
            var go = run.Handle.GameObject;
            go.SetActive(false);
            go.transform.SetParent(transform, false);
            if (!pool.Return(run.PoolKey, run.Handle)) Kill(go);
        }

        /// <summary>The effect is gone without finishing (its objects were destroyed): nothing is pooled, no more events.</summary>
        void Drop(FxRun run)
        {
            runs.Remove(run);
            run.Released = true;
            pool.Discard(run.PoolKey, run.Handle);
            if (run.Status != null) { book.Remove(run.Status.Target, run.Status.Id); statuses.Remove(run.Status); }
            Kill(run.Handle.GameObject);
        }

        void ApplyShake(float dt)
        {
            var cam = Fx.ShakeCamera;
            if (cam != shakeCamera)
            {
                if (shakeCamera != null) shakeCamera.transform.localPosition -= shakeApplied;
                shakeApplied = Vector3.zero;
                shakeCamera = cam;
            }
            var o = shakes.Next(dt);
            if (cam == null) return;
            var next = new Vector3((float)o.x, (float)o.y, 0f);
            cam.transform.localPosition += next - shakeApplied;
            shakeApplied = next;
        }
    }
}
