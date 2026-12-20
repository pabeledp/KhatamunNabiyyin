import type { Metadata } from "next";
import Link from "next/link";
import { Archive, Calendar } from "lucide-react";
import { getArchiveData } from "@/lib/queries";
import { formatBanglaMonthYear, toBanglaDigits } from "@/lib/constants";
import { ArticleCard } from "@/components/article-card";
import { ArchiveFilterBar } from "@/components/archive-filter-bar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "আর্কাইভ",
  description: "খাতামুন নাবিঈন ওয়েবজিনের বিভাগ, বিষয়, মাস ও বছরভিত্তিক লেখার আর্কাইভ।",
};

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    tag?: string;
    year?: string;
    month?: string;
  }>;
}) {
  const sp = await searchParams;
  const year = sp.year && /^\d{4}$/.test(sp.year) ? Number(sp.year) : undefined;
  const month =
    sp.month && /^\d{1,2}$/.test(sp.month) && Number(sp.month) >= 1 && Number(sp.month) <= 12
      ? Number(sp.month)
      : undefined;

  const { articles, categories, tags, years, monthlyArchive } = await getArchiveData({
    category: sp.category || undefined,
    tag: sp.tag || undefined,
    year,
    month,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <header className="mb-8 border-b border-border-subtle pb-6">
        <p className="font-english text-xs uppercase tracking-[0.16em] text-gold-accent">
          Editorial Archive
        </p>
        <h1 className="mt-1 flex items-center gap-2.5 text-3xl font-bold text-ink sm:text-4xl">
          <Archive className="h-7 w-7 text-emerald-accent" />
          <span>প্রকাশনার আর্কাইভ</span>
        </h1>
        <p className="mt-2 text-sm text-muted">
          বিভাগ, বিষয়, মাস ও বছর অনুযায়ী খাতামুন নাবিঈন-এর সকল প্রকাশিত লেখা ব্রাউজ করুন।
        </p>
      </header>

      <ArchiveFilterBar
        categories={categories}
        tags={tags}
        years={years}
        selected={{ category: sp.category, tag: sp.tag, year, month }}
      />

      {/* Monthly Links */}
      {monthlyArchive.length > 0 && (
        <section className="mt-6 rounded-lg border border-border-subtle bg-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Calendar className="h-4 w-4 text-gold-accent" />
            <span>মাসভিত্তিক প্রকাশনা</span>
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {monthlyArchive.map((bucket) => (
              <Link
                key={`${bucket.year}-${bucket.month}`}
                href={`/archive/${bucket.year}/${String(bucket.month).padStart(2, "0")}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
              >
                <span>{formatBanglaMonthYear(bucket.year, bucket.month)}</span>
                <span className="text-muted">({toBanglaDigits(bucket.count)})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Results */}
      <div className="mt-8">
        <p className="mb-4 text-xs font-semibold text-muted">
          মোট ফলাফল: {toBanglaDigits(articles.length)}টি লেখা
        </p>

        {articles.length === 0 ? (
          <div className="rounded-lg border border-border-subtle bg-surface/60 p-10 text-center">
            <p className="text-base text-muted">
              নির্বাচিত ফিল্টার অনুযায়ী কোনো লেখা পাওয়া যায়নি।
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
