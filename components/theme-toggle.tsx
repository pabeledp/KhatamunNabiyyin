"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="থিম পরিবর্তন করুন"
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface/60 text-muted"
      >
        <Sun className="h-4 w-4 opacity-50" />
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "লাইট মোডে যান" : "ডার্ক মোডে যান"}
      title={isDark ? "লাইট মোড" : "ডার্ক মোড"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface/70 text-ink transition-colors hover:border-gold-accent hover:text-emerald-accent"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
