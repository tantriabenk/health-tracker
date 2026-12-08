"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { Spinner } from "@/components/ui/Spinner";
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

function BottomTabContent({
  active,
  label,
  Icon,
}: {
  active: boolean;
  label: string;
  Icon: typeof HomeIcon;
}) {
  const { pending } = useLinkStatus();
  const highlighted = active || pending;

  return (
    <>
      {highlighted ? (
        <span
          aria-hidden="true"
          className={`absolute inset-x-4 top-0 h-0.5 rounded-full bg-accent ${
            pending ? "animate-pulse" : ""
          }`}
        />
      ) : null}
      {pending ? <Spinner className="h-5 w-5 text-accent" /> : <Icon />}
      <span className={pending ? "text-accent" : undefined}>{label}</span>
    </>
  );
}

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
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-xs transition-all duration-100 active:scale-95 active:bg-muted/80 ${
                active ? "font-semibold text-accent" : "font-medium text-ink-muted hover:text-ink"
              }`}
            >
              <BottomTabContent active={active} label={tab.label} Icon={tab.icon} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
