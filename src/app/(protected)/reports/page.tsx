import { AveragesSummaryGrid } from "@/components/reports/AveragesSummaryGrid";
import { BpTrendChart } from "@/components/reports/BpTrendChart";
import { GlucoseTrendChart } from "@/components/reports/GlucoseTrendChart";
import { KidneyLabTable } from "@/components/reports/KidneyLabTable";
import { PeriodSelector } from "@/components/reports/PeriodSelector";
import { ShareSummaryButton } from "@/components/reports/ShareSummaryButton";
import { WeightTrendChart } from "@/components/reports/WeightTrendChart";
import { getReportSeries } from "@/db/queries/report-queries";
import type { HealthModule } from "@/db/schema";
import { resolveActivePatient } from "@/lib/active-patient";
import {
  GLUCOSE_CONTEXT_LABELS,
  formatChartLabelId,
  formatShortDateId,
} from "@/lib/formatters";
import {
  PERIOD_LABELS,
  getPeriodStartDate,
  parseReportPeriod,
} from "@/lib/report-metrics";
import { buildWhatsAppSummary } from "@/lib/whatsapp-summary";

export const dynamic = "force-dynamic";

interface ReportsPageProps {
  searchParams: Promise<{ period?: string }>;
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const params = await searchParams;
  const period = parseReportPeriod(params.period);
  const periodLabel = PERIOD_LABELS[period];
  const { activePatient } = await resolveActivePatient();

  if (!activePatient) {
    return (
      <section className="rounded-xl border border-line bg-surface p-6">
        <h1 className="text-xl font-semibold text-ink">Belum ada profil keluarga</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Tambahkan profil keluarga terlebih dahulu untuk membuka Mode Dokter.
        </p>
      </section>
    );
  }

  const series = await getReportSeries(activePatient.id, getPeriodStartDate(period));
  const show = (mod: HealthModule) =>
    activePatient.enabledModules.length === 0 || activePatient.enabledModules.includes(mod);

  const glucosePoints = series.glucose.map((log) => ({
    label: formatChartLabelId(log.recordedAt),
    value: log.valueMgDl,
    contextLabel: GLUCOSE_CONTEXT_LABELS[log.readingContext],
  }));

  const bpPoints = series.bp.map((log) => ({
    label: formatChartLabelId(log.recordedAt),
    systolic: log.systolic,
    diastolic: log.diastolic,
  }));

  const weightPoints = series.weight.map((log) => ({
    label: formatShortDateId(log.recordedAt),
    weight: Number(log.weightKg),
  }));

  const summaryText = buildWhatsAppSummary(activePatient.name, periodLabel, series);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Mode Dokter: {activePatient.name}
          </h1>
          <p className="text-sm text-ink-muted">
            Ringkasan rata-rata, tren grafik, dan perbandingan hasil lab siap ditunjukkan saat kontrol.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ShareSummaryButton summaryText={summaryText} />
          <a
            href="/api/export/csv?scope=active"
            className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-ink hover:bg-muted"
          >
            Unduh CSV
          </a>
        </div>
      </header>

      <PeriodSelector period={period} />

      <AveragesSummaryGrid
        series={series}
        enabledModules={activePatient.enabledModules}
        periodLabel={periodLabel}
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {show("glucose") ? (
          <GlucoseTrendChart data={glucosePoints} periodLabel={periodLabel} />
        ) : null}
        {show("bp") ? (
          <BpTrendChart data={bpPoints} periodLabel={periodLabel} />
        ) : null}
        {show("weight") ? (
          <WeightTrendChart data={weightPoints} periodLabel={periodLabel} />
        ) : null}
      </div>

      {show("kidney") ? (
        <KidneyLabTable
          visits={series.kidneyVisits}
          targetOverrides={activePatient.targetOverrides}
        />
      ) : null}
    </div>
  );
}
