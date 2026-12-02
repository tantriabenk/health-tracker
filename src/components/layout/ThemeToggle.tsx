"use client";

import { useEffect, useState } from "react";

const THEME_STORAGE_KEY = "ht_theme";

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    const darkEnabled = saved === "dark";
    document.documentElement.classList.toggle("dark", darkEnabled);
    setIsDark(darkEnabled);
    setMounted(true);
  }, []);

  function handleToggle() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? "dark" : "light");
  }

  const label = isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink hover:bg-muted active:opacity-90"
    >
      <span aria-hidden="true" className="font-mono text-xs">
        {mounted ? (isDark ? "TERANG" : "GELAP") : "TEMA"}
      </span>
      {!compact ? (
        <span className="sr-only">{label}</span>
      ) : null}
    </button>
  );
}
