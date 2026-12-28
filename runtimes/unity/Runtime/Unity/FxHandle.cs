using System;
using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>A playing effect, driven by <see cref="Playback"/> (the lifecycle clock). <see cref="Step"/> follows the
    /// stepping protocol: anchors move to their position at the step's start time, emitters start / stop by phase, the
    /// particles advance by dt, then the clock advances and the step's events are dispatched.</summary>
    public sealed class FxHandle
    {
        static readonly string[] Kinds = { "phase", "hit", "hitstop", "shake", "done" };

        readonly FxirEffect fx;
        ((double x, double y, double z) from, (double x, double y, double z) to) lastAt;
        Playback play;
        readonly ParticleSystem[] systems;
        readonly bool[] withChildren;
        // Spawning as three.quarks counts it (Core Emission); Unity's emission module stays off while a handle drives.
        readonly Emission[] emission;
        // Emitter position (Unity world) at its last spawn step: one step's rate particles spread back along the path.
        readonly Vector3?[] lastSpawnAt;
        // Colour / size over lifetime one step late, as three.quarks evaluates them (Core OverLife).
        readonly Modules.LifeValues[] lifeValues;
        // Particle draw order as three.quarks keeps it (Core DrawOrder); null where Unity's order draws the same.
        readonly Modules.ParticleDrawOrder[] drawOrder;
        // Death sub emitters fired for every particle that ends (Modules.DeathTriggers); null without death sub emitters.
        readonly Modules.DeathTriggers[] deaths;
        readonly Light[] lights;
        readonly Renderer[] renderers;
        readonly List<(string kind, Action<FxEvent> cb)> listeners = new List<(string, Action<FxEvent>)>();
        Targets targets;
        ParticleSystem.Particle[] particles;

        /// <summary>Root object of the effect. Destroy it to remove the effect.</summary>
        public GameObject GameObject { get; }

        /// <summary>Where the target was at the last step (Unity world). For a hit event: where it landed.</summary>
        public Vector3 TargetPosition => lastAt.to.V();

        /// <summary>Steps taken. Inside an event callback: the step the event came out of (0 for the start events).</summary>
        public int Steps { get; private set; }

        /// <summary>One-shot: past its duration. Loop / compound: after <see cref="Stop"/> and the outro.</summary>
        public bool Done => play.Done;

        internal FxHandle(FxirEffect fx, GameObject root, Vector3 from, Vector3 to)
        {
            this.fx = fx;
            GameObject = root;
            play = new Playback(fx);
            targets = new Targets(fx, () => from.D(), () => to.D());
            var n = fx.Emitters.Count;
            systems = new ParticleSystem[n];
            withChildren = new bool[n];
            var byName = new Dictionary<string, ParticleSystem>();
            foreach (var ps in root.GetComponentsInChildren<ParticleSystem>(true)) byName[ps.name] = ps;
            emission = new Emission[n];
            lastSpawnAt = new Vector3?[n];
            lifeValues = new Modules.LifeValues[n];
            drawOrder = new Modules.ParticleDrawOrder[n];
            deaths = new Modules.DeathTriggers[n];
            for (var i = 0; i < n; i++)
            {
                systems[i] = byName[fx.Emitters[i].Id];
                withChildren[i] = Modules.SubEmitters.HasSubs(fx.Emitters[i]);
                lifeValues[i] = Modules.LifeValues.TakeOver(systems[i], fx.Emitters[i]);
                drawOrder[i] = Modules.ParticleDrawOrder.For(systems[i], fx.Emitters[i]);
                deaths[i] = Modules.DeathTriggers.For(systems[i], fx.Emitters[i]);
                if (!fx.Emitters[i].Sub)
                {
                    emission[i] = new Emission(fx.Emitters[i], systems[i].main.duration);
                    SetEmission(systems[i], false);
                }
            }
            renderers = root.GetComponentsInChildren<ParticleSystemRenderer>(true);
            lights = new Light[fx.Lights.Count];
            for (var i = 0; i < lights.Length; i++) lights[i] = Modules.Lights.Find(root.transform, fx.Lights[i]);
            lastAt = targets.Read();
            PlaceAnchors(lastAt);
        }

        /// <summary>Starts the effect over for a pooled handle: new clock, new targets, no listeners, particles cleared.</summary>
        internal void Reuse(Vector3 from, Vector3 to)
        {
            listeners.Clear();
            play = new Playback(fx);
            Steps = 0;
            targets = new Targets(fx, () => from.D(), () => to.D());
            for (var i = 0; i < systems.Length; i++)
            {
                systems[i].Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
                if (emission[i] != null) emission[i] = new Emission(fx.Emitters[i], systems[i].main.duration);
                lastSpawnAt[i] = null;
            }
            lastAt = targets.Read();
            PlaceAnchors(lastAt);
            UpdateLights(lastAt);
        }

        /// <summary>Calls <paramref name="cb"/> for each event of a kind: phase | phase:&lt;name&gt; | hit | hitstop | shake | done.</summary>
        public FxHandle On(string kind, Action<FxEvent> cb)
        {
            if (Array.IndexOf(Kinds, kind) < 0 && !(kind != null && kind.StartsWith("phase:")))
                throw new ArgumentException("unknown event kind \"" + kind + "\", expected phase | phase:<name> | hit | hitstop | shake | done");
            listeners.Add((kind, cb));
            return this;
        }

        public FxHandle OnHit(Action cb) => On("hit", _ => cb());

        /// <summary>Loop / compound: jump to the outro at the next step (no outro: done); live loop particles finish their life
        /// within the outro (<see cref="StopRule"/>). One-shot and repeats: no-op.</summary>
        public void Stop()
        {
            if (!play.Stop()) return;
            var fade = StopRule.Fade(fx);
            var ids = new HashSet<string>(StopRule.Emitters(fx));
            for (var i = 0; i < systems.Length; i++)
            {
                if (!ids.Contains(fx.Emitters[i].Id)) continue;
                var ps = systems[i];
                if (particles == null || particles.Length < ps.main.maxParticles) particles = new ParticleSystem.Particle[ps.main.maxParticles];
                var n = ps.GetParticles(particles);
                for (var j = 0; j < n; j++)
                {
                    var life = (double)particles[j].startLifetime;
                    var (age, next) = StopRule.Particle(life - particles[j].remainingLifetime, life, fade);
                    particles[j].startLifetime = (float)next;
                    particles[j].remainingLifetime = (float)(next - age);
                }
                ps.SetParticles(particles, n);
            }
        }

        /// <summary>Compound: restart the proc phase and its emitters at the next step. Otherwise a no-op.</summary>
        public void Proc() => play.Proc();

        /// <summary>Set the two positions in Unity world coordinates. Only a homing destination
        /// is read again. A destroyed target keeps its last known position.</summary>
        public FxHandle SetTargets(Func<Vector3> from, Func<Vector3> to)
        {
            targets = new Targets(fx, () => from().D(), () => to().D());
            return this;
        }

        public void Step(float dt)
        {
            // the clock, emission and over-life values count the step as the web does: 1/60, not 1f/60f widened
            var step = StepTime.Exact(dt);
            if (Steps == 0) Dispatch(play.StartEvents);
            var at = targets.Read();
            lastAt = at;
            PlaceAnchors(at);
            var actions = play.BeginStep();
            for (var i = 0; i < systems.Length; i++)
            {
                var ps = systems[i];
                switch (actions[i])
                {
                    case EmitterAction.Restart:
                        // restart: clears and reseeds (randomSeed); emission time starts over (bursts at phase start)
                        ps.Simulate(0f, withChildren[i], true, false);
                        emission[i].Restart();
                        lastSpawnAt[i] = null; // the path of this phase starts here
                        Spawn(i, emission[i].Step(step, Free(ps)));
                        deaths[i]?.Before();
                        ps.Simulate(dt, withChildren[i], false, false);
                        break;
                    case EmitterAction.EmissionOff:
                        // phase over: no new particles, live ones finish their lifetime
                        deaths[i]?.Before();
                        ps.Simulate(dt, withChildren[i], false, false);
                        break;
                    case EmitterAction.Simulate:
                        if (emission[i] != null && play.Emitting(i)) Spawn(i, emission[i].Step(step, Free(ps)));
                        deaths[i]?.Before();
                        ps.Simulate(dt, withChildren[i], false, false);
                        break;
                }
            }
            for (var i = 0; i < systems.Length; i++)
                if (fx.Emitters[i].Collision != null) particles = Modules.Collision.KeepAboveGround(systems[i], fx.Emitters[i], particles);
            for (var i = 0; i < systems.Length; i++) particles = lifeValues[i].Apply(step, particles);
            var fired = false;
            for (var i = 0; i < systems.Length; i++)
                if (deaths[i] != null)
                {
                    particles = deaths[i].After(particles);
                    fired |= deaths[i].Fired;
                }
            // death sub particles are born after this step's over-life values were written, and Unity's colour / size
            // modules are off while the handle drives: without their values now they draw one frame at the start colour
            // (white x intensity, alpha 1). Apply is idempotent for the sub's older particles.
            if (fired)
                for (var i = 0; i < systems.Length; i++)
                    if (fx.Emitters[i].Sub) particles = lifeValues[i].Apply(step, particles);
            for (var i = 0; i < systems.Length; i++)
                if (drawOrder[i] != null) particles = drawOrder[i].Apply(particles);
            var events = play.Advance(step);
            Steps++;
            foreach (var r in renderers) FxMaterials.SetTime(r, (float)play.Time); // noise / distortion scroll
            UpdateLights(at);
            Dispatch(events);
        }

        /// <summary>New particles at the start of the step, before the system advances (they age dt in it, as on the web). A
        /// world-space system spreads the step's rate particles back along the emitter's path since its last spawn step
        /// (<see cref="Emission.SpawnSpread"/>; the web's spawn-spread.ts), so a fast emitter does not stack them on one
        /// point. Bursts (after the rate particles in the count) and local-space systems are not spread.</summary>
        void Spawn(int i, int count)
        {
            var ps = systems[i];
            var at = ps.transform.position;
            var prev = lastSpawnAt[i];
            lastSpawnAt[i] = at;
            if (count <= 0) return;
            var before = ps.particleCount;
            ps.Emit(count);
            particles = Modules.SpawnRadius.Apply(ps, fx.Emitters[i].Shape, before, particles); // the point speed quarks draws
            var n = Math.Min(emission[i].LastRate, ps.particleCount - before);
            if (n < 2 || prev == null || ps.main.simulationSpace != ParticleSystemSimulationSpace.World) return;
            var back = prev.Value - at;
            if (back == Vector3.zero) return;
            if (particles == null || particles.Length < ps.main.maxParticles) particles = new ParticleSystem.Particle[ps.main.maxParticles];
            var live = ps.GetParticles(particles);
            for (var k = 0; k < n; k++)
                particles[before + k].position += back * (float)Emission.SpawnSpread(k, n);
            ps.SetParticles(particles, live);
        }

        /// <summary>Slots under the system's cap: maxParticles minus the live particles.</summary>
        static int Free(ParticleSystem ps) => ps.main.maxParticles - ps.particleCount;

        static void SetEmission(ParticleSystem ps, bool on)
        {
            var em = ps.emission;
            em.enabled = on;
        }

        Vector3 Anchor(string anchor, ((double, double, double) from, (double, double, double) to) at) =>
            Tavlei.Fx.Core.Motion.AnchorPosition(fx, anchor, at.from, at.to, play.Time).V();

        void PlaceAnchors(((double x, double y, double z) from, (double x, double y, double z) to) at)
        {
            Quaternion? aim = null;
            for (var i = 0; i < systems.Length; i++)
            {
                var em = fx.Emitters[i];
                if (em.Sub) continue; // rides on its parent
                var t = systems[i].transform;
                t.localPosition = Anchor(em.Anchor, at);
                if (!em.Aim && em.Rotation3dOverPhase == null && em.OffsetOverPhase == null) continue;
                if (em.Aim && aim == null)
                {
                    // Core yaw is in FXIR (three.js) axes; Unity flips z, which negates a Y rotation.
                    var a = Aim.YawRadians(Coords.ToUnity(at.from), Coords.ToUnity(at.to));
                    aim = Quaternion.Euler(0f, -(float)(a * Mathf.Rad2Deg), 0f);
                }
                var rotation = em.Aim ? aim.Value : Quaternion.identity;
                // The pivot follows the heading, independently of the mesh's own spin.
                if (em.OffsetOverPhase != null)
                    t.localPosition += rotation * Coords.ToUnity(play.EmitterOffset(i)).V();
                if (em.Rotation3dOverPhase != null)
                {
                    var v = play.MeshRotation(i);
                    // Reflect FXIR across Z and compose XYZ directly. Avoid
                    // allocating rotation matrices for every particle-system step.
                    rotation *= Quaternion.AngleAxis(-(float)v.x, Vector3.right)
                              * Quaternion.AngleAxis(-(float)v.y, Vector3.up)
                              * Quaternion.AngleAxis((float)v.z, Vector3.forward);
                }
                t.localRotation = rotation;
            }
        }

        void UpdateLights(((double, double, double) from, (double, double, double) to) at)
        {
            for (var i = 0; i < lights.Length; i++)
            {
                var l = fx.Lights[i];
                lights[i].transform.localPosition = Anchor(l.Anchor, at);
                Modules.Lights.Apply(lights[i], play.LightIntensity(l));
            }
        }

        void Dispatch(IReadOnlyList<FxEvent> events)
        {
            foreach (var e in events)
            {
                var kind = Kinds[(int)e.Kind];
                var name = e.ToString();
                foreach (var (k, cb) in listeners.ToArray())
                    if (k == kind || k == name) cb(e);
            }
        }
    }
}
