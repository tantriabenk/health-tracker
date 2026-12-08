import { LogoutButton } from "@/components/auth/LogoutButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { ExportCsvLink } from "./ExportCsvLink";

interface DataBackupCardProps {
  activePatientName: string | null;
}

export function DataBackupCard({ activePatientName }: DataBackupCardProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="space-y-3 rounded-xl border border-line bg-surface p-5">
        <div>
          <h2 className="text-base font-semibold text-ink">Cadangan Data (Export CSV)</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Unduh salinan riwayat pemeriksaan dalam format CSV yang bisa dibuka langsung di Excel atau Apple Numbers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {activePatientName ? (
            <ExportCsvLink
              href="/api/export/csv?scope=active"
              label={`Unduh CSV (${activePatientName})`}
              variant="primary"
            />
          ) : null}
          <ExportCsvLink
            href="/api/export/csv?scope=all"
            label="Unduh Semua Keluarga"
            variant="secondary"
          />
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-line bg-surface p-5">
        <h2 className="text-base font-semibold text-ink">Tampilan & Keamanan Perangkat</h2>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <p className="text-sm font-medium text-ink">Tema Tampilan</p>
            <p className="text-xs text-ink-muted">Mode terang untuk ruangan terang, mode gelap untuk malam hari.</p>
          </div>
          <ThemeToggle />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-ink">Sesi Perangkat</p>
            <p className="text-xs text-ink-muted">Kunci aplikasi dan minta kata sandi saat dibuka lagi.</p>
          </div>
          <LogoutButton />
        </div>
      </section>
    </div>
  );
}
