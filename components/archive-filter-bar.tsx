"use client";

import { useRouter } from "next/navigation";
import { BANGLA_MONTHS, toBanglaDigits } from "@/lib/constants";

interface ArchiveFilterBarProps {
  categories: { slug: string; nameBn: string }[];
  tags: { slug: string; name: string }[];
  years: number[];
  selected: {
    category?: string;
    tag?: string;
    year?: number;
    month?: number;
  };
}

export function ArchiveFilterBar({
  categories,
  tags,
  years,
  selected,
}: ArchiveFilterBarProps) {
  const router = useRouter();

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams();
    const next = {
      category: key === "category" ? value : selected.category ?? "",
      tag: key === "tag" ? value : selected.tag ?? "",
      year: key === "year" ? value : selected.year ? String(selected.year) : "",
      month: key === "month" ? value : selected.month ? String(selected.month) : "",
    };

    if (next.category) params.set("category", next.category);
    if (next.tag) params.set("tag", next.tag);
    if (next.year) params.set("year", next.year);
    if (next.month) params.set("month", next.month);

    const qs = params.toString();
    router.push(qs ? `/archive?${qs}` : "/archive");
  }

  return (
    <div className="grid gap-3 rounded-xl border border-border-subtle bg-surface/80 p-5 sm:grid-cols-2 lg:grid-cols-5">
      <div>
        <label className="mb-1 block text-xs font-semibold text-muted">বিভাগ</label>
        <select
          value={selected.category ?? ""}
          onChange={(e) => updateFilter("category", e.target.value)}
          className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
        >
          <option value="">সকল বিভাগ</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.nameBn}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-muted">বিষয় (ট্যাগ)</label>
        <select
          value={selected.tag ?? ""}
          onChange={(e) => updateFilter("tag", e.target.value)}
          className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
        >
          <option value="">সকল বিষয়</option>
          {tags.map((tag) => (
            <option key={tag.slug} value={tag.slug}>
              {tag.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-muted">বছর</label>
        <select
          value={selected.year ? String(selected.year) : ""}
          onChange={(e) => updateFilter("year", e.target.value)}
          className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
        >
          <option value="">সকল বছর</option>
          {years.map((y) => (
            <option key={y} value={String(y)}>
              {toBanglaDigits(y)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-muted">মাস</label>
        <select
          value={selected.month ? String(selected.month) : ""}
          onChange={(e) => updateFilter("month", e.target.value)}
          className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink focus:border-emerald-accent focus:outline-none"
        >
          <option value="">সকল মাস</option>
          {BANGLA_MONTHS.map((label, idx) => (
            <option key={label} value={String(idx + 1)}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-end">
        <button
          type="button"
          onClick={() => router.push("/archive")}
          className="w-full rounded-md border border-border-subtle bg-paper px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
        >
          ফিল্টার মুছুন
        </button>
      </div>
    </div>
  );
}
