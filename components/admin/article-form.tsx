"use client";

import { useState } from "react";
import { saveArticleAction } from "@/app/admin/actions";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { slugifyText } from "@/lib/constants";

interface OptionItem {
  id: string;
  label: string;
}

interface ArticleFormProps {
  categories: OptionItem[];
  authors: OptionItem[];
  seriesList: OptionItem[];
  initialData?: {
    id: string;
    title: string;
    slug: string;
    subtitle: string | null;
    excerpt: string;
    content: string;
    coverImage: string | null;
    categoryId: string;
    authorId: string;
    translatorId: string | null;
    seriesId: string | null;
    episodeNumber: number | null;
    tags: string;
    publishedAt: string;
    status: string;
    isFeatured: boolean;
    isCoverStory: boolean;
  };
}

export function ArticleForm({
  categories,
  authors,
  seriesList,
  initialData,
}: ArticleFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [slugEditedManually, setSlugEditedManually] = useState(Boolean(initialData?.slug));
  const [content, setContent] = useState(
    initialData?.content ?? "<p>বিসমিল্লাহির রাহমানির রাহিম।</p>"
  );
  const [coverImage, setCoverImage] = useState(
    initialData?.coverImage ?? "/images/articles/makkah-desert-dawn.jpg"
  );
  const [uploadingCover, setUploadingCover] = useState(false);
  const [seriesId, setSeriesId] = useState(initialData?.seriesId ?? "");

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setCoverImage(data.url);
      }
    } finally {
      setUploadingCover(false);
    }
  }

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (!slugEditedManually) {
      setSlug(slugifyText(nextTitle));
    }
  }

  return (
    <form action={saveArticleAction} className="space-y-6">
      {initialData?.id && <input type="hidden" name="id" value={initialData.id} />}
      <input type="hidden" name="content" value={content} />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Editorial Content */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-xl border border-border-subtle bg-card p-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                শিরোনাম *
              </label>
              <input
                name="title"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="প্রবন্ধ বা অনুবাদের শিরোনাম লিখুন"
                className="w-full rounded-md border border-border-subtle bg-paper px-3.5 py-2.5 text-base font-semibold text-ink focus:border-emerald-accent focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  স্লাগ (URL Slug)
                </label>
                <input
                  name="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugEditedManually(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="auto-generated-slug"
                  className="w-full rounded-md border border-border-subtle bg-paper px-3.5 py-2 font-english text-xs text-ink focus:border-emerald-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  উপশিরোনাম (ঐচ্ছিক)
                </label>
                <input
                  name="subtitle"
                  defaultValue={initialData?.subtitle ?? ""}
                  placeholder="সংক্ষিপ্ত উপশিরোনাম"
                  className="w-full rounded-md border border-border-subtle bg-paper px-3.5 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                সারসংক্ষেপ (Excerpt) *
              </label>
              <textarea
                name="excerpt"
                required
                rows={3}
                defaultValue={initialData?.excerpt ?? ""}
                placeholder="হোমপেজ ও কার্ডে প্রদর্শিত সংক্ষিপ্ত ভূমিকা..."
                className="w-full rounded-md border border-border-subtle bg-paper px-3.5 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-border-subtle bg-card p-6">
            <label className="mb-2 block text-xs font-semibold text-ink">
              মূল রচনা (Rich Text + আরবি RTL সাপোর্ট) *
            </label>
            <TiptapEditor value={content} onChange={setContent} />
          </div>
        </div>

        {/* Metadata & Publishing Sidebar */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-border-subtle bg-card p-6 space-y-4">
            <h2 className="border-b border-border-subtle pb-2 text-sm font-bold text-ink">
              প্রকাশনা ও বিভাগ
            </h2>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                প্রচ্ছদ ছবি (Cover Image)
              </label>
              <input
                name="coverImage"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="/images/articles/hera-jabal-noor.jpg"
                className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 font-english text-xs text-ink focus:border-emerald-accent focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1">
                {[
                  { label: "হেরা গুহা", url: "/images/articles/hera-jabal-noor.jpg" },
                  { label: "মদিনা শরিফ", url: "/images/articles/madinah-masjid-nabawi.jpg" },
                  { label: "মদিনার সনদ", url: "/images/articles/madinah-charter-scroll.jpg" },
                  { label: "মক্কার ভোর", url: "/images/articles/makkah-desert-dawn.jpg" },
                  { label: "পান্ডুলিপি", url: "/images/articles/classical-seerah-manuscripts.jpg" },
                  { label: "খিলান", url: "/images/articles/qasida-madinah-arches.jpg" },
                ].map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => setCoverImage(item.url)}
                    className={`rounded border px-2 py-0.5 text-[11px] ${
                      coverImage === item.url
                        ? "border-emerald-accent bg-emerald-accent/15 text-emerald-accent"
                        : "border-border-subtle bg-paper text-muted hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleCoverUpload}
                disabled={uploadingCover}
                className="mt-2 w-full text-[11px] text-muted file:mr-2 file:rounded file:border-0 file:bg-emerald-accent/15 file:px-2.5 file:py-1 file:text-[11px] file:font-semibold file:text-emerald-accent"
              />
              {coverImage && (
                <div className="mt-2 overflow-hidden rounded-md border border-border-subtle">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt="Cover Preview"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                অবস্থা (Status)
              </label>
              <select
                name="status"
                defaultValue={initialData?.status ?? "PUBLISHED"}
                className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
              >
                <option value="PUBLISHED">প্রকাশিত (Published)</option>
                <option value="DRAFT">খসড়া (Draft)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                প্রকাশনার তারিখ
              </label>
              <input
                type="date"
                name="publishedAt"
                defaultValue={
                  initialData?.publishedAt ?? new Date().toISOString().slice(0, 10)
                }
                className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 font-english text-sm text-ink focus:border-emerald-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                বিভাগ *
              </label>
              <select
                name="categoryId"
                required
                defaultValue={initialData?.categoryId ?? categories[0]?.id ?? ""}
                className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                লেখক *
              </label>
              <select
                name="authorId"
                required
                defaultValue={initialData?.authorId ?? authors[0]?.id ?? ""}
                className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
              >
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                অনুবাদক (যদি থাকে)
              </label>
              <select
                name="translatorId"
                defaultValue={initialData?.translatorId ?? ""}
                className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
              >
                <option value="">প্রযোজ্য নয়</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-border-subtle bg-card p-6 space-y-4">
            <h2 className="border-b border-border-subtle pb-2 text-sm font-bold text-ink">
              ধারাবাহিক ও ট্যাগ
            </h2>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                ধারাবাহিক সংকলন (ঐচ্ছিক)
              </label>
              <select
                name="seriesId"
                value={seriesId}
                onChange={(e) => setSeriesId(e.target.value)}
                className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
              >
                <option value="">একক লেখা (কোনো ধারাবাহিক নয়)</option>
                {seriesList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {seriesId && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  পর্ব নম্বর (Episode Number)
                </label>
                <input
                  type="number"
                  name="episodeNumber"
                  min={1}
                  defaultValue={initialData?.episodeNumber ?? 1}
                  className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 font-english text-sm text-ink focus:border-emerald-accent focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                বিষয় / ট্যাগ (কমা দিয়ে আলাদা করুন)
              </label>
              <input
                name="tags"
                defaultValue={initialData?.tags ?? ""}
                placeholder="মক্কী জীবন, সিরাত গবেষণা"
                className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  name="isFeatured"
                  defaultChecked={initialData?.isFeatured ?? false}
                  className="h-4 w-4 rounded border-border-subtle accent-emerald-accent"
                />
                <span>নির্বাচিত লেখা হিসেবে দেখান</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  name="isCoverStory"
                  defaultChecked={initialData?.isCoverStory ?? false}
                  className="h-4 w-4 rounded border-border-subtle accent-emerald-accent"
                />
                <span>প্রচ্ছদ রচনা (Cover Story) হিসেবে নির্ধারণ করুন</span>
              </label>
            </div>

            <button
              type="submit"
              className="mt-4 w-full rounded-md bg-emerald-accent px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              {initialData ? "পরিবর্তন সংরক্ষণ করুন" : "প্রবন্ধ প্রকাশ / সংরক্ষণ করুন"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
