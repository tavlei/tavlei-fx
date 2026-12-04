using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;

namespace Tavlei.Fx.Core
{
    /// <summary>"Did you mean" ids and the one not-found error text; same as spec/src/suggest.ts.</summary>
    public static class Suggest
    {
        /// <summary>NFKC, lower case, yo -> ye, every run of non letter/mark/number becomes one space, trimmed (spec search/text.ts).</summary>
        private static string Normalize(string s)
        {
            var t = s.Normalize(NormalizationForm.FormKC).ToLowerInvariant().Replace('ё', 'е');
            var sb = new StringBuilder();
            var pendingSpace = false;
            for (var i = 0; i < t.Length; i++)
            {
                var cat = CharUnicodeInfo.GetUnicodeCategory(t, i);
                var keep = cat <= UnicodeCategory.OtherLetter                       // Lu Ll Lt Lm Lo
                    || cat == UnicodeCategory.NonSpacingMark || cat == UnicodeCategory.SpacingCombiningMark
                    || cat == UnicodeCategory.EnclosingMark
                    || cat == UnicodeCategory.DecimalDigitNumber || cat == UnicodeCategory.LetterNumber
                    || cat == UnicodeCategory.OtherNumber;
                if (keep)
                {
                    if (pendingSpace && sb.Length > 0) sb.Append(' ');
                    pendingSpace = false;
                    sb.Append(t[i]);
                }
                else pendingSpace = true;
            }
            return sb.ToString();
        }

        private static int Levenshtein(string a, string b)
        {
            var prev = new int[b.Length + 1];
            for (var j = 0; j <= b.Length; j++) prev[j] = j;
            for (var i = 1; i <= a.Length; i++)
            {
                var cur = new int[b.Length + 1];
                cur[0] = i;
                for (var j = 1; j <= b.Length; j++)
                    cur[j] = Math.Min(Math.Min(prev[j] + 1, cur[j - 1] + 1), prev[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1));
                prev = cur;
            }
            return prev[b.Length];
        }

        /// <summary>Max edit distance 1 for names up to 4 letters, 2 up to 8, else 3. A bare variant ("orb") may stand for
        /// "projectile/orb" at one extra edit. At most 3 results, nearest first, then alphabetical.</summary>
        public static string[] Ids(string unknown, IReadOnlyList<string> known)
        {
            var bad = Normalize(unknown).Replace(' ', '_');
            if (bad.Length == 0) return new string[0];
            var max = bad.Length <= 4 ? 1 : bad.Length <= 8 ? 2 : 3;
            return known
                .Select(v =>
                {
                    var d = Levenshtein(bad, v);
                    if (!bad.Contains("/") && v.Contains("/")) d = Math.Min(d, Levenshtein(bad, v.Split('/')[1]) + 1);
                    return (v, d);
                })
                .Where(x => x.d <= max)
                .OrderBy(x => x.d).ThenBy(x => x.v, StringComparer.Ordinal)
                .Take(3)
                .Select(x => x.v)
                .ToArray();
        }

        /// <summary>Default style order: these first, in this order; every other style after them, alphabetically (spec STYLE_ORDER).</summary>
        public static readonly string[] StyleOrder = { "toon", "realistic" };

        /// <summary>The style played when none is asked for: the first of <see cref="StyleOrder"/>, else the alphabetically first.</summary>
        public static string DefaultStyle(IReadOnlyList<string> styles)
        {
            foreach (var s in StyleOrder) if (styles.Contains(s)) return s;
            return styles.OrderBy(x => x, StringComparer.Ordinal).FirstOrDefault();
        }

        /// <summary>The error text for a wrong effect, element or style name ("effect" | "element" | "style").</summary>
        public static string NotFound(string kind, string got, IReadOnlyList<string> known)
        {
            var s = Ids(got, known);
            var first = "unknown " + kind + " \"" + got + "\". " +
                (s.Length > 0 ? "Did you mean " + string.Join(" | ", s.Select(x => "\"" + x + "\"")) + "?" : "Known: " + string.Join(", ", known));
            return kind == "effect" ? first + "\nSearch: npx tavlei-fx search \"" + got + "\"" : first;
        }
    }
}
