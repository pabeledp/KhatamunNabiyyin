import type { Metadata } from "next";
import { searchPublishedArticles } from "@/lib/queries";
import { SearchClient } from "@/components/search-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "অনুসন্ধান",
  description: "লেখার শিরোনাম ও লেখকের নাম দিয়ে খাতামুন নাবিঈন ওয়েবজিনে অনুসন্ধান করুন।",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const initialResults = q.trim() ? await searchPublishedArticles(q) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <header className="mb-8 border-b border-border-subtle pb-6">
        <p className="font-english text-xs uppercase tracking-[0.16em] text-gold-accent">
          Search Archive
        </p>
        <h1 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">
          শিরোনাম ও লেখক অনুসন্ধান
        </h1>
        <p className="mt-2 text-sm text-muted">
          বাংলা বা ইংরেজি শিরোনাম, বিষয় ও লেখক-অনুবাদকের নাম দিয়ে সহজেই খুঁজে নিন।
        </p>
      </header>

      <SearchClient key={q} initialQuery={q} initialResults={initialResults} />
    </div>
  );
}
