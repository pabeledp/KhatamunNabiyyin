import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createAuthorAction } from "@/app/admin/actions";
import { toBanglaDigits } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminAuthorsPage() {
  const authors = await prisma.author.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          articlesAuthored: true,
          articlesTranslated: true,
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">লেখক ও অনুবাদক</h1>
        <p className="text-xs text-muted">
          ধ্রুপদী ও সমকালীন লেখক, গবেষক ও অনুবাদকদের তথ্য যুক্ত ও পরিচালনা করুন।
        </p>
      </div>

      {/* Add Author Form */}
      <section className="rounded-xl border border-border-subtle bg-card p-6">
        <h2 className="mb-4 text-base font-bold text-ink">নতুন লেখক / অনুবাদক যোগ করুন</h2>
        <form action={createAuthorAction} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">নাম *</label>
            <input
              name="name"
              required
              placeholder="যেমন: মাওলানা মতিউর রহমান"
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              স্লাগ (ঐচ্ছিক)
            </label>
            <input
              name="slug"
              placeholder="maulana-matiur-rahman"
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 font-english text-xs text-ink focus:border-emerald-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              পরিচয় / উপাধি (ঐচ্ছিক)
            </label>
            <input
              name="roleTitle"
              placeholder="সিরাত গবেষক ও অনুবাদক"
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink">
              সময়কাল (ঐচ্ছিক)
            </label>
            <input
              name="era"
              placeholder="সমকালীন বা ১৮৫৭–১৯১৪ খ্রি."
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-ink">
              সংক্ষিপ্ত জীবনী *
            </label>
            <textarea
              name="bio"
              required
              rows={3}
              placeholder="লেখক বা অনুবাদকের সংক্ষিপ্ত পরিচিতি..."
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-md bg-emerald-accent px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              লেখক যুক্ত করুন
            </button>
          </div>
        </form>
      </section>

      {/* Authors Grid */}
      <section className="grid gap-4 md:grid-cols-2">
        {authors.map((author) => (
          <div
            key={author.id}
            className="rounded-xl border border-border-subtle bg-card p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-ink">
                  <Link href={`/author/${author.slug}`} className="hover:text-emerald-accent">
                    {author.name}
                  </Link>
                </h3>
                {(author.roleTitle || author.era) && (
                  <p className="text-xs text-gold-accent">
                    {[author.roleTitle, author.era].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
              <span className="rounded bg-surface px-2 py-0.5 text-[11px] text-muted">
                রচনা: {toBanglaDigits(author._count.articlesAuthored)} · অনুবাদ:{" "}
                {toBanglaDigits(author._count.articlesTranslated)}
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-muted">{author.bio}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
