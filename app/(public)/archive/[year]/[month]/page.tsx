import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import { getArchiveData } from "@/lib/queries";
import { formatBanglaMonthYear, toBanglaDigits } from "@/lib/constants";
import { ArticleCard } from "@/components/article-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string; month: string }>;
}): Promise<Metadata> {
  const { year, month } = await params;
  const y = Number(year);
  const m = Number(month);
  if (!y || !m || m < 1 || m > 12) return { title: "আর্কাইভ" };
  return {
    title: `${formatBanglaMonthYear(y, m)} — আর্কাইভ`,
  };
}

export default async function MonthlyArchivePage({
  params,
}: {
  params: Promise<{ year: string; month: string }>;
}) {
  const { year, month } = await params;
  const y = Number(year);
  const m = Number(month);

  if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) {
    notFound();
  }

  const { articles } = await getArchiveData({ year: y, month: m });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <div className="mb-6">
        <Link
          href="/archive"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-accent hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>সম্পূর্ণ আর্কাইভে ফিরে যান</span>
        </Link>
      </div>

      <header className="mb-10 border-b border-border-subtle pb-6">
        <p className="font-english text-xs uppercase tracking-[0.16em] text-gold-accent">
          Monthly Issue
        </p>
        <h1 className="mt-1 flex items-center gap-2.5 text-3xl font-bold text-ink sm:text-4xl">
          <Calendar className="h-7 w-7 text-emerald-accent" />
          <span>{formatBanglaMonthYear(y, m)}</span>
        </h1>
        <p className="mt-2 text-sm text-muted">
          এই মাসে প্রকাশিত মোট লেখা: {toBanglaDigits(articles.length)}টি
        </p>
      </header>

      {articles.length === 0 ? (
        <div className="rounded-lg border border-border-subtle bg-surface/60 p-10 text-center">
          <p className="text-base text-muted">
            {formatBanglaMonthYear(y, m)} সংখ্যায় কোনো লেখা পাওয়া যায়নি।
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
  );
}
