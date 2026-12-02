import { LogoutButton } from "@/components/auth/LogoutButton";
import { PhaseOneStatusCard } from "@/components/foundation/PhaseOneStatusCard";
import { getLatestVitalsSnapshot } from "@/db/queries/dashboard-queries";
import { getDefaultPatient } from "@/db/queries/patient-queries";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await requireAuth();

  const patient = await getDefaultPatient();
  const snapshot = patient ? await getLatestVitalsSnapshot(patient.id) : null;

  return (
    <main className="min-h-dvh w-full px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Catatan Kesehatan Keluarga
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Phase 2 aktif: Akses halaman dilindungi kata sandi dengan sesi 60 hari.
          </p>
        </div>
        <LogoutButton />
      </header>

      <PhaseOneStatusCard
        patient={patient}
        latestGlucose={snapshot?.latestGlucose ?? null}
        latestBp={snapshot?.latestBp ?? null}
        latestKidneyLab={snapshot?.latestKidneyLab ?? null}
        latestWeight={snapshot?.latestWeight ?? null}
      />
    </main>
  );
}
