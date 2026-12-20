import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookMarked, Clock } from "lucide-react";
import { getSeriesBySlug } from "@/lib/queries";
import { formatBanglaDate, toBanglaDigits } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const series = await getSeriesBySlug(slug);
  if (!series) return { title: "ধারাবাহিক পাওয়া যায়নি" };
  return {
    title: series.title,
    description: series.description,
  };
}

export default async function SeriesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const series = await getSeriesBySlug(slug);

  if (!series) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 md:py-14">
      <header className="mb-10 rounded-xl border border-border-subtle bg-surface/80 p-7 sm:p-9">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-accent px-2.5 py-1 font-semibold text-white">
            <BookMarked className="h-3.5 w-3.5" />
            {series.type === "TARJAMA" ? "ধারাবাহিক তরজমা" : "ধারাবাহিক রচনা"}
          </span>
          <span className="rounded-sm border border-border-subtle bg-paper px-2.5 py-1 text-muted">
            {series.status === "COMPLETED" ? "সমাপ্ত" : "চলমান"}
          </span>
          <span className="text-muted">
            মোট পর্ব: {toBanglaDigits(series.articles.length)}টি
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold text-ink sm:text-4xl">
          {series.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          {series.description}
        </p>
      </header>

      <section aria-labelledby="episodes-heading">
        <h2 id="episodes-heading" className="mb-5 text-xl font-bold text-ink">
          সম্পূর্ণ পর্বসূচি
        </h2>

        {series.articles.length === 0 ? (
          <p className="rounded-lg border border-border-subtle bg-surface/50 p-8 text-center text-muted">
            এই ধারাবাহিকে এখনো কোনো পর্ব প্রকাশিত হয়নি।
          </p>
        ) : (
          <ol className="space-y-4">
            {series.articles.map((ep, index) => (
              <li
                key={ep.id}
                className="rounded-lg border border-border-subtle bg-card p-6 transition-colors hover:border-gold-accent"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span className="font-semibold text-gold-accent">
                    পর্ব {toBanglaDigits(ep.episodeNumber ?? index + 1)}
                  </span>
                  <div className="flex items-center gap-2">
                    <time>{formatBanglaDate(ep.publishedAt)}</time>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {toBanglaDigits(ep.readingTime)} মিনিট
                    </span>
                  </div>
                </div>

                <h3 className="mt-2 text-xl font-bold text-ink">
                  <Link
                    href={`/article/${ep.slug}`}
                    className="hover:text-emerald-accent"
                  >
                    {ep.title}
                  </Link>
                </h3>
                {ep.subtitle && (
                  <p className="mt-1 text-sm text-muted">{ep.subtitle}</p>
                )}
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {ep.excerpt}
                </p>

                <div className="mt-4 flex items-center justify-between text-xs">
                  <Link
                    href={`/author/${ep.author.slug}`}
                    className="font-semibold text-ink hover:text-emerald-accent"
                  >
                    {ep.author.name}
                  </Link>
                  <Link
                    href={`/article/${ep.slug}`}
                    className="font-semibold text-emerald-accent hover:underline"
                  >
                    পর্বটি পড়ুন →
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
