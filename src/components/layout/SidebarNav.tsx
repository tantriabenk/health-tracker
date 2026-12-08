"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Spinner } from "@/components/ui/Spinner";
import type { Patient } from "@/db/schema";
import { HistoryIcon, HomeIcon, PlusIcon, ReportIcon, SettingsIcon } from "./NavIcons";
import { ProfileSwitcher } from "./ProfileSwitcher";
import { ThemeToggle } from "./ThemeToggle";

interface SidebarNavProps {
  patients: Patient[];
  activePatient: Patient | null;
}

const NAV_GROUPS = [
  {
    groupLabel: "Pemantauan",
    items: [
      { href: "/", label: "Beranda", match: (p: string) => p === "/", icon: HomeIcon },
      {
        href: "/log/glucose",
        label: "Catat Baru",
        match: (p: string) => p.startsWith("/log"),
        icon: PlusIcon,
      },
      {
        href: "/history",
        label: "Riwayat",
        match: (p: string) => p.startsWith("/history"),
        icon: HistoryIcon,
      },
    ],
  },
  {
    groupLabel: "Laporan",
    items: [
      {
        href: "/reports",
        label: "Mode Dokter",
        match: (p: string) => p.startsWith("/reports"),
        icon: ReportIcon,
      },
    ],
  },
  {
    groupLabel: "Sistem",
    items: [
      {
        href: "/settings",
        label: "Pengaturan",
        match: (p: string) => p.startsWith("/settings"),
        icon: SettingsIcon,
      },
    ],
  },
];

function SidebarNavLinkContent({
  collapsed,
  label,
  Icon,
}: {
  collapsed: boolean;
  label: string;
  Icon: typeof HomeIcon;
}) {
  const { pending } = useLinkStatus();
  return (
    <>
      {pending ? <Spinner className="h-5 w-5 text-accent" /> : <Icon />}
      {!collapsed ? <span className="truncate">{label}</span> : null}
    </>
  );
}

export function SidebarNav({ patients, activePatient }: SidebarNavProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      aria-label="Navigasi utama"
      className={`hidden shrink-0 flex-col border-r border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh ${
        collapsed ? "w-[76px]" : "w-64"
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-line px-3">
        <Link
          href="/"
          aria-label="Beranda Catatan Kesehatan"
          className="flex min-w-0 items-center gap-2.5"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-xs font-semibold text-accent-ink">
            CK
          </span>
          {!collapsed ? (
            <span className="truncate text-sm font-semibold text-ink">
              Catatan Kesehatan
            </span>
          ) : null}
        </Link>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Perluas menu samping" : "Ciutkan menu samping"}
          title={collapsed ? "Perluas menu" : "Ciutkan menu"}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-muted transition-all duration-100 hover:bg-muted hover:text-ink active:scale-95"
        >
          <span aria-hidden="true" className="font-mono text-xs">
            {collapsed ? ">>" : "<<"}
          </span>
        </button>
      </div>

      <div className="border-b border-line p-3">
        <ProfileSwitcher
          patients={patients}
          activePatient={activePatient}
          collapsed={collapsed}
          variant="sidebar"
        />
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto p-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.groupLabel} className="space-y-1">
            {!collapsed ? (
              <p className="px-2.5 pb-1 text-xs font-medium text-ink-muted">
                {group.groupLabel}
              </p>
            ) : null}
            {group.items.map((item) => {
              const active = item.match(pathname);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 text-sm transition-all duration-100 active:scale-[0.98] ${
                    collapsed ? "justify-center px-0" : ""
                  } ${
                    active
                      ? "border-accent bg-muted font-semibold text-ink"
                      : "border-transparent text-ink-muted hover:bg-muted/70 hover:text-ink"
                  }`}
                >
                  <SidebarNavLinkContent collapsed={collapsed} label={item.label} Icon={Icon} />
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-3">
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <ThemeToggle compact />
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <ThemeToggle />
            <LogoutButton />
          </div>
        )}
      </div>
    </aside>
  );
}
