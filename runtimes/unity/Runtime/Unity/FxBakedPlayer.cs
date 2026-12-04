using System;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>Put on a baked effect prefab (Effect Browser, "Bake to prefab"). Replays the effect's clock over the prefab's own
    /// ParticleSystems and raises the same events as <see cref="FxHandle"/>: phase, hit, hitstop, shake, done. It steps with
    /// <c>Time.deltaTime</c> in <c>Update</c> when <see cref="autoPlay"/> is on; call <see cref="Step"/> yourself to step by hand.</summary>
    public sealed class FxBakedPlayer : MonoBehaviour
    {
        [SerializeField, HideInInspector] string fxJson;
        [SerializeField, HideInInspector] string element;
        /// <summary>Start in <c>Start</c> and step in <c>Update</c>.</summary>
        public bool autoPlay = true;
        /// <summary>Source and target of the replay (world positions). Guess: 3 m along +Z when the effect travels.</summary>
        public Vector3 from = Vector3.zero;
        public Vector3 to = new Vector3(0f, 0f, 3f);

        FxirEffect fx;
        FxHandle handle;

        /// <summary>Raised for every event of the effect; the same ones <see cref="FxHandle.On"/> offers.</summary>
        public event Action<FxEvent> Raised;

        public string Element => element;
        public FxHandle Handle => handle;
        public bool Done => handle != null && handle.Done;

        /// <summary>Editor use: records the FXIR text and the element this prefab was baked for.</summary>
        public void Bind(string json, string elementName)
        {
            fxJson = json;
            element = elementName;
            fx = null;
        }

        void Start()
        {
            if (autoPlay) Play();
        }

        /// <summary>Starts over at <see cref="from"/> / <see cref="to"/>.</summary>
        public void Play() => Play(from, to);

        public void Play(Vector3 fromAt, Vector3 toAt)
        {
            if (fx == null)
            {
                if (string.IsNullOrEmpty(fxJson))
                    throw new InvalidOperationException("FxBakedPlayer on \"" + name + "\" has no effect\nBake the prefab with Window > Tavlei FX > Effect Browser");
                fx = FxirParser.Parse(fxJson);
            }
            if (handle == null) handle = new FxHandle(fx, gameObject, fromAt, toAt);
            else handle.Reuse(fromAt, toAt); // clears the listeners
            foreach (var kind in new[] { "phase", "hit", "hitstop", "shake", "done" }) handle.On(kind, e => Raised?.Invoke(e));
        }

        /// <summary>Steps the replay by <paramref name="dt"/> seconds (starts it first when it has not started).</summary>
        public void Step(float dt)
        {
            if (handle == null) Play();
            handle.Step(dt);
        }

        /// <summary>Loop / compound effects: jump to the outro.</summary>
        public void Stop() => handle?.Stop();

        void Update()
        {
            if (autoPlay && handle != null && !handle.Done) handle.Step(Time.deltaTime);
        }
    }
}
