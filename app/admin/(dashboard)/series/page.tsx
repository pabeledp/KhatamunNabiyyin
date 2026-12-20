import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createSeriesAction, updateSeriesStatusAction } from "@/app/admin/actions";
import { toBanglaDigits } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminSeriesPage() {
  const seriesList = await prisma.series.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      articles: {
        orderBy: { episodeNumber: "asc" },
        select: {
          id: true,
          title: true,
          slug: true,
          episodeNumber: true,
          status: true,
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">ধারাবাহিক ব্যবস্থাপনা</h1>
        <p className="text-xs text-muted">
          ধারাবাহিক রচনা ও ধারাবাহিক তরজমা সংকলন তৈরি ও পর্বক্রম পরিচালনা করুন।
        </p>
      </div>

      {/* Create Series Form */}
      <section className="rounded-xl border border-border-subtle bg-card p-6">
        <h2 className="mb-4 text-base font-bold text-ink">নতুন ধারাবাহিক তৈরি করুন</h2>
        <form action={createSeriesAction} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              ধারাবাহিকের শিরোনাম *
            </label>
            <input
              name="title"
              required
              placeholder="যেমন: মক্কা জীবনের দাওয়াতী ধাপ"
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              স্লাগ (ঐচ্ছিক)
            </label>
            <input
              name="slug"
              placeholder="makkah-dawah-series"
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 font-english text-xs text-ink focus:border-emerald-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">ধরন</label>
            <select
              name="type"
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink"
            >
              <option value="RACHANA">ধারাবাহিক রচনা</option>
              <option value="TARJAMA">ধারাবাহিক তরজমা</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">অবস্থা</label>
            <select
              name="status"
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink"
            >
              <option value="ONGOING">চলমান</option>
              <option value="COMPLETED">সমাপ্ত</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-ink">
              বিবরণ *
            </label>
            <textarea
              name="description"
              required
              rows={2}
              placeholder="ধারাবাহিকটির বিষয়বস্তু সম্পর্কে সংক্ষিপ্ত বিবরণ..."
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-md bg-emerald-accent px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              ধারাবাহিক সংরক্ষণ করুন
            </button>
          </div>
        </form>
      </section>

      {/* Series List */}
      <section className="space-y-4">
        {seriesList.map((series) => (
          <div
            key={series.id}
            className="rounded-xl border border-border-subtle bg-card p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-emerald-accent">
                    {series.type === "TARJAMA" ? "ধারাবাহিক তরজমা" : "ধারাবাহিক রচনা"}
                  </span>
                  <span>·</span>
                  <span className="text-muted">
                    মোট {toBanglaDigits(series.articles.length)} পর্ব
                  </span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-ink">
                  <Link href={`/series/${series.slug}`} className="hover:text-emerald-accent">
                    {series.title}
                  </Link>
                </h3>
                <p className="mt-1 text-xs text-muted">{series.description}</p>
              </div>

              <form action={updateSeriesStatusAction} className="flex items-center gap-2">
                <input type="hidden" name="id" value={series.id} />
                <input
                  type="hidden"
                  name="status"
                  value={series.status === "COMPLETED" ? "ONGOING" : "COMPLETED"}
                />
                <span className="rounded bg-surface px-2.5 py-1 text-xs font-medium text-ink">
                  {series.status === "COMPLETED" ? "সমাপ্ত" : "চলমান"}
                </span>
                <button
                  type="submit"
                  className="rounded border border-border-subtle px-2.5 py-1 text-xs font-medium text-emerald-accent hover:border-gold-accent"
                >
                  {series.status === "COMPLETED" ? "চলমান করুন" : "সমাপ্ত ঘোষণা করুন"}
                </button>
              </form>
            </div>

            {series.articles.length > 0 && (
              <ol className="mt-4 space-y-1.5 border-t border-border-subtle pt-3 text-xs">
                {series.articles.map((ep) => (
                  <li key={ep.id} className="flex items-center justify-between gap-2">
                    <Link
                      href={`/admin/articles/${ep.id}/edit`}
                      className="text-ink hover:text-emerald-accent"
                    >
                      <span className="font-semibold text-gold-accent">
                        পর্ব {toBanglaDigits(ep.episodeNumber ?? 1)}:
                      </span>{" "}
                      {ep.title}
                    </Link>
                    <span className="text-muted">
                      {ep.status === "PUBLISHED" ? "প্রকাশিত" : "খসড়া"}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
