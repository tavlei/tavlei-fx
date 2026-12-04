using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class StatusBookTests
    {
        private static readonly JArray Cases = (JArray)JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "semantics-v1.json")))["status"];
        public static System.Collections.Generic.IEnumerable<object[]> Idx() => Enumerable.Range(0, Cases.Count).Select(i => new object[] { i });

        [Theory]
        [MemberData(nameof(Idx))]
        public void StatusVectorThroughBook(int index)
        {
            var book = new StatusBook<object>();
            var unit = new object();
            foreach (var st in Cases[index]["steps"])
            {
                if (st["op"].Value<string>() == "tick") { book.Tick(st["dt"].Value<double>()); continue; }
                var change = book.Apply(unit, "burn", st["seconds"].Value<double>());
                Assert.Equal(st["started"].Value<bool>() ? StatusChange.Started : StatusChange.Extended, change);
                if (st["remaining"] != null) Assert.Equal(st["remaining"].Value<double>(), book.Remaining(unit, "burn"), 9);
            }
        }

        [Fact]
        public void TickReturnsExpiredOnceAndForgetsThem()
        {
            var book = new StatusBook<object>();
            var a = new object(); var b = new object();
            book.Apply(a, "burn", 1); book.Apply(b, "burn", 3);
            Assert.Empty(book.Tick(0.5));
            var gone = book.Tick(0.6);
            Assert.Single(gone); Assert.Same(a, gone[0].target); Assert.Equal("burn", gone[0].id);
            Assert.Equal(0, book.Remaining(a, "burn"));
            Assert.Empty(book.Tick(0.1));
            Assert.True(book.Remaining(b, "burn") > 0);
        }

        [Fact]
        public void RemoveEndsSilentlyAndIdsAreIndependent()
        {
            var book = new StatusBook<object>();
            var a = new object();
            book.Apply(a, "burn", 5); book.Apply(a, "chill", 5);
            book.Remove(a, "burn");
            Assert.Equal(0, book.Remaining(a, "burn"));
            Assert.Equal(5, book.Remaining(a, "chill"));
            Assert.DoesNotContain(book.Tick(10), x => x.id == "burn");
            book.Remove(a, "burn"); // no-op
        }

        [Fact]
        public void TargetsCompareByReference()
        {
            var book = new StatusBook<string>();
            var x = new string('a', 3); var y = new string('a', 3);
            book.Apply(x, "s", 2);
            Assert.Equal(0, book.Remaining(y, "s"));
        }
    }
}
