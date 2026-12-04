using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    public enum StatusChange { Started, Extended }

    /// <summary>Running statuses per target and id. Re-apply sets remaining to max(remaining, seconds) (Status.Apply).
    /// Targets compare by reference.</summary>
    public sealed class StatusBook<TTarget> where TTarget : class
    {
        private sealed class Entry
        {
            public TTarget Target;
            public string Id;
            public double Remaining;
        }

        private readonly List<Entry> entries = new List<Entry>();

        private Entry Find(TTarget target, string id) =>
            entries.Find(e => ReferenceEquals(e.Target, target) && e.Id == id);

        public StatusChange Apply(TTarget target, string id, double seconds)
        {
            var e = Find(target, id);
            var (remaining, started) = Status.Apply(e?.Remaining, seconds);
            if (e == null) entries.Add(new Entry { Target = target, Id = id, Remaining = remaining });
            else e.Remaining = remaining;
            return started ? StatusChange.Started : StatusChange.Extended;
        }

        /// <summary>Counts every status down; those that reach zero are removed and returned (the caller stops the loop).</summary>
        public IReadOnlyList<(TTarget target, string id)> Tick(double dt)
        {
            var gone = new List<(TTarget, string)>();
            foreach (var e in entries) e.Remaining = System.Math.Max(0, e.Remaining - dt);
            foreach (var e in entries.FindAll(x => x.Remaining <= 0)) gone.Add((e.Target, e.Id));
            entries.RemoveAll(x => x.Remaining <= 0);
            return gone;
        }

        public void Remove(TTarget target, string id) =>
            entries.RemoveAll(e => ReferenceEquals(e.Target, target) && e.Id == id);

        public double Remaining(TTarget target, string id) => Find(target, id)?.Remaining ?? 0;
    }
}
