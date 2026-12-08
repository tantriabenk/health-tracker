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

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 text-amber-400 transition-transform duration-300 group-hover:rotate-12"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4.25" fill="currentColor" fillOpacity={0.2} />
      <path d="M12 2.5v2.25" />
      <path d="M12 19.25v2.25" />
      <path d="m4.93 4.93 1.59 1.59" />
      <path d="m17.48 17.48 1.59 1.59" />
      <path d="M2.5 12h2.25" />
      <path d="M19.25 12h2.25" />
      <path d="m4.93 19.07 1.59-1.59" />
      <path d="m17.48 6.52 1.59-1.59" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 text-accent transition-transform duration-300 group-hover:-rotate-12"
      aria-hidden="true"
    >
      <path
        d="M20.354 14.354A8.5 8.5 0 0 1 9.646 3.646 8.5 8.5 0 1 0 20.354 14.354Z"
        fill="currentColor"
        fillOpacity={0.16}
      />
      <path d="M17.5 4.5v2" />
      <path d="M16.5 5.5h2" />
    </svg>
  );
}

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
      className={`group inline-flex items-center justify-center rounded-lg border border-line bg-surface text-ink transition-all duration-100 hover:bg-muted active:scale-95 active:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        compact ? "h-11 w-11" : "h-10 w-10"
      }`}
    >
      {mounted ? (
        isDark ? (
          <SunIcon />
        ) : (
          <MoonIcon />
        )
      ) : (
        <span className="h-5 w-5 rounded-full bg-muted" aria-hidden="true" />
      )}
      <span className="sr-only">{label}</span>
    </button>
  );
}
