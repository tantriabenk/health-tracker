import { HistoryFeed } from "@/components/history/HistoryFeed";
import { HistoryFilterBar } from "@/components/history/HistoryFilterBar";
import {
  getHistoryEntries,
  type HistoryCategory,
  type SourceFilter,
} from "@/db/queries/history-queries";
import { resolveActivePatient } from "@/lib/active-patient";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES = new Set<HistoryCategory>(["all", "glucose", "bp", "weight", "kidney"]);
const VALID_SOURCES = new Set<SourceFilter>(["all", "home", "clinic"]);

interface HistoryPageProps {
  searchParams: Promise<{ category?: string; source?: string; updated?: string }>;
}

export default async function HistoryPage({ searchParams }: HistoryPageProps) {
  const params = await searchParams;
  const category: HistoryCategory = VALID_CATEGORIES.has(params.category as HistoryCategory)
    ? (params.category as HistoryCategory)
    : "all";
  const source: SourceFilter = VALID_SOURCES.has(params.source as SourceFilter)
    ? (params.source as SourceFilter)
    : "all";

  const { activePatient } = await resolveActivePatient();

  if (!activePatient) {
    return (
      <section className="rounded-xl border border-line bg-surface p-6">
        <h1 className="text-xl font-semibold text-ink">Belum ada profil keluarga</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Tambahkan profil keluarga terlebih dahulu untuk melihat riwayat pemeriksaan.
        </p>
      </section>
    );
  }

  const entries = await getHistoryEntries(activePatient.id, category, source);

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Riwayat Pemeriksaan {activePatient.name}
        </h1>
        <p className="text-sm text-ink-muted">
          Menampilkan {entries.length} catatan terbaru, urut dari waktu pemeriksaan terakhir.
        </p>
      </header>

      {params.updated === "1" ? (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 px-4 py-3 text-sm font-medium"
          style={{
            backgroundColor: "var(--status-normal-bg)",
            color: "var(--status-normal-text)",
          }}
        >
          Perubahan catatan berhasil disimpan.
        </div>
      ) : null}

      <HistoryFilterBar
        category={category}
        source={source}
        enabledModules={activePatient.enabledModules}
      />

      <HistoryFeed
        entries={entries}
        hasActiveFilter={category !== "all" || source !== "all"}
        targetOverrides={activePatient.targetOverrides}
      />
    </div>
  );
}
