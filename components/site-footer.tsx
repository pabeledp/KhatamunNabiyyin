import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t border-border-subtle bg-surface/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Colophon */}
          <div className="md:col-span-5">
            <p className="font-arabic text-base text-emerald-accent">
              خَاتَمُ النَّبِيِّين
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink">খাতামুন নাবিঈন</h2>
            <p className="font-english text-xs uppercase tracking-[0.16em] text-gold-accent">
              Khatamun Nabiyyin · Seerah Webzine
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              সিরাতবিষয়ক মৌলিক গবেষণা, আকাবির ও সালাফের অনুবাদ, ঐতিহাসিক বিশ্লেষণ এবং
              কালজয়ী সিরাত-সাহিত্যের একটি বিজ্ঞাপনমুক্ত, পাঠবান্ধব অনলাইন সাময়িকী।
            </p>
          </div>

          {/* Sections */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-accent">
              বিভাগসমূহ
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-sm text-muted transition-colors hover:text-emerald-accent"
                  >
                    {cat.nameBn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Archive & Editorial */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-accent">
              আর্কাইভ ও ব্যবস্থাপনা
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <Link href="/archive" className="transition-colors hover:text-emerald-accent">
                  মাস ও বছরভিত্তিক আর্কাইভ
                </Link>
              </li>
              <li>
                <Link href="/search" className="transition-colors hover:text-emerald-accent">
                  শিরোনাম ও লেখক অনুসন্ধান
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition-colors hover:text-emerald-accent">
                  সম্পাদক ও অ্যাডমিন প্যানেল
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border-subtle pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            © ২০২৬ খাতামুন নাবিঈন — সিরাতবিষয়ক সাহিত্য ও গবেষণা ওয়েবজিন। সর্বস্বত্ব সংরক্ষিত।
          </p>
          <p className="font-arabic text-sm text-emerald-accent">
            صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ
          </p>
        </div>
      </div>
    </footer>
  );
}
