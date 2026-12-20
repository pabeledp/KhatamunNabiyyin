"use client";

import { useState } from "react";
import { Check, Copy, Printer, Share2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

interface ArticleReaderProps {
  title: string;
  contentHtml: string;
  slug: string;
}

const FONT_SIZES = [
  { label: "A-", sizeClass: "text-[16px]" },
  { label: "A", sizeClass: "text-[18px]" },
  { label: "A+", sizeClass: "text-[20px]" },
] as const;

export function ArticleReader({ title, contentHtml, slug }: ArticleReaderProps) {
  const [sizeIndex, setSizeIndex] = useState(1);
  const [copied, setCopied] = useState(false);

  function getArticleUrl() {
    if (typeof window === "undefined") return `/article/${slug}`;
    return window.location.href;
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(getArticleUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  function handleShare(platform: "facebook" | "whatsapp" | "x") {
    const url = encodeURIComponent(getArticleUrl());
    const text = encodeURIComponent(title);
    let shareUrl = "";

    if (platform === "facebook") {
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    } else if (platform === "whatsapp") {
      shareUrl = `https://wa.me/?text=${text}%20${url}`;
    } else {
      shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
    }

    window.open(shareUrl, "_blank", "noopener,noreferrer");
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div>
      {/* Reader Toolbar */}
      <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface/80 px-4 py-2.5">
        {/* Font Size Controls */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted">অক্ষরের আকার:</span>
          <div className="inline-flex rounded-md border border-border-subtle bg-paper p-0.5">
            {FONT_SIZES.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setSizeIndex(idx)}
                className={`rounded px-2.5 py-1 font-english text-xs font-semibold transition-colors ${
                  sizeIndex === idx
                    ? "bg-emerald-accent text-white"
                    : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Share, Theme & Print */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleShare("facebook")}
            title="Facebook-এ শেয়ার করুন"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-border-subtle bg-paper px-2.5 text-xs font-medium text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="font-english">FB</span>
          </button>
          <button
            type="button"
            onClick={() => handleShare("whatsapp")}
            title="WhatsApp-এ শেয়ার করুন"
            className="inline-flex h-8 items-center rounded-md border border-border-subtle bg-paper px-2.5 font-english text-xs font-medium text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
          >
            WA
          </button>
          <button
            type="button"
            onClick={() => handleShare("x")}
            title="X-এ শেয়ার করুন"
            className="inline-flex h-8 items-center rounded-md border border-border-subtle bg-paper px-2.5 font-english text-xs font-medium text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
          >
            X
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-paper px-2.5 text-xs font-medium text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-accent" />
                <span>কপি হয়েছে</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>লিংক কপি</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-paper px-2.5 text-xs font-medium text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>প্রিন্ট</span>
          </button>

          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Article Prose */}
      <div
        className={`editorial-prose mx-auto ${FONT_SIZES[sizeIndex].sizeClass}`}
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />
    </div>
  );
}
