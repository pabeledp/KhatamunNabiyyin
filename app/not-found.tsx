import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-arabic text-2xl text-emerald-accent">
        خَاتَمُ النَّبِيِّين
      </p>
      <h1 className="mt-3 text-3xl font-bold text-ink">পৃষ্ঠাটি পাওয়া যায়নি</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        আপনি যে রচনা বা বিভাগটি খুঁজছেন তা সরিয়ে ফেলা হয়েছে অথবা ঠিকানাটি সঠিক নয়।
      </p>
      <Link
        href="/"
        className="mt-6 rounded-md bg-emerald-accent px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        মূলপাতায় ফিরে যান
      </Link>
    </div>
  );
}
