using System;
using System.Collections.Generic;
using System.Linq;

namespace Tavlei.Fx.Core
{
    /// <summary>One row of the effect browser: an effect id with the facts the filters read.</summary>
    public sealed class CatalogEntry
    {
        public string Id, Role, Variant, Lifecycle, DefaultElement;
        public IReadOnlyList<string> Styles, Elements, Synonyms;
    }

    /// <summary>What the browser's filters ask for; a null or empty field does not filter.</summary>
    public sealed class CatalogFilter
    {
        public string Role, Element, Style, Text;
    }

    /// <summary>List and filter the authored effects for the editor window (pure; the window is a thin adapter).</summary>
    public static class EffectCatalog
    {
        /// <summary>Plain English synonyms per role for the text filter. Guess: the full lists live in taxonomy/role.yaml and are not
        /// shipped in the package yet; extend this when the publisher copies them.</summary>
        public static readonly IReadOnlyDictionary<string, string[]> RoleSynonyms = new Dictionary<string, string[]>
        {
            ["projectile"] = new[] { "bolt", "missile", "shot", "bullet", "fireball", "ranged" },
            ["impact"] = new[] { "hit", "blast", "burst", "explosion" },
            ["status"] = new[] { "buff", "debuff", "aura", "dot", "condition" },
            ["slash"] = new[] { "swing", "cut", "melee", "sword" },
            ["environment_loop"] = new[] { "ambient", "torch", "campfire", "ambience" },
        };

        /// <summary>Entries in registry order. <paramref name="elements"/> is the element list offered for every effect
        /// (an effect plays any taxonomy element, tinted when it has none of its own).</summary>
        public static List<CatalogEntry> Build(FxRegistry registry, IReadOnlyList<string> elements)
        {
            var list = new List<CatalogEntry>();
            foreach (var id in registry.Ids)
            {
                var styles = registry.Styles(id);
                var fx = registry.Get(id);
                var cut = id.IndexOf('/');
                var role = cut < 0 ? id : id.Substring(0, cut);
                RoleSynonyms.TryGetValue(role, out var syn);
                list.Add(new CatalogEntry
                {
                    Id = id,
                    Role = role,
                    Variant = cut < 0 ? "" : id.Substring(cut + 1),
                    Lifecycle = fx.Lifecycle,
                    DefaultElement = fx.DefaultElement,
                    Styles = styles,
                    Elements = elements,
                    Synonyms = syn ?? new string[0],
                });
            }
            return list;
        }

        public static IReadOnlyList<string> Roles(IEnumerable<CatalogEntry> all) =>
            all.Select(e => e.Role).Distinct().OrderBy(x => x, StringComparer.Ordinal).ToList();

        /// <summary>Entries matching every set field. Role, element and style are exact; text is every word found (case
        /// insensitive substring) in the id, lifecycle or a synonym.</summary>
        public static List<CatalogEntry> Filter(IEnumerable<CatalogEntry> all, CatalogFilter f)
        {
            var words = (f.Text ?? "").Split(new[] { ' ', '\t', '/', '_', ':' }, StringSplitOptions.RemoveEmptyEntries);
            return all.Where(e =>
                (string.IsNullOrEmpty(f.Role) || e.Role == f.Role) &&
                (string.IsNullOrEmpty(f.Element) || e.Elements.Contains(f.Element)) &&
                (string.IsNullOrEmpty(f.Style) || e.Styles.Contains(f.Style)) &&
                words.All(w => Matches(e, w))).ToList();
        }

        private static bool Matches(CatalogEntry e, string word)
        {
            bool Has(string s) => s != null && s.IndexOf(word, StringComparison.OrdinalIgnoreCase) >= 0;
            return Has(e.Id) || Has(e.Lifecycle) || e.Synonyms.Any(Has);
        }
    }
}
