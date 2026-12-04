using System;
using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>A playing effect. <see cref="Step"/> follows the stepping protocol: anchors move to their position at the
    /// step's start time, then the particles advance by dt. Same rules as runtimes/web/src/effect.ts.</summary>
    public sealed class FxHandle
    {
        const double Eps = 1e-9;
        readonly FxirEffect fx;
        readonly (double, double, double) from, to;
        readonly ParticleSystem[] systems;
        readonly FxirPhase[] phases;
        readonly bool[] started, entered;
        readonly double? hitAt;
        readonly List<Action> hitCallbacks = new List<Action>();
        double time;
        bool hitFired;

        /// <summary>Root object of the effect (one child per emitter). Destroy it to remove the effect.</summary>
        public GameObject GameObject { get; }

        internal FxHandle(FxirEffect fx, GameObject root, Vector3 from, Vector3 to)
        {
            this.fx = fx;
            GameObject = root;
            this.from = (from.x, from.y, from.z);
            this.to = (to.x, to.y, to.z);
            hitAt = Timeline.HitTime(fx);
            var n = fx.Emitters.Count;
            systems = new ParticleSystem[n];
            phases = new FxirPhase[n];
            started = new bool[n];
            entered = new bool[n];
            for (var i = 0; i < n; i++)
            {
                systems[i] = root.transform.GetChild(i).GetComponent<ParticleSystem>();
                var name = fx.Emitters[i].Phase;
                phases[i] = fx.Phases.Find(p => p.Name == name);
            }
            PlaceAnchors(0);
        }

        public FxHandle OnHit(Action cb)
        {
            hitCallbacks.Add(cb);
            return this;
        }

        public bool Done => time >= fx.Duration - Eps;

        public void Step(float dt)
        {
            var t = time;
            PlaceAnchors(t);
            for (var i = 0; i < systems.Length; i++)
            {
                var ps = systems[i];
                var ph = phases[i];
                var active = ph != null && t >= ph.Start - Eps && t < ph.End - Eps;
                if (active && !entered[i])
                {
                    entered[i] = true;
                    var em = ps.emission;
                    em.enabled = true;
                    // restart: clears, reseeds (randomSeed) and emits from emission time 0 (bursts at phase start)
                    ps.Simulate(dt, false, true, false);
                    started[i] = true;
                    continue;
                }
                if (!active && entered[i])
                {
                    entered[i] = false;
                    var em = ps.emission;
                    em.enabled = false; // phase over: no new particles, live ones finish their lifetime
                }
                if (started[i]) ps.Simulate(dt, false, false, false);
            }
            time = t + dt;
            if (!hitFired && hitAt.HasValue && time >= hitAt.Value - Eps)
            {
                hitFired = true;
                foreach (var cb in hitCallbacks) cb();
            }
        }

        void PlaceAnchors(double t)
        {
            for (var i = 0; i < systems.Length; i++)
            {
                var p = Tavlei.Fx.Core.Motion.AnchorPosition(fx, fx.Emitters[i].Anchor, from, to, t);
                systems[i].transform.localPosition = new Vector3((float)p.x, (float)p.y, (float)p.z);
            }
        }
    }
}
