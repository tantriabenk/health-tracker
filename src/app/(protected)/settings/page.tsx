import { DataBackupCard } from "@/components/settings/DataBackupCard";
import { FamilyMemberForm } from "@/components/settings/FamilyMemberForm";
import { FamilyMemberList } from "@/components/settings/FamilyMemberList";
import { resolveActivePatient } from "@/lib/active-patient";

export const dynamic = "force-dynamic";

interface SettingsPageProps {
  searchParams: Promise<{ new?: string; edit?: string; saved?: string }>;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const params = await searchParams;
  const { activePatient, patients } = await resolveActivePatient();

  const isCreating = params.new === "1";
  const editingPatient = params.edit
    ? patients.find((item) => item.id === params.edit)
    : undefined;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Pengaturan & Anggota Keluarga
        </h1>
        <p className="text-sm text-ink-muted">
          Kelola profil keluarga, target khusus dokter, cadangan data CSV, dan keamanan perangkat.
        </p>
      </header>

      {params.saved === "created" || params.saved === "updated" ? (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 px-4 py-3 text-sm font-medium"
          style={{
            backgroundColor: "var(--status-normal-bg)",
            color: "var(--status-normal-text)",
          }}
        >
          {params.saved === "created"
            ? "Anggota keluarga baru berhasil ditambahkan dan diaktifkan."
            : "Perubahan profil dan target dokter berhasil disimpan."}
        </div>
      ) : null}

      {isCreating ? <FamilyMemberForm /> : null}
      {editingPatient ? <FamilyMemberForm key={editingPatient.id} patient={editingPatient} /> : null}

      <FamilyMemberList
        patients={patients}
        activePatientId={activePatient?.id ?? null}
      />

      <DataBackupCard activePatientName={activePatient?.name ?? null} />
    </div>
  );
}
