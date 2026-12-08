import type { Metadata } from "next";
import { VitalsOverviewGrid } from "@/components/dashboard/VitalsOverviewGrid";
import { ActionLink } from "@/components/ui/ActionLink";
import { HistoryItemCard } from "@/components/history/HistoryItemCard";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { AveragesSummaryGrid } from "@/components/reports/AveragesSummaryGrid";
import { BpTrendChart } from "@/components/reports/BpTrendChart";
import { GlucoseTrendChart } from "@/components/reports/GlucoseTrendChart";
import { KidneyLabTable } from "@/components/reports/KidneyLabTable";
import { PeriodSelector } from "@/components/reports/PeriodSelector";
import { WeightTrendChart } from "@/components/reports/WeightTrendChart";
import { getLatestVitalsSnapshot } from "@/db/queries/dashboard-queries";
import {
  getHistoryEntries,
  type HistoryCategory,
  type HistoryEntry,
} from "@/db/queries/history-queries";
import { getSharedPatient } from "@/db/queries/patient-queries";
import { getReportSeries } from "@/db/queries/report-queries";
import type { HealthModule } from "@/db/schema";
import {
  GLUCOSE_CONTEXT_LABELS,
  formatChartLabelId,
  formatDateKey,
  formatDayHeadingId,
  formatShortDateId,
  getInitials,
} from "@/lib/formatters";
import {
  PERIOD_LABELS,
  getPeriodStartDate,
  parseReportPeriod,
} from "@/lib/report-metrics";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Laporan Kesehatan Bersama",
  robots: {
    index: false,
    follow: false,
  },
};

const CATEGORY_LABELS: Record<HistoryCategory, string> = {
  all: "Semua",
  glucose: "Gula Darah",
  bp: "Tensi & Nadi",
  weight: "Berat Badan",
  kidney: "Lab Ginjal",
};

function parseCategory(raw: string | undefined, enabledModules: HealthModule[]): HistoryCategory {
  if (raw === "glucose" || raw === "bp" || raw === "weight" || raw === "kidney") {
    if (enabledModules.length === 0 || enabledModules.includes(raw)) {
      return raw;
    }
  }
  return "all";
}

function groupEntriesByDay(entries: HistoryEntry[]) {
  const groups: { key: string; label: string; items: HistoryEntry[] }[] = [];
  const byKey = new Map<string, { key: string; label: string; items: HistoryEntry[] }>();

  for (const entry of entries) {
    const key = formatDateKey(entry.log.recordedAt);
    let group = byKey.get(key);
    if (!group) {
      group = {
        key,
        label: formatDayHeadingId(entry.log.recordedAt),
        items: [],
      };
      byKey.set(key, group);
      groups.push(group);
    }
    group.items.push(entry);
  }

  return groups;
}

interface SharePageProps {
  searchParams: Promise<{
    profile?: string;
    key?: string;
    period?: string;
    category?: string;
  }>;
}

