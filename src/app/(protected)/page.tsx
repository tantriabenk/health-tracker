import { QuickLogGrid } from "@/components/dashboard/QuickLogGrid";
import { TodayActivityList } from "@/components/dashboard/TodayActivityList";
import { VitalsOverviewGrid } from "@/components/dashboard/VitalsOverviewGrid";
import { getLatestVitalsSnapshot } from "@/db/queries/dashboard-queries";
import { getHistoryEntries } from "@/db/queries/history-queries";
import { resolveActivePatient } from "@/lib/active-patient";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const { activePatient } = await resolveActivePatient();

  if (!activePatient) {
    return (
      <section className="rounded-xl border border-line bg-surface p-6">
        <h1 className="text-xl font-semibold text-ink">Belum ada profil keluarga</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Jalankan <code className="tabular-reading">npm run db:seed</code> atau tambahkan anggota keluarga di Pengaturan.
        </p>
      </section>
    );
  }

  const [snapshot, recentEntries] = await Promise.all([
    getLatestVitalsSnapshot(activePatient.id),
    getHistoryEntries(activePatient.id, "all", "all"),
  ]);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Kondisi Terakhir {activePatient.name}
        </h1>
        <p className="text-sm text-ink-muted">
          Pantau hasil pemeriksaan rumah dan rumah sakit dalam satu ringkasan.
        </p>
      </header>

      <QuickLogGrid enabledModules={activePatient.enabledModules} />

      <VitalsOverviewGrid
        enabledModules={activePatient.enabledModules}
        targetOverrides={activePatient.targetOverrides}
        latestGlucose={snapshot.latestGlucose}
        latestBp={snapshot.latestBp}
        latestKidneyLab={snapshot.latestKidneyLab}
        previousKidneyLab={snapshot.previousKidneyLab}
        latestWeight={snapshot.latestWeight}
        previousWeight={snapshot.previousWeight}
      />

      <TodayActivityList
        recentEntries={recentEntries.slice(0, 6)}
        targetOverrides={activePatient.targetOverrides}
      />
    </div>
  );
}
