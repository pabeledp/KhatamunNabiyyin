import Link from "next/link";
import { Clock, BookMarked } from "lucide-react";
import { formatBanglaDate, toBanglaDigits } from "@/lib/constants";

export interface ArticleCardItem {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  excerpt: string;
  coverImage?: string | null;
  publishedAt: Date | string;
  readingTime: number;
  episodeNumber?: number | null;
  category: {
    nameBn: string;
    slug: string;
  };
  author: {
    name: string;
    slug: string;
  };
  translator?: {
    name: string;
    slug: string;
  } | null;
  series?: {
    title: string;
    slug: string;
  } | null;
}

export function ArticleCard({
  article,
  variant = "standard",
}: {
  article: ArticleCardItem;
  variant?: "cover" | "standard" | "compact";
}) {
  if (variant === "compact") {
    return (
      <article className="group border-b border-border-subtle py-4 last:border-b-0">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <Link
            href={`/category/${article.category.slug}`}
            className="font-semibold text-emerald-accent hover:underline"
          >
            {article.category.nameBn}
          </Link>
          <span>•</span>
          <time>{formatBanglaDate(article.publishedAt)}</time>
        </div>
        <h3 className="mt-1.5 text-base font-bold leading-snug text-ink transition-colors group-hover:text-emerald-accent">
          <Link href={`/article/${article.slug}`}>{article.title}</Link>
        </h3>
        <p className="mt-1 text-xs text-muted">
          <Link href={`/author/${article.author.slug}`} className="hover:text-ink">
            {article.author.name}
          </Link>
          {article.translator && (
            <>
              {" "}
              · অনুবাদ:{" "}
              <Link href={`/author/${article.translator.slug}`} className="hover:text-ink">
                {article.translator.name}
              </Link>
            </>
          )}
        </p>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-lg border border-border-subtle bg-card transition-colors hover:border-gold-accent/80">
      <div>
        {article.coverImage && (
          <Link
            href={`/article/${article.slug}`}
            className="block aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-surface"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverImage}
              alt={article.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </Link>
        )}
        <div className="p-6 pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <Link
              href={`/category/${article.category.slug}`}
              className="inline-flex items-center rounded-sm bg-emerald-accent/10 px-2.5 py-0.5 font-semibold text-emerald-accent transition-colors hover:bg-emerald-accent/20"
            >
              {article.category.nameBn}
            </Link>
            {article.series && article.episodeNumber != null && (
              <Link
                href={`/series/${article.series.slug}`}
                className="inline-flex items-center gap-1 text-gold-accent hover:underline"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>পর্ব {toBanglaDigits(article.episodeNumber)}</span>
              </Link>
            )}
          </div>

          <h3 className="mt-3 text-xl font-bold leading-snug text-ink transition-colors group-hover:text-emerald-accent">
            <Link href={`/article/${article.slug}`}>{article.title}</Link>
          </h3>

          {article.subtitle && (
            <p className="mt-1.5 text-sm font-medium text-muted">
              {article.subtitle}
            </p>
          )}

          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
            {article.excerpt}
          </p>
        </div>
      </div>

      <div className="mx-6 mt-6 mb-6 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle/80 pt-4 text-xs text-muted">
        <div>
          <Link
            href={`/author/${article.author.slug}`}
            className="font-semibold text-ink transition-colors hover:text-emerald-accent"
          >
            {article.author.name}
          </Link>
          {article.translator && (
            <span className="block text-[11px] text-muted">
              অনুবাদ:{" "}
              <Link
                href={`/author/${article.translator.slug}`}
                className="hover:text-emerald-accent"
              >
                {article.translator.name}
              </Link>
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <time>{formatBanglaDate(article.publishedAt)}</time>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {toBanglaDigits(article.readingTime)} মিনিট
          </span>
        </div>
      </div>
    </article>
  );
}
