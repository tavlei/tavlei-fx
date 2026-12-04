using System;
using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    /// <summary>Keeps up to retainPerKey returned items per key. Renting never hands out an item that is still rented
    /// (gameplay hangs on <c>hit</c>); past the cap it allocates, and extra returns are dropped.</summary>
    public sealed class FxPool<T> where T : class
    {
        private readonly int retain;
        private readonly Dictionary<string, Stack<T>> free = new Dictionary<string, Stack<T>>();
        private readonly Dictionary<string, HashSet<T>> rented = new Dictionary<string, HashSet<T>>();

        /// <summary>retainPerKey: 8 (guess).</summary>
        public FxPool(int retainPerKey)
        {
            retain = retainPerKey;
        }

        public T Rent(string key, Func<T> create)
        {
            if (!free.TryGetValue(key, out var s)) free[key] = s = new Stack<T>();
            var item = s.Count > 0 ? s.Pop() : create();
            if (!rented.TryGetValue(key, out var r)) rented[key] = r = new HashSet<T>(ReferenceComparer.Instance);
            r.Add(item);
            return item;
        }

        public void Return(string key, T item)
        {
            if (!rented.TryGetValue(key, out var r) || !r.Remove(item)) return; // not rented here: ignore (no double queue)
            if (!free.TryGetValue(key, out var s)) free[key] = s = new Stack<T>();
            if (s.Count < retain) s.Push(item);
        }

        public int Retained(string key) => free.TryGetValue(key, out var s) ? s.Count : 0;

        private sealed class ReferenceComparer : IEqualityComparer<T>
        {
            public static readonly ReferenceComparer Instance = new ReferenceComparer();
            public bool Equals(T a, T b) => ReferenceEquals(a, b);
            public int GetHashCode(T o) => System.Runtime.CompilerServices.RuntimeHelpers.GetHashCode(o);
        }
    }
}
