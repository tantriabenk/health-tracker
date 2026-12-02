"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HistoryIcon, HomeIcon, PlusIcon, ReportIcon } from "./NavIcons";

const MOBILE_TABS = [
  { href: "/", label: "Beranda", match: (p: string) => p === "/", icon: HomeIcon },
  {
    href: "/log/glucose",
    label: "Catat",
    match: (p: string) => p.startsWith("/log"),
    icon: PlusIcon,
  },
  {
    href: "/history",
    label: "Riwayat",
    match: (p: string) => p.startsWith("/history"),
    icon: HistoryIcon,
  },
  {
    href: "/reports",
    label: "Dokter",
    match: (p: string) => p.startsWith("/reports"),
    icon: ReportIcon,
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface shadow-sm lg:hidden"
    >
      <div className="grid grid-cols-4">
        {MOBILE_TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-xs ${
                active ? "font-semibold text-accent" : "font-medium text-ink-muted hover:text-ink"
              }`}
            >
              {active ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-accent"
                />
              ) : null}
              <Icon />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
