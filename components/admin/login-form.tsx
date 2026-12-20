"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { loginAction } from "@/app/admin/actions";

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, undefined);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {state?.error && (
        <div className="rounded-md border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-ink">
          ইমেইল
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          defaultValue="admin@khatamunnabiyyin.com"
          className="w-full rounded-md border border-border-subtle bg-paper px-3.5 py-2.5 font-english text-sm text-ink focus:border-emerald-accent focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-ink">
          পাসওয়ার্ড
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          placeholder="••••••••"
          className="w-full rounded-md border border-border-subtle bg-paper px-3.5 py-2.5 font-english text-sm text-ink focus:border-emerald-accent focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-accent px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        <Lock className="h-4 w-4" />
        <span>{isPending ? "যাচাই করা হচ্ছে..." : "প্রবেশ করুন"}</span>
      </button>

      <div className="rounded-md border border-border-subtle bg-surface/70 p-3 text-[11px] text-muted">
        <p className="font-semibold text-ink">ডিফল্ট ডেমো তথ্য:</p>
        <p className="mt-0.5 font-english">
          Admin: admin@khatamunnabiyyin.com / Admin@123456
        </p>
        <p className="font-english">
          Editor: editor@khatamunnabiyyin.com / Editor@123456
        </p>
      </div>
    </form>
  );
}
