import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ArticleForm } from "@/components/admin/article-form";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [article, categories, authors, seriesList] = await Promise.all([
    prisma.article.findUnique({
      where: { id },
      include: { tags: true },
    }),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.author.findMany({ orderBy: { name: "asc" } }),
    prisma.series.findMany({ orderBy: { title: "asc" } }),
  ]);

  if (!article) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/articles"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-accent hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>প্রবন্ধ তালিকায় ফিরুন</span>
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-ink">প্রবন্ধ সম্পাদনা</h1>
        </div>

        {article.status === "PUBLISHED" && (
          <Link
            href={`/article/${article.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-card px-3.5 py-2 text-xs font-semibold text-ink hover:border-gold-accent"
          >
            <span>লাইভ পাতা দেখুন</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <ArticleForm
        categories={categories.map((c) => ({ id: c.id, label: c.nameBn }))}
        authors={authors.map((a) => ({ id: a.id, label: a.name }))}
        seriesList={seriesList.map((s) => ({ id: s.id, label: s.title }))}
        initialData={{
          id: article.id,
          title: article.title,
          slug: article.slug,
          subtitle: article.subtitle,
          excerpt: article.excerpt,
          content: article.content,
          coverImage: article.coverImage,
          categoryId: article.categoryId,
          authorId: article.authorId,
          translatorId: article.translatorId,
          seriesId: article.seriesId,
          episodeNumber: article.episodeNumber,
          tags: article.tags.map((t) => t.name).join(", "),
          publishedAt: new Date(article.publishedAt).toISOString().slice(0, 10),
          status: article.status,
          isFeatured: article.isFeatured,
          isCoverStory: article.isCoverStory,
        }}
      />
    </div>
  );
}
