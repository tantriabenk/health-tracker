"use client";

import { usePathname } from "next/navigation";
import { ActionLink } from "@/components/ui/ActionLink";
import type { Patient } from "@/db/schema";

interface DesktopTopBarProps {
  activePatient: Patient | null;
}

function getPageTitle(pathname: string): string {
  if (pathname === "/") return "Beranda Pemantauan";
  if (pathname.startsWith("/log")) return "Catat Hasil Pemeriksaan";
  if (pathname.startsWith("/history")) return "Riwayat Pemeriksaan";
  if (pathname.startsWith("/reports")) return "Laporan & Mode Dokter";
  if (pathname.startsWith("/settings")) return "Pengaturan & Keluarga";
  return "Catatan Kesehatan";
}

export function DesktopTopBar({ activePatient }: DesktopTopBarProps) {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-20 hidden h-16 w-full items-center justify-between border-b border-line bg-surface px-6 lg:flex xl:px-8">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        {activePatient ? (
          <span className="rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink-muted">
            Profil: <strong className="text-ink">{activePatient.name}</strong>
          </span>
        ) : null}
      </div>

      {!pathname.startsWith("/log") ? (
        <ActionLink
          href="/log/glucose"
          className="inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
        >
          + Catat Baru
        </ActionLink>
      ) : null}
    </header>
  );
}
