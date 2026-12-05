"use client";

import { useEffect, useSyncExternalStore } from "react";

const THEME_STORAGE_KEY = "ht_theme";

interface ThemeToggleProps {
  compact?: boolean;
}

const listeners = new Set<() => void>();

function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readIsDark(): boolean {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark";
  } catch {
    return false;
  }
}

function writeTheme(nextDark: boolean) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? "dark" : "light");
  } catch {
    // Storage unavailable: the theme still applies for this session through the DOM class.
    document.documentElement.classList.toggle("dark", nextDark);
  }
  listeners.forEach((listener) => listener());
}

const subscribeNoop = () => () => {};

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const isDark = useSyncExternalStore(subscribeTheme, readIsDark, () => false);
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  function handleToggle() {
    writeTheme(!isDark);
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
