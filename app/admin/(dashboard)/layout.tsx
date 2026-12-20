import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookMarked,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  PenSquare,
  Users,
} from "lucide-react";
import { auth } from "@/auth";
import { logoutAction } from "@/app/admin/actions";
import { ThemeToggle } from "@/components/theme-toggle";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper lg:flex-row">
      {/* Sidebar */}
      <aside className="border-b border-border-subtle bg-surface/80 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <div>
                <p className="font-arabic text-sm text-emerald-accent">
                  خَاتَمُ النَّبِيِّين
                </p>
                <h1 className="text-lg font-bold text-ink">সম্পাদক প্যানেল</h1>
                <p className="text-[11px] text-muted">
                  {session.user.name} ·{" "}
                  <span className="font-english uppercase">{session.user.role}</span>
                </p>
              </div>
              <ThemeToggle />
            </div>

            <nav className="mt-5 space-y-1">
              <AdminNavLink href="/admin" icon={<LayoutDashboard className="h-4 w-4" />}>
                ড্যাশবোর্ড
              </AdminNavLink>
              <AdminNavLink href="/admin/articles" icon={<FileText className="h-4 w-4" />}>
                সকল প্রবন্ধ
              </AdminNavLink>
              <AdminNavLink
                href="/admin/articles/new"
                icon={<PenSquare className="h-4 w-4" />}
              >
                নতুন লেখা যোগ করুন
              </AdminNavLink>
              <AdminNavLink href="/admin/series" icon={<BookMarked className="h-4 w-4" />}>
                ধারাবাহিক ব্যবস্থাপনা
              </AdminNavLink>
              <AdminNavLink href="/admin/authors" icon={<Users className="h-4 w-4" />}>
                লেখক ও অনুবাদক
              </AdminNavLink>
            </nav>
          </div>

          <div className="mt-6 space-y-2 border-t border-border-subtle pt-4">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-paper hover:text-emerald-accent"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>মূল ওয়েবজিন দেখুন</span>
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>লগআউট করুন</span>
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}

function AdminNavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-ink/90 transition-colors hover:bg-paper hover:text-emerald-accent"
    >
      {icon}
      <span>{children}</span>
    </Link>
  );
}
