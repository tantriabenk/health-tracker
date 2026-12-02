import Link from "next/link";
import { resolveActivePatient } from "@/lib/active-patient";

export const dynamic = "force-dynamic";

export default async function ReportsPlaceholderPage() {
  const { activePatient } = await resolveActivePatient();

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Laporan & Mode Dokter {activePatient?.name ?? ""}
        </h1>
        <p className="text-sm text-ink-muted">
          Grafik tren 7/30/90 hari, rata-rata gula dan tensi, serta tabel perbandingan lab ginjal akan dibangun di Phase 4.
        </p>
      </header>

      <section className="rounded-xl border border-line bg-surface p-5">
        <p className="text-sm text-ink-muted">
          Mulai catat hasil pemeriksaan harian dari menu Catat agar grafik tren segera terisi saat Mode Dokter aktif.
        </p>
        <div className="mt-4">
          <Link
            href="/log/bp"
            className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
          >
            + Catat Tensi Sekarang
          </Link>
        </div>
      </section>
    </div>
  );
}
