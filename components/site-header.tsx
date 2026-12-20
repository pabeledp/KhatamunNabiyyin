"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Archive, BookOpen, Menu, Search, ShieldCheck, X } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Hide public header inside /admin routes (admin has its own shell)
  if (pathname.startsWith("/admin")) {
    return null;
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      router.push("/search");
    } else {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
    setSearchOpen(false);
    setMobileMenuOpen(false);
  }

  return (
    <header className="no-print border-b border-border-subtle bg-paper/95 backdrop-blur-sm">
      {/* Top utility & masthead bar */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 py-4 md:py-5">
          {/* Left tagline / mobile menu button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="মেনু খুলুন"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface/60 text-ink lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div className="hidden md:block">
              <p className="text-xs font-medium tracking-wide text-muted">
                সিরাতবিষয়ক সাহিত্য ও গবেষণা ওয়েবজিন
              </p>
              <p className="font-english text-[11px] uppercase tracking-[0.14em] text-gold-accent">
                Seerah · Literature · Research
              </p>
            </div>
          </div>

          {/* Center Masthead */}
          <Link
            href="/"
            className="group flex flex-col items-center text-center"
          >
            <span className="font-arabic text-sm text-emerald-accent transition-colors group-hover:text-gold-accent">
              خَاتَمُ النَّبِيِّين
            </span>
            <span className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              খাতামুন নাবিঈন
            </span>
          </Link>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="অনুসন্ধান"
              title="শিরোনাম ও লেখক দিয়ে খুঁজুন"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface/70 text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
            >
              <Search className="h-4 w-4" />
            </button>
            <Link
              href="/archive"
              title="আর্কাইভ"
              className="hidden h-9 items-center gap-1.5 rounded-md border border-border-subtle bg-surface/70 px-3 text-xs font-medium text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent sm:inline-flex"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>আর্কাইভ</span>
            </Link>
            <ThemeToggle />
            <Link
              href="/admin"
              title="সম্পাদক প্যানেল"
              className="hidden h-9 items-center gap-1.5 rounded-md border border-border-subtle bg-surface/70 px-2.5 text-xs font-medium text-muted transition-colors hover:border-emerald-accent hover:text-emerald-accent md:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>সম্পাদনা</span>
            </Link>
          </div>
        </div>

        {/* Expandable inline search bar */}
        {searchOpen && (
          <form
            onSubmit={handleSearchSubmit}
            className="mb-4 flex items-center gap-2 rounded-lg border border-border-subtle bg-surface p-2"
          >
            <Search className="ml-2 h-4 w-4 shrink-0 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="প্রবন্ধের শিরোনাম বা লেখকের নাম লিখে খুঁজুন..."
              autoFocus
              className="w-full bg-transparent px-2 py-1.5 text-sm text-ink placeholder:text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-md bg-emerald-accent px-4 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              খুঁজুন
            </button>
          </form>
        )}

        {/* Desktop 8-section navigation */}
        <nav
          aria-label="প্রধান বিভাগসমূহ"
          className="hidden border-t border-border-subtle/80 lg:block"
        >
          <ul className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1 py-2">
            <li>
              <Link
                href="/"
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  pathname === "/"
                    ? "bg-emerald-accent/10 text-emerald-accent"
                    : "text-ink/85 hover:bg-surface hover:text-emerald-accent"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>মূলপাতা</span>
              </Link>
            </li>
            {CATEGORIES.map((cat) => {
              const href = `/category/${cat.slug}`;
              const active = pathname === href;
              return (
                <li key={cat.slug}>
                  <Link
                    href={href}
                    className={`inline-block rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-emerald-accent/10 text-emerald-accent"
                        : "text-ink/85 hover:bg-surface hover:text-emerald-accent"
                    }`}
                  >
                    {cat.nameBn}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border-subtle bg-surface/95 px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-3 flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="শিরোনাম বা লেখক খুঁজুন..."
              className="w-full rounded-md border border-border-subtle bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-emerald-accent focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-emerald-accent px-3.5 py-2 text-xs font-semibold text-white"
            >
              খুঁজুন
            </button>
          </form>
          <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            <li>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`block rounded-md px-3 py-2 text-sm font-medium ${
                  pathname === "/"
                    ? "bg-emerald-accent/10 text-emerald-accent"
                    : "text-ink hover:bg-paper"
                }`}
              >
                মূলপাতা
              </Link>
            </li>
            {CATEGORIES.map((cat) => {
              const href = `/category/${cat.slug}`;
              const active = pathname === href;
              return (
                <li key={cat.slug}>
                  <Link
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block rounded-md px-3 py-2 text-sm font-medium ${
                      active
                        ? "bg-emerald-accent/10 text-emerald-accent"
                        : "text-ink hover:bg-paper"
                    }`}
                  >
                    {cat.nameBn}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/archive"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-paper"
              >
                প্রকাশনার আর্কাইভ
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-medium text-emerald-accent hover:bg-paper"
              >
                সম্পাদক প্যানেল (Admin)
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
