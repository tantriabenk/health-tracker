import type { ReportSeries } from "@/db/queries/report-queries";
import type { HealthModule } from "@/db/schema";
import {
  computeBpSummary,
  computeGlucoseSummary,
  computeWeightSummary,
} from "@/lib/report-metrics";

interface AveragesSummaryGridProps {
  series: ReportSeries;
  enabledModules: HealthModule[];
  periodLabel: string;
}

export function AveragesSummaryGrid({
  series,
  enabledModules,
  periodLabel,
}: AveragesSummaryGridProps) {
  const show = (mod: HealthModule) =>
    enabledModules.length === 0 || enabledModules.includes(mod);

  const glucose = computeGlucoseSummary(series.glucose);
  const bp = computeBpSummary(series.bp);
  const weight = computeWeightSummary(series.weight);

  return (
    <section aria-label={`Ringkasan statistik ${periodLabel}`} className="space-y-3">
      {weight.rapidGainWarning ? (
        <div
          role="status"
          className="rounded-xl border border-amber-300 px-4 py-3 text-sm font-medium"
          style={{
            backgroundColor: "var(--status-warning-bg)",
            color: "var(--status-warning-text)",
          }}
        >
          Kenaikan berat cepat (&gt;= 1.5 kg dalam 5 hari): perhatikan kemungkinan retensi cairan atau bengkak.
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {show("glucose") ? (
          <article className="rounded-xl border border-line bg-surface p-5">
            <p className="text-xs font-medium text-ink-muted">Rata-rata Gula ({periodLabel})</p>
            <div className="mt-2 space-y-1">
              <p className="tabular-reading text-xl font-medium text-ink">
                Puasa: {glucose.avgFasting !== null ? `${glucose.avgFasting} mg/dL` : "-"}
              </p>
              <p className="tabular-reading text-sm text-ink-muted">
                Setelah Makan: {glucose.avgPostMeal !== null ? `${glucose.avgPostMeal} mg/dL` : "-"}
              </p>
            </div>
            <p className="mt-3 border-t border-line pt-2.5 text-xs text-ink-muted">
              {glucose.count > 0
                ? `Rentang ${glucose.min} - ${glucose.max} mg/dL (${glucose.count} cek)`
                : "Belum ada data pada periode ini"}
            </p>
          </article>
        ) : null}

        {show("bp") ? (
          <article className="rounded-xl border border-line bg-surface p-5">
            <p className="text-xs font-medium text-ink-muted">Rata-rata Tensi ({periodLabel})</p>
            <p className="tabular-reading mt-2 text-2xl font-medium text-ink">
              {bp.avgSys !== null && bp.avgDia !== null
                ? `${bp.avgSys}/${bp.avgDia} mmHg`
                : "-"}
            </p>
            <p className="mt-3 border-t border-line pt-2.5 text-xs text-ink-muted">
              {bp.count > 0 ? `Dari ${bp.count} kali pengukuran` : "Belum ada data pada periode ini"}
            </p>
          </article>
        ) : null}

        {show("bp") ? (
          <article className="rounded-xl border border-line bg-surface p-5">
            <p className="text-xs font-medium text-ink-muted">Perbandingan Tensi Pagi vs Malam</p>
            <div className="mt-2 space-y-1">
              <p className="tabular-reading text-base font-medium text-ink">
                Pagi: {bp.morningSys !== null ? `${bp.morningSys}/${bp.morningDia}` : "-"}
              </p>
              <p className="tabular-reading text-base font-medium text-ink">
                Sore/Malam: {bp.eveningSys !== null ? `${bp.eveningSys}/${bp.eveningDia}` : "-"}
              </p>
            </div>
            <p className="mt-3 border-t border-line pt-2.5 text-xs text-ink-muted">
              Pagi (04:00-11:59) vs Sore/Malam (16:00+)
            </p>
          </article>
        ) : null}

        {show("weight") ? (
          <article className="rounded-xl border border-line bg-surface p-5">
            <p className="text-xs font-medium text-ink-muted">Perubahan Berat ({periodLabel})</p>
            <p className="tabular-reading mt-2 text-2xl font-medium text-ink">
              {weight.latest !== null ? `${weight.latest.toFixed(1)} kg` : "-"}
            </p>
            <p className="mt-3 border-t border-line pt-2.5 text-xs text-ink-muted">
              {weight.delta !== null
                ? `Selisih periode: ${weight.delta > 0 ? "+" : ""}${weight.delta} kg (${weight.count} cek)`
                : weight.count === 1
                  ? "Baru 1 kali timbang pada periode ini"
                  : "Belum ada data pada periode ini"}
            </p>
          </article>
        ) : null}
      </div>
    </section>
  );
}
