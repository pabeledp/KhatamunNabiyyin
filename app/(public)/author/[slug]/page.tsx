import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { User } from "lucide-react";
import { getAuthorBySlug } from "@/lib/queries";
import { toBanglaDigits } from "@/lib/constants";
import { ArticleCard } from "@/components/article-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) return { title: "লেখক পাওয়া যায়নি" };
  return {
    title: author.name,
    description: author.bio,
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);

  if (!author) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <header className="mb-12 rounded-xl border border-border-subtle bg-surface/80 p-7 sm:p-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-gold-accent/40 bg-paper text-emerald-accent">
            <User className="h-7 w-7" />
          </div>
          <div>
            {(author.roleTitle || author.era) && (
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-accent">
                {[author.roleTitle, author.era].filter(Boolean).join(" · ")}
              </p>
            )}
            <h1 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">
              {author.name}
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink/85">
              {author.bio}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-muted">
              <span>
                মৌলিক রচনা: {toBanglaDigits(author.articlesAuthored.length)}টি
              </span>
              {author.articlesTranslated.length > 0 && (
                <span>
                  অনূদিত রচনা: {toBanglaDigits(author.articlesTranslated.length)}টি
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Authored Articles */}
      {author.articlesAuthored.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-5 border-b border-border-subtle pb-3 text-2xl font-bold text-ink">
            প্রকাশিত রচনা
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {author.articlesAuthored.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}

      {/* Translated Articles */}
      {author.articlesTranslated.length > 0 && (
        <section>
          <h2 className="mb-5 border-b border-border-subtle pb-3 text-2xl font-bold text-ink">
            অনূদিত রচনা
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {author.articlesTranslated.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