export default async function SharePage({ searchParams }: SharePageProps) {
  const params = await searchParams;
  const patient = await getSharedPatient(params.profile, params.key);

  if (!patient) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
        <section className="w-full max-w-md space-y-5 rounded-2xl border border-line bg-surface p-6 text-center shadow-sm sm:p-8">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold"
            style={{
              backgroundColor: "var(--status-warning-bg)",
              color: "var(--status-warning-text)",
            }}
            aria-hidden="true"
          >
            !
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Peringatan Akses
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-ink">
              Tautan Berbagi Tidak Aktif atau Tidak Valid
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              Akses berbagi untuk profil ini sedang dinonaktifkan oleh pemilik catatan, atau
              tautan yang Anda buka sudah diperbarui / tidak lengkap.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-canvas p-4 text-left text-xs leading-relaxed text-ink-muted">
            Silakan hubungi pemilik catatan kesehatan untuk mengaktifkan fitur{" "}
            <strong className="text-ink">Link Berbagi</strong> di halaman Pengaturan atau
            mengirimkan tautan terbaru.
          </div>

          <div className="pt-1">
            <ActionLink
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-muted active:bg-muted"
            >
              Pemilik catatan? Masuk ke aplikasi
            </ActionLink>
          </div>
        </section>
      </main>
    );
  }

  const period = parseReportPeriod(params.period);
  const periodLabel = PERIOD_LABELS[period];
  const category = parseCategory(params.category, patient.enabledModules);

  const [snapshot, series, historyEntries] = await Promise.all([
    getLatestVitalsSnapshot(patient.id),
    getReportSeries(patient.id, getPeriodStartDate(period)),
    getHistoryEntries(patient.id, category, "all"),
  ]);

  const enabledModules: HealthModule[] =
    patient.enabledModules.length > 0
      ? patient.enabledModules
      : ["glucose", "bp", "weight", "kidney"];
  const show = (mod: HealthModule) => enabledModules.includes(mod);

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

  const groupedHistory = groupEntriesByDay(historyEntries);
  const categoryOptions: HistoryCategory[] = ["all", ...enabledModules];

  const buildCategoryHref = (nextCategory: HistoryCategory) => {
    const query = new URLSearchParams();
    if (params.profile) query.set("profile", params.profile);
    if (params.key) query.set("key", params.key);
    query.set("period", period);
    if (nextCategory !== "all") query.set("category", nextCategory);
    return `/share?${query.toString()}`;
  };

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-sm font-semibold text-accent-ink">
              {getInitials(patient.name)}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Catatan Kesehatan: {patient.name}
                </h1>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: "var(--status-normal-bg)",
                    color: "var(--status-normal-text)",
                  }}
                >
                  Hanya Baca
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                {[
                  patient.relationship,
                  patient.birthYear ? `Lahir ${patient.birthYear}` : null,
                  "Tautan berbagi keluarga",
                ]
                  .filter(Boolean)
                  .join(" | ")}
              </p>
            </div>
          </div>

          <ThemeToggle compact />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
        <VitalsOverviewGrid
          enabledModules={patient.enabledModules}
          targetOverrides={patient.targetOverrides}
          latestGlucose={snapshot.latestGlucose}
          latestBp={snapshot.latestBp}
          latestKidneyLab={snapshot.latestKidneyLab}
          previousKidneyLab={snapshot.previousKidneyLab}
          latestWeight={snapshot.latestWeight}
          previousWeight={snapshot.previousWeight}
        />

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">Ringkasan & Grafik Tren</h2>
              <p className="text-xs text-ink-muted">
                Rata-rata pemeriksaan dan grafik perkembangan pada periode terpilih.
              </p>
            </div>
            <PeriodSelector
              period={period}
              basePath="/share"
              extraParams={{
                profile: params.profile,
                key: params.key,
                category: category !== "all" ? category : undefined,
              }}
            />
          </div>

          <AveragesSummaryGrid
            series={series}
            enabledModules={patient.enabledModules}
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
              targetOverrides={patient.targetOverrides}
            />
          ) : null}
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">Semua Riwayat Pemeriksaan</h2>
              <p className="text-xs text-ink-muted">
                Menampilkan {historyEntries.length} catatan terbaru untuk {patient.name}.
              </p>
            </div>
            <nav aria-label="Filter kategori riwayat" className="flex flex-wrap gap-2">
              {categoryOptions.map((cat) => {
                const active = cat === category;
                return (
                  <ActionLink
                    key={cat}
                    href={buildCategoryHref(cat)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-semibold ${
                      active
                        ? "border-accent bg-accent text-accent-ink"
                        : "border-line bg-surface text-ink hover:bg-muted active:bg-muted"
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </ActionLink>
                );
              })}
            </nav>
          </div>

          {groupedHistory.length === 0 ? (
            <div className="rounded-xl border border-line bg-surface p-6 text-center text-sm text-ink-muted">
              Belum ada data pemeriksaan untuk kategori ini.
            </div>
          ) : (
            <div className="space-y-5">
              {groupedHistory.map((group) => (
                <div key={group.key} className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    {group.label}
                  </h3>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {group.items.map((entry) => (
                      <HistoryItemCard
                        key={`${entry.kind}-${entry.log.id}`}
                        entry={entry}
                        targetOverrides={patient.targetOverrides}
                        compact
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
