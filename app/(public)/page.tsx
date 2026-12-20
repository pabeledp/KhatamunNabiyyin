import Link from "next/link";
import { ArrowLeft, ArrowRight, BookMarked, Clock, Layers } from "lucide-react";
import { getHomeData } from "@/lib/queries";
import { formatBanglaDate, toBanglaDigits } from "@/lib/constants";
import { ArticleCard } from "@/components/article-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const {
    coverStory,
    featuredArticles,
    latestArticles,
    categories,
    ongoingSeries,
  } = await getHomeData();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      {/* ১. প্রচ্ছদ রচনা (Cover Story) */}
      {coverStory && (
        <section aria-labelledby="cover-story-heading" className="mb-14">
          <div className="grid items-center gap-8 rounded-xl border border-border-subtle bg-surface/80 p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
            <div className={coverStory.coverImage ? "lg:col-span-7" : "lg:col-span-12"}>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center rounded-sm bg-emerald-accent px-2.5 py-1 font-semibold text-white">
                  প্রচ্ছদ রচনা
                </span>
                <Link
                  href={`/category/${coverStory.category.slug}`}
                  className="font-semibold text-gold-accent hover:underline"
                >
                  {coverStory.category.nameBn}
                </Link>
                <span className="text-muted">•</span>
                <time className="text-muted">{formatBanglaDate(coverStory.publishedAt)}</time>
              </div>

              <h1
                id="cover-story-heading"
                className="mt-4 max-w-4xl text-3xl font-bold leading-tight text-ink sm:text-4xl md:text-[2.5rem]"
              >
                <Link
                  href={`/article/${coverStory.slug}`}
                  className="transition-colors hover:text-emerald-accent"
                >
                  {coverStory.title}
                </Link>
              </h1>

              {coverStory.subtitle && (
                <p className="mt-3 max-w-3xl text-lg font-medium text-muted">
                  {coverStory.subtitle}
                </p>
              )}

              <p className="mt-5 max-w-3xl text-base leading-relaxed text-ink/85">
                {coverStory.excerpt}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-6">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <Link
                    href={`/author/${coverStory.author.slug}`}
                    className="font-semibold text-ink hover:text-emerald-accent"
                  >
                    {coverStory.author.name}
                  </Link>
                  {coverStory.translator && (
                    <span className="text-muted">
                      · অনুবাদ:{" "}
                      <Link
                        href={`/author/${coverStory.translator.slug}`}
                        className="hover:text-emerald-accent"
                      >
                        {coverStory.translator.name}
                      </Link>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs text-muted">
                    <Clock className="h-3.5 w-3.5" />
                    {toBanglaDigits(coverStory.readingTime)} মিনিট পাঠ
                  </span>
                </div>

                <Link
                  href={`/article/${coverStory.slug}`}
                  className="inline-flex items-center gap-2 rounded-md bg-emerald-accent px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <span>সম্পূর্ণ পড়ুন</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {coverStory.coverImage && (
              <Link
                href={`/article/${coverStory.slug}`}
                className="block overflow-hidden rounded-lg border border-border-subtle bg-card lg:col-span-5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverStory.coverImage}
                  alt={coverStory.title}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </Link>
            )}
          </div>
        </section>
      )}

      {/* ২. নির্বাচিত লেখা (Featured Articles) */}
      {featuredArticles.length > 0 && (
        <section aria-labelledby="featured-heading" className="mb-14">
          <div className="mb-6 flex items-baseline justify-between border-b border-border-subtle pb-3">
            <div>
              <h2 id="featured-heading" className="text-2xl font-bold text-ink">
                নির্বাচিত লেখা
              </h2>
              <p className="text-xs text-muted">সম্পাদনা পর্ষদ কর্তৃক বাছাইকৃত প্রবন্ধ ও অনুবাদ</p>
            </div>
            <Link
              href="/archive"
              className="text-xs font-semibold text-emerald-accent hover:underline"
            >
              সব লেখা দেখুন →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}

      {/* ৩. সাম্প্রতিক প্রকাশনা ও চলমান ধারাবাহিক */}
      <section className="mb-14 grid gap-10 lg:grid-cols-12">
        {/* Recent Articles */}
        <div className="lg:col-span-8">
          <div className="mb-5 flex items-baseline justify-between border-b border-border-subtle pb-3">
            <h2 className="text-2xl font-bold text-ink">সাম্প্রতিক প্রকাশনা</h2>
            <Link
              href="/archive"
              className="text-xs font-semibold text-emerald-accent hover:underline"
            >
              আর্কাইভ →
            </Link>
          </div>
          <div className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-card px-6 py-2">
            {latestArticles.map((article) => (
              <ArticleCard key={article.id} article={article} variant="compact" />
            ))}
          </div>
        </div>

        {/* Ongoing Series Sidebar */}
        <aside className="lg:col-span-4">
          <div className="mb-5 flex items-baseline justify-between border-b border-border-subtle pb-3">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <BookMarked className="h-5 w-5 text-gold-accent" />
              <span>চলমান ধারাবাহিক</span>
            </h2>
          </div>

          <div className="space-y-4">
            {ongoingSeries.map((series) => (
              <div
                key={series.id}
                className="rounded-lg border border-border-subtle bg-surface/70 p-5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-emerald-accent">
                    {series.type === "TARJAMA" ? "ধারাবাহিক তরজমা" : "ধারাবাহিক রচনা"}
                  </span>
                  <span className="rounded bg-paper px-2 py-0.5 text-muted">
                    {series.status === "COMPLETED" ? "সমাপ্ত" : "চলমান"} ·{" "}
                    {toBanglaDigits(series._count.articles)} পর্ব
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-ink">
                  <Link
                    href={`/series/${series.slug}`}
                    className="hover:text-emerald-accent"
                  >
                    {series.title}
                  </Link>
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                  {series.description}
                </p>

                {series.articles.length > 0 && (
                  <ul className="mt-3 space-y-1.5 border-t border-border-subtle/80 pt-3">
                    {series.articles.map((ep) => (
                      <li key={ep.id} className="text-xs">
                        <Link
                          href={`/article/${ep.slug}`}
                          className="line-clamp-1 text-ink/90 hover:text-emerald-accent"
                        >
                          <span className="font-semibold text-gold-accent">
                            পর্ব {toBanglaDigits(ep.episodeNumber ?? 1)}:
                          </span>{" "}
                          {ep.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}

                <Link
                  href={`/series/${series.slug}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-accent hover:underline"
                >
                  <span>সকল পর্ব</span>
                  <ArrowLeft className="h-3 w-3 rotate-180" />
                </Link>
              </div>
            ))}
          </div>
        </aside>
      </section>

      {/* ৪. গুরুত্বপূর্ণ বিভাগসমূহ (Category Showcase) */}
      <section aria-labelledby="categories-heading">
        <div className="mb-6 flex items-baseline justify-between border-b border-border-subtle pb-3">
          <div>
            <h2 id="categories-heading" className="flex items-center gap-2 text-2xl font-bold text-ink">
              <Layers className="h-5 w-5 text-gold-accent" />
              <span>বিভাগভিত্তিক সংকলন</span>
            </h2>
            <p className="text-xs text-muted">খাতামুন নাবিঈন-এর সাতটি মূল বিভাগ</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-lg border border-border-subtle bg-card p-6 transition-colors hover:border-gold-accent"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-english text-[11px] uppercase tracking-wider text-gold-accent">
                    {cat.nameEn}
                  </span>
                  <span className="text-xs text-muted">
                    {toBanglaDigits(cat._count.articles)}টি লেখা
                  </span>
                </div>
                <h3 className="mt-1.5 text-xl font-bold text-ink">
                  <Link
                    href={`/category/${cat.slug}`}
                    className="hover:text-emerald-accent"
                  >
                    {cat.nameBn}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-muted">{cat.description}</p>

                {cat.articles.length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-border-subtle pt-3">
                    {cat.articles.map((art) => (
                      <li key={art.id} className="text-xs leading-snug">
                        <Link
                          href={`/article/${art.slug}`}
                          className="font-medium text-ink/90 hover:text-emerald-accent"
                        >
                          • {art.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Link
                href={`/category/${cat.slug}`}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-accent hover:underline"
              >
                <span>বিভাগে প্রবেশ করুন</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
