import { notFound } from "next/navigation";
import { BpForm } from "@/components/forms/BpForm";
import { GlucoseForm } from "@/components/forms/GlucoseForm";
import { KidneyLabForm } from "@/components/forms/KidneyLabForm";
import { WeightForm } from "@/components/forms/WeightForm";
import { ActionLink } from "@/components/ui/ActionLink";
import { getLogForEdit } from "@/db/queries/history-queries";
import type { HealthModule } from "@/db/schema";
import { resolveActivePatient } from "@/lib/active-patient";

export const dynamic = "force-dynamic";

const VALID_TYPES = new Set<HealthModule>(["glucose", "bp", "weight", "kidney"]);

const TYPE_LABELS: Record<HealthModule, string> = {
  glucose: "Edit Catatan Gula Darah",
  bp: "Edit Catatan Tensi & Nadi",
  weight: "Edit Catatan Berat Badan",
  kidney: "Edit Hasil Lab Ginjal",
};

interface EditLogPageProps {
  params: Promise<{ type: string; id: string }>;
}

export default async function EditLogPage({ params }: EditLogPageProps) {
  const { type, id } = await params;

  if (!VALID_TYPES.has(type as HealthModule)) {
    notFound();
  }

  const kind = type as HealthModule;
  const [{ activePatient }, entry] = await Promise.all([
    resolveActivePatient(),
    getLogForEdit(kind, id),
  ]);

  if (!entry || !activePatient || entry.log.patientId !== activePatient.id) {
    notFound();
  }

  return (
    <div className="w-full max-w-3xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {TYPE_LABELS[kind]}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Profil: <strong className="text-ink">{activePatient.name}</strong>
          </p>
        </div>
        <ActionLink
          href="/history"
          className="inline-flex h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-muted active:bg-muted"
        >
          Batal
        </ActionLink>
      </header>

      {entry.kind === "glucose" ? (
        <GlucoseForm
          patientId={activePatient.id}
          targetOverrides={activePatient.targetOverrides}
          initialLog={entry.log}
        />
      ) : null}
      {entry.kind === "bp" ? (
        <BpForm
          patientId={activePatient.id}
          targetOverrides={activePatient.targetOverrides}
          initialLog={entry.log}
        />
      ) : null}
      {entry.kind === "weight" ? (
        <WeightForm patientId={activePatient.id} initialLog={entry.log} />
      ) : null}
      {entry.kind === "kidney" ? (
        <KidneyLabForm patientId={activePatient.id} initialLog={entry.log} />
      ) : null}
    </div>
  );
}
