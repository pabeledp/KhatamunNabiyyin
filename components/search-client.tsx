"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { ArticleCard, type ArticleCardItem } from "@/components/article-card";
import { toBanglaDigits } from "@/lib/constants";

export function SearchClient({
  initialQuery,
  initialResults,
}: {
  initialQuery: string;
  initialResults: ArticleCardItem[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<ArticleCardItem[]>(initialResults);
  const [loading, setLoading] = useState(false);

  async function runSearch(searchTerm: string) {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setResults([]);
      router.replace("/search");
      return;
    }

    setLoading(true);
    router.replace(`/search?q=${encodeURIComponent(trimmed)}`);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runSearch(query);
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface/80 p-4 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="প্রবন্ধের শিরোনাম, উপশিরোনাম বা লেখকের নাম লিখুন..."
            className="w-full rounded-md border border-border-subtle bg-paper py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-emerald-accent focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-emerald-accent px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "খোঁজা হচ্ছে..." : "অনুসন্ধান করুন"}
        </button>
      </form>

      <div className="mt-8">
        {!query.trim() ? (
          <div className="rounded-lg border border-border-subtle bg-surface/40 p-10 text-center">
            <p className="text-sm text-muted">
              অনুসন্ধান করতে উপরের ঘরে প্রবন্ধের শিরোনাম বা লেখকের নাম লিখুন (যেমন: “মদিনার সনদ”, “শিবলি নোমানি”, “রাহমাতুল্লিল আলামিন”)।
            </p>
          </div>
        ) : (
          <>
            <p className="mb-5 text-xs font-semibold text-muted">
              “{query}” এর জন্য {toBanglaDigits(results.length)}টি ফলাফল পাওয়া গেছে
            </p>

            {results.length === 0 ? (
              <div className="rounded-lg border border-border-subtle bg-surface/50 p-10 text-center">
                <p className="text-base text-muted">
                  দুঃখিত, এই শব্দে কোনো প্রকাশিত লেখা পাওয়া যায়নি।
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {results.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
