import { notFound } from "next/navigation";
import { BpForm } from "@/components/forms/BpForm";
import { GlucoseForm } from "@/components/forms/GlucoseForm";
import { KidneyLabForm } from "@/components/forms/KidneyLabForm";
import { LogCategoryTabs } from "@/components/forms/LogCategoryTabs";
import { WeightForm } from "@/components/forms/WeightForm";
import type { HealthModule } from "@/db/schema";
import { resolveActivePatient } from "@/lib/active-patient";

export const dynamic = "force-dynamic";

const VALID_TYPES = new Set<HealthModule>(["glucose", "bp", "weight", "kidney"]);

interface LogEntryPageProps {
  params: Promise<{ type: string }>;
}

export default async function LogEntryPage({ params }: LogEntryPageProps) {
  const { type } = await params;

  if (!VALID_TYPES.has(type as HealthModule)) {
    notFound();
  }

  const activeType = type as HealthModule;
  const { activePatient } = await resolveActivePatient();

  if (!activePatient) {
    return (
      <section className="rounded-xl border border-line bg-surface p-6">
        <h1 className="text-xl font-semibold text-ink">Belum ada profil aktif</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Buat atau aktifkan profil keluarga terlebih dahulu sebelum mencatat hasil tes.
        </p>
      </section>
    );
  }

  return (
    <div className="w-full max-w-3xl space-y-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Catat Hasil Pemeriksaan
        </h1>
        <p className="text-sm text-ink-muted">
          Pilih kategori di bawah lalu masukkan angka hasil pemeriksaan.
        </p>
      </header>

      <LogCategoryTabs activeType={activeType} patient={activePatient} />

      {activeType === "glucose" ? (
        <GlucoseForm
          patientId={activePatient.id}
          targetOverrides={activePatient.targetOverrides}
        />
      ) : null}
      {activeType === "bp" ? (
        <BpForm
          patientId={activePatient.id}
          targetOverrides={activePatient.targetOverrides}
        />
      ) : null}
      {activeType === "weight" ? <WeightForm patientId={activePatient.id} /> : null}
      {activeType === "kidney" ? <KidneyLabForm patientId={activePatient.id} /> : null}
    </div>
  );
}
