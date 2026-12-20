import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookMarked, Calendar, Clock, Tag } from "lucide-react";
import { getArticleBySlug } from "@/lib/queries";
import { formatBanglaDate, toBanglaDigits } from "@/lib/constants";
import { ArticleReader } from "@/components/article-reader";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getArticleBySlug(slug);
  if (!data) return { title: "লেখা পাওয়া যায়নি" };
  return {
    title: data.article.title,
    description: data.article.excerpt,
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getArticleBySlug(slug);

  if (!data) {
    notFound();
  }

  const { article, otherWorks } = data;
  const episodes = article.series?.articles ?? [];
  const currentEpisodeIdx = episodes.findIndex((ep) => ep.id === article.id);
  const prevEpisode = currentEpisodeIdx > 0 ? episodes[currentEpisodeIdx - 1] : null;
  const nextEpisode =
    currentEpisodeIdx >= 0 && currentEpisodeIdx < episodes.length - 1
      ? episodes[currentEpisodeIdx + 1]
      : null;

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 md:py-14">
      {/* Print-only Masthead */}
      <div className="print-only mb-6 border-b border-black/20 pb-3 text-xs">
        <p className="font-bold">খাতামুন নাবিঈন — সিরাতবিষয়ক সাহিত্য ও গবেষণা ওয়েবজিন</p>
        <p>প্রকাশনার তারিখ: {formatBanglaDate(article.publishedAt)}</p>
      </div>

      {/* Article Header */}
      <header className="mx-auto max-w-[70ch] text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:justify-start">
          <Link
            href={`/category/${article.category.slug}`}
            className="rounded-sm bg-emerald-accent/10 px-3 py-1 font-semibold text-emerald-accent hover:bg-emerald-accent/20"
          >
            {article.category.nameBn}
          </Link>
          {article.series && (
            <Link
              href={`/series/${article.series.slug}`}
              className="inline-flex items-center gap-1 rounded-sm bg-gold-accent/15 px-3 py-1 font-semibold text-gold-accent hover:underline"
            >
              <BookMarked className="h-3.5 w-3.5" />
              <span>
                {article.series.title}
                {article.episodeNumber != null &&
                  ` · পর্ব ${toBanglaDigits(article.episodeNumber)}`}
              </span>
            </Link>
          )}
        </div>

        <h1 className="mt-5 text-3xl font-bold leading-snug text-ink sm:text-4xl md:text-[2.5rem]">
          {article.title}
        </h1>

        {article.subtitle && (
          <p className="mt-3 text-lg font-medium leading-relaxed text-muted">
            {article.subtitle}
          </p>
        )}

        {/* Author, Translator & Date Metadata */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-y border-border-subtle py-4 text-sm text-muted sm:justify-start">
          <div>
            <span>লিখেছেন: </span>
            <Link
              href={`/author/${article.author.slug}`}
              className="font-semibold text-ink hover:text-emerald-accent"
            >
              {article.author.name}
            </Link>
          </div>
          {article.translator && (
            <div>
              <span>অনুবাদ: </span>
              <Link
                href={`/author/${article.translator.slug}`}
                className="font-semibold text-ink hover:text-emerald-accent"
              >
                {article.translator.name}
              </Link>
            </div>
          )}
          <div className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <time>{formatBanglaDate(article.publishedAt)}</time>
          </div>
          <div className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            <span>{toBanglaDigits(article.readingTime)} মিনিট পাঠ</span>
          </div>
        </div>
      </header>

      {/* Featured Cover Image */}
      {article.coverImage && (
        <figure className="mx-auto my-8 max-w-[70ch] overflow-hidden rounded-lg border border-border-subtle bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.coverImage}
            alt={article.title}
            className="aspect-[16/9] w-full object-cover"
          />
        </figure>
      )}

      {/* Collapsible Episode Index for Serialized Articles */}
      {article.series && episodes.length > 0 && (
        <details className="no-print mx-auto my-8 max-w-[70ch] rounded-lg border border-border-subtle bg-surface/80 p-4">
          <summary className="cursor-pointer select-none text-sm font-bold text-ink">
            পর্বসূচি — {article.series.title} ({toBanglaDigits(episodes.length)} পর্ব)
          </summary>
          <ol className="mt-3 space-y-2 border-t border-border-subtle pt-3 text-sm">
            {episodes.map((ep) => {
              const isCurrent = ep.id === article.id;
              return (
                <li key={ep.id}>
                  <Link
                    href={`/article/${ep.slug}`}
                    className={`flex items-baseline gap-2 rounded px-2 py-1 transition-colors ${
                      isCurrent
                        ? "bg-emerald-accent/10 font-semibold text-emerald-accent"
                        : "text-muted hover:bg-paper hover:text-ink"
                    }`}
                  >
                    <span className="shrink-0 text-xs font-semibold text-gold-accent">
                      পর্ব {toBanglaDigits(ep.episodeNumber ?? 1)}:
                    </span>
                    <span>{ep.title}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </details>
      )}

      {/* Main Reader & Prose */}
      <div className="mt-8">
        <ArticleReader
          title={article.title}
          contentHtml={article.content}
          slug={article.slug}
        />
      </div>

      {/* Tags */}
      {article.tags.length > 0 && (
        <div className="no-print mx-auto mt-10 flex max-w-[70ch] flex-wrap items-center gap-2 border-t border-border-subtle pt-6">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
            <Tag className="h-3.5 w-3.5" />
            বিষয়সমূহ:
          </span>
          {article.tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/archive?tag=${encodeURIComponent(tag.slug)}`}
              className="rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
            >
              {tag.name}
            </Link>
          ))}
        </div>
      )}

      {/* Previous / Next Episode Navigation */}
      {article.series && (prevEpisode || nextEpisode) && (
        <nav
          aria-label="ধারাবাহিক পর্ব নেভিগেশন"
          className="no-print mx-auto mt-10 grid max-w-[70ch] gap-4 sm:grid-cols-2"
        >
          {prevEpisode ? (
            <Link
              href={`/article/${prevEpisode.slug}`}
              className="group rounded-lg border border-border-subtle bg-card p-4 transition-colors hover:border-gold-accent"
            >
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
                <ArrowLeft className="h-3.5 w-3.5" />
                পূর্ববর্তী পর্ব (পর্ব {toBanglaDigits(prevEpisode.episodeNumber ?? 1)})
              </span>
              <p className="mt-1.5 text-sm font-bold text-ink group-hover:text-emerald-accent">
                {prevEpisode.title}
              </p>
            </Link>
          ) : (
            <div />
          )}

          {nextEpisode ? (
            <Link
              href={`/article/${nextEpisode.slug}`}
              className="group rounded-lg border border-border-subtle bg-card p-4 text-right transition-colors hover:border-gold-accent"
            >
              <span className="inline-flex items-center justify-end gap-1 text-xs font-semibold text-muted">
                পরবর্তী পর্ব (পর্ব {toBanglaDigits(nextEpisode.episodeNumber ?? 1)})
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <p className="mt-1.5 text-sm font-bold text-ink group-hover:text-emerald-accent">
                {nextEpisode.title}
              </p>
            </Link>
          ) : (
            <div />
          )}
        </nav>
      )}

      {/* Author Bio & Other Works */}
      <section className="no-print mx-auto mt-12 max-w-[70ch] rounded-xl border border-border-subtle bg-surface/75 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-accent">
              লেখক পরিচিতি
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink">
              <Link href={`/author/${article.author.slug}`} className="hover:text-emerald-accent">
                {article.author.name}
              </Link>
            </h2>
            {(article.author.roleTitle || article.author.era) && (
              <p className="text-xs text-muted">
                {[article.author.roleTitle, article.author.era].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
          <Link
            href={`/author/${article.author.slug}`}
            className="text-xs font-semibold text-emerald-accent hover:underline"
          >
            লেখকের প্রোফাইল →
          </Link>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink/85">{article.author.bio}</p>

        {otherWorks.length > 0 && (
          <div className="mt-6 border-t border-border-subtle pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              লেখকের অন্যান্য রচনা
            </h3>
            <ul className="mt-2.5 space-y-2">
              {otherWorks.map((work) => (
                <li key={work.id} className="flex items-baseline justify-between gap-3 text-sm">
                  <Link
                    href={`/article/${work.slug}`}
                    className="font-medium text-ink hover:text-emerald-accent"
                  >
                    • {work.title}
                  </Link>
                  <span className="shrink-0 text-xs text-muted">{work.category.nameBn}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </article>
  );
}
