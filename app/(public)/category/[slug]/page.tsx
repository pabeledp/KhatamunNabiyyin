import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookMarked } from "lucide-react";
import { getCategoryPageData } from "@/lib/queries";
import { ArticleCard } from "@/components/article-card";
import { toBanglaDigits } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCategoryPageData(slug);
  if (!data) return { title: "বিভাগ পাওয়া যায়নি" };
  return {
    title: data.category.nameBn,
    description: data.category.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getCategoryPageData(slug);

  if (!data) {
    notFound();
  }

  const { category, articles, relatedSeries } = data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      {/* Category Header */}
      <header className="mb-10 border-b border-border-subtle pb-8">
        <p className="font-english text-xs uppercase tracking-[0.16em] text-gold-accent">
          {category.nameEn}
        </p>
        <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">
          {category.nameBn}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted">{category.description}</p>
        <p className="mt-3 text-xs font-medium text-emerald-accent">
          মোট প্রকাশিত লেখা: {toBanglaDigits(articles.length)}টি
        </p>
      </header>

      {/* Series Directory for Serialized Categories */}
      {relatedSeries.length > 0 && (
        <section className="mb-10 rounded-xl border border-border-subtle bg-surface/75 p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
            <BookMarked className="h-5 w-5 text-gold-accent" />
            <span>এই বিভাগের ধারাবাহিক সংকলনসমূহ</span>
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {relatedSeries.map((series) => (
              <Link
                key={series.id}
                href={`/series/${series.slug}`}
                className="rounded-lg border border-border-subtle bg-card p-4 transition-colors hover:border-gold-accent"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-accent">
                    {series.status === "COMPLETED" ? "সমাপ্ত" : "চলমান"}
                  </span>
                </div>
                <h3 className="mt-1 text-base font-bold text-ink">{series.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted">{series.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Articles Grid */}
      {articles.length === 0 ? (
        <div className="rounded-lg border border-border-subtle bg-surface/50 p-10 text-center">
          <p className="text-base text-muted">এই বিভাগে এখনো কোনো লেখা প্রকাশিত হয়নি।</p>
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
