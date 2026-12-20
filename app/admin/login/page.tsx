import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { AdminLoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-border-subtle bg-card p-8 shadow-sm">
        <div className="text-center">
          <p className="font-arabic text-base text-emerald-accent">
            خَاتَمُ النَّبِيِّين
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">
            সম্পাদক প্যানেল প্রবেশ
          </h1>
          <p className="mt-1 text-xs text-muted">
            খাতামুন নাবিঈন ওয়েবজিন — অ্যাডমিন ও এডিটর লগইন
          </p>
        </div>

        <AdminLoginForm />

        <div className="mt-6 border-t border-border-subtle pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-emerald-accent hover:underline"
          >
            ← মূল ওয়েবজিনে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
