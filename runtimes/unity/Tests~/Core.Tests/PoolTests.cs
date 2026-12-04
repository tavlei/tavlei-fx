using System.Collections.Generic;
using System.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class PoolTests
    {
        [Fact]
        public void Rent100WithoutReturnGivesDistinctItems()
        {
            var pool = new FxPool<object>(8);
            var items = Enumerable.Range(0, 100).Select(_ => pool.Rent("k", () => new object())).ToList();
            Assert.Equal(100, new HashSet<object>(items).Count);
        }

        [Fact]
        public void Return100RetainsEight()
        {
            var pool = new FxPool<object>(8);
            var items = Enumerable.Range(0, 100).Select(_ => pool.Rent("k", () => new object())).ToList();
            foreach (var i in items) pool.Return("k", i);
            Assert.Equal(8, pool.Retained("k"));
        }

        [Fact]
        public void ReturnedItemIsReused()
        {
            var pool = new FxPool<object>(8);
            var a = pool.Rent("k", () => new object());
            pool.Return("k", a);
            Assert.Same(a, pool.Rent("k", () => new object()));
            Assert.Equal(0, pool.Retained("k"));
        }

        [Fact]
        public void NeverHandsOutAnItemStillRented()
        {
            var pool = new FxPool<object>(8);
            var a = pool.Rent("k", () => new object());
            pool.Return("k", a);
            pool.Return("k", a); // double return must not queue it twice
            var b = pool.Rent("k", () => new object());
            var c = pool.Rent("k", () => new object());
            Assert.Same(a, b);
            Assert.NotSame(b, c);
        }

        [Fact]
        public void KeysAreIndependent()
        {
            var pool = new FxPool<object>(8);
            var a = pool.Rent("x", () => new object());
            pool.Return("x", a);
            Assert.Equal(0, pool.Retained("y"));
            Assert.NotSame(a, pool.Rent("y", () => new object()));
        }
    }
}
