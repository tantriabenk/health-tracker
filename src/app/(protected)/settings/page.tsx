import { LogoutButton } from "@/components/auth/LogoutButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { resolveActivePatient } from "@/lib/active-patient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { activePatient, patients } = await resolveActivePatient();

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Pengaturan & Anggota Keluarga
        </h1>
        <p className="text-sm text-ink-muted">
          Kelola profil keluarga, tema tampilan, dan sesi perangkat. Penambahan anggota baru serta ekspor CSV tersedia di Phase 5.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="space-y-3 rounded-xl border border-line bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">Profil Keluarga Terdaftar</h2>
          <ul className="divide-y divide-line">
            {patients.map((member) => (
              <li key={member.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold text-ink">{member.name}</p>
                  <p className="text-xs text-ink-muted">
                    {member.isDefault ? "Profil Utama" : (member.relationship ?? "Anggota Keluarga")}
                  </p>
                </div>
                {member.id === activePatient?.id ? (
                  <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-semibold text-accent">
                    Sedang Aktif
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4 rounded-xl border border-line bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">Tampilan & Akses</h2>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <p className="text-sm font-medium text-ink">Tema Tampilan</p>
              <p className="text-xs text-ink-muted">Pilih mode terang atau gelap.</p>
            </div>
            <ThemeToggle />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">Sesi Perangkat</p>
              <p className="text-xs text-ink-muted">Kunci kembali aplikasi di perangkat ini.</p>
            </div>
            <LogoutButton />
          </div>
        </section>
      </div>
    </div>
  );
}
