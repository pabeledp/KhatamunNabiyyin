import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ArticleForm } from "@/components/admin/article-form";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const [categories, authors, seriesList] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.author.findMany({ orderBy: { name: "asc" } }),
    prisma.series.findMany({ orderBy: { title: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin/articles"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-accent hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>প্রবন্ধ তালিকায় ফিরুন</span>
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-ink">নতুন প্রবন্ধ লিখুন</h1>
        </div>
      </div>

      <ArticleForm
        categories={categories.map((c) => ({ id: c.id, label: c.nameBn }))}
        authors={authors.map((a) => ({ id: a.id, label: a.name }))}
        seriesList={seriesList.map((s) => ({ id: s.id, label: s.title }))}
      />
    </div>
  );
}
