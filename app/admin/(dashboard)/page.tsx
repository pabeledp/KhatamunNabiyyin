import Link from "next/link";
import { BookMarked, FileText, PenSquare, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatBanglaDate, toBanglaDigits } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [publishedCount, draftCount, seriesCount, authorsCount, recentArticles] =
    await Promise.all([
      prisma.article.count({ where: { status: "PUBLISHED" } }),
      prisma.article.count({ where: { status: "DRAFT" } }),
      prisma.series.count(),
      prisma.author.count(),
      prisma.article.findMany({
        orderBy: { updatedAt: "desc" },
        take: 6,
        include: {
          category: true,
          author: true,
        },
      }),
    ]);

  const stats = [
    { label: "প্রকাশিত প্রবন্ধ", value: publishedCount, icon: FileText },
    { label: "খসড়া (Draft)", value: draftCount, icon: PenSquare },
    { label: "ধারাবাহিক সংকলন", value: seriesCount, icon: BookMarked },
    { label: "লেখক ও অনুবাদক", value: authorsCount, icon: Users },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            সম্পাদনা ড্যাশবোর্ড
          </h1>
          <p className="mt-1 text-sm text-muted">
            খাতামুন নাবিঈন ওয়েবজিনের সামগ্রিক প্রকাশনা পরিস্থিতি
          </p>
        </div>

        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-2 rounded-md bg-emerald-accent px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          <PenSquare className="h-4 w-4" />
          <span>নতুন প্রবন্ধ লিখুন</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-border-subtle bg-card p-5"
            >
              <div className="flex items-center justify-between text-muted">
                <span className="text-xs font-semibold">{stat.label}</span>
                <Icon className="h-4 w-4 text-gold-accent" />
              </div>
              <p className="mt-2 text-3xl font-bold text-ink">
                {toBanglaDigits(stat.value)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent Articles */}
      <section className="rounded-xl border border-border-subtle bg-card p-6">
        <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
          <h2 className="text-lg font-bold text-ink">সাম্প্রতিক রচনা ও খসড়া</h2>
          <Link
            href="/admin/articles"
            className="text-xs font-semibold text-emerald-accent hover:underline"
          >
            সব প্রবন্ধ দেখুন →
          </Link>
        </div>

        <div className="divide-y divide-border-subtle">
          {recentArticles.map((art) => (
            <div
              key={art.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <Link
                  href={`/admin/articles/${art.id}/edit`}
                  className="text-sm font-bold text-ink hover:text-emerald-accent"
                >
                  {art.title}
                </Link>
                <p className="text-xs text-muted">
                  {art.category.nameBn} · {art.author.name} ·{" "}
                  {formatBanglaDate(art.publishedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                    art.status === "PUBLISHED"
                      ? "bg-emerald-accent/10 text-emerald-accent"
                      : "bg-gold-accent/15 text-gold-accent"
                  }`}
                >
                  {art.status === "PUBLISHED" ? "প্রকাশিত" : "খসড়া"}
                </span>
                <Link
                  href={`/admin/articles/${art.id}/edit`}
                  className="rounded border border-border-subtle px-2.5 py-1 text-xs font-medium text-ink hover:border-gold-accent"
                >
                  সম্পাদনা
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
