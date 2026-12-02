import type {
  BloodGlucoseLog,
  BloodPressureLog,
  KidneyLabLog,
  Patient,
  WeightLog,
} from "@/db/schema";

interface PhaseOneStatusCardProps {
  patient: Patient | null;
  latestGlucose: BloodGlucoseLog | null;
  latestBp: BloodPressureLog | null;
  latestKidneyLab: KidneyLabLog | null;
  latestWeight: WeightLog | null;
}

export function PhaseOneStatusCard({
  patient,
  latestGlucose,
  latestBp,
  latestKidneyLab,
  latestWeight,
}: PhaseOneStatusCardProps) {
  if (!patient) {
    return (
      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="text-lg font-semibold text-ink">Belum ada profil keluarga</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Jalankan perintah <code className="tabular-reading">npm run db:seed</code> untuk membuat profil awal Ibu.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-line bg-surface p-5">
        <p className="text-sm text-ink-muted">Profil aktif</p>
        <h2 className="mt-1 text-2xl font-semibold text-ink">{patient.name}</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Database lokal PGlite tersambung dan siap digunakan untuk Phase 2.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">Gula Darah Terakhir</p>
          <p className="tabular-reading mt-2 text-2xl font-medium text-ink">
            {latestGlucose ? `${latestGlucose.valueMgDl} mg/dL` : "Belum ada data"}
          </p>
        </article>

        <article className="rounded-xl border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">Tensi Terakhir</p>
          <p className="tabular-reading mt-2 text-2xl font-medium text-ink">
            {latestBp ? `${latestBp.systolic}/${latestBp.diastolic} mmHg` : "Belum ada data"}
          </p>
        </article>

        <article className="rounded-xl border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">Berat Badan Terakhir</p>
          <p className="tabular-reading mt-2 text-2xl font-medium text-ink">
            {latestWeight ? `${latestWeight.weightKg} kg` : "Belum ada data"}
          </p>
        </article>

        <article className="rounded-xl border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">Lab Ginjal Terakhir</p>
          <p className="tabular-reading mt-2 text-xl font-medium text-ink">
            {latestKidneyLab
              ? `Cr ${latestKidneyLab.creatinine ?? "-"} / K ${latestKidneyLab.potassium ?? "-"} / Hb ${latestKidneyLab.hemoglobin ?? "-"}`
              : "Belum ada data"}
          </p>
        </article>
      </div>
    </section>
  );
}
