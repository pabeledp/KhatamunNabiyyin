import Link from "next/link";
import { PenSquare, Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteArticleAction } from "@/app/admin/actions";
import { formatBanglaDate, toBanglaDigits } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const [categories, articles] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.article.findMany({
      where: {
        ...(sp.status === "DRAFT" || sp.status === "PUBLISHED"
          ? { status: sp.status }
          : {}),
        ...(sp.category ? { category: { slug: sp.category } } : {}),
      },
      orderBy: { publishedAt: "desc" },
      include: {
        category: true,
        author: true,
        series: true,
      },
    }),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">সকল প্রবন্ধ ও লেখা</h1>
          <p className="text-xs text-muted">
            মোট {toBanglaDigits(articles.length)}টি প্রবন্ধ
          </p>
        </div>

        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-2 rounded-md bg-emerald-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          <PenSquare className="h-4 w-4" />
          <span>নতুন লেখা</span>
        </Link>
      </div>

      {/* Filters */}
      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-lg border border-border-subtle bg-surface/70 p-4"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted">অবস্থা</label>
          <select
            name="status"
            defaultValue={sp.status ?? ""}
            className="rounded-md border border-border-subtle bg-paper px-3 py-1.5 text-sm text-ink"
          >
            <option value="">সকল</option>
            <option value="PUBLISHED">প্রকাশিত</option>
            <option value="DRAFT">খসড়া</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted">বিভাগ</label>
          <select
            name="category"
            defaultValue={sp.category ?? ""}
            className="rounded-md border border-border-subtle bg-paper px-3 py-1.5 text-sm text-ink"
          >
            <option value="">সকল বিভাগ</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.nameBn}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-md bg-emerald-accent px-4 py-1.5 text-sm font-semibold text-white"
        >
          ফিল্টার করুন
        </button>
        <Link
          href="/admin/articles"
          className="rounded-md border border-border-subtle bg-paper px-3 py-1.5 text-sm text-ink"
        >
          রিসেট
        </Link>
      </form>

      {/* Articles Table */}
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-subtle bg-surface/70 text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">শিরোনাম</th>
              <th className="px-4 py-3 font-semibold">বিভাগ</th>
              <th className="px-4 py-3 font-semibold">লেখক</th>
              <th className="px-4 py-3 font-semibold">তারিখ</th>
              <th className="px-4 py-3 font-semibold">অবস্থা</th>
              <th className="px-4 py-3 text-right font-semibold">কার্যক্রম</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {articles.map((art) => (
              <tr key={art.id} className="hover:bg-surface/40">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/articles/${art.id}/edit`}
                    className="font-bold text-ink hover:text-emerald-accent"
                  >
                    {art.title}
                  </Link>
                  {art.series && (
                    <span className="block text-[11px] text-gold-accent">
                      {art.series.title} · পর্ব {toBanglaDigits(art.episodeNumber ?? 1)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-muted">{art.category.nameBn}</td>
                <td className="px-4 py-3 text-xs text-ink">{art.author.name}</td>
                <td className="px-4 py-3 text-xs text-muted">
                  {formatBanglaDate(art.publishedAt)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                      art.status === "PUBLISHED"
                        ? "bg-emerald-accent/10 text-emerald-accent"
                        : "bg-gold-accent/15 text-gold-accent"
                    }`}
                  >
                    {art.status === "PUBLISHED" ? "প্রকাশিত" : "খসড়া"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/articles/${art.id}/edit`}
                      className="rounded border border-border-subtle px-2.5 py-1 text-xs font-medium text-ink hover:border-gold-accent"
                    >
                      সম্পাদনা
                    </Link>
                    <form action={deleteArticleAction}>
                      <input type="hidden" name="id" value={art.id} />
                      <button
                        type="submit"
                        title="মুছে ফেলুন"
                        className="inline-flex items-center rounded border border-red-400/40 px-2 py-1 text-xs text-red-600 hover:bg-red-500/10 dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
