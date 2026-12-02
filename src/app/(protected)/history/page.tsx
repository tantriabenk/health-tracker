import Link from "next/link";
import { resolveActivePatient } from "@/lib/active-patient";

export const dynamic = "force-dynamic";

export default async function HistoryPlaceholderPage() {
  const { activePatient } = await resolveActivePatient();

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Riwayat Pemeriksaan {activePatient?.name ?? ""}
        </h1>
        <p className="text-sm text-ink-muted">
          Daftar kronologis lengkap beserta filter, edit, dan hapus akan dibangun di Phase 4.
        </p>
      </header>

      <section className="rounded-xl border border-line bg-surface p-5">
        <p className="text-sm text-ink-muted">
          Catatan baru yang Anda simpan pada halaman Catat sudah langsung tersimpan ke database lokal.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/log/glucose"
            className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
          >
            + Catat Pemeriksaan Baru
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-muted"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    </div>
  );
}
