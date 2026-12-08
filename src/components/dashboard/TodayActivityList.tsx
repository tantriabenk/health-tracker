import { HistoryItemCard } from "@/components/history/HistoryItemCard";
import { ActionLink } from "@/components/ui/ActionLink";
import type { HistoryEntry } from "@/db/queries/history-queries";
import type { TargetOverrides } from "@/db/schema";
import { formatDateKey } from "@/lib/formatters";

interface TodayActivityListProps {
  recentEntries: HistoryEntry[];
  targetOverrides?: TargetOverrides | null;
}

export function TodayActivityList({
  recentEntries,
  targetOverrides,
}: TodayActivityListProps) {
  const todayKey = formatDateKey(new Date());
  const todayEntries = recentEntries.filter(
    (entry) => formatDateKey(entry.log.recordedAt) === todayKey
  );
  const displayed = todayEntries.length > 0 ? todayEntries : recentEntries.slice(0, 4);
  const heading =
    todayEntries.length > 0
      ? `Catatan Hari Ini (${todayEntries.length})`
      : "Catatan Terbaru";

  return (
    <section aria-label={heading} className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink-muted">{heading}</h2>
        <ActionLink
          href="/history"
          className="inline-flex min-h-9 items-center rounded-md px-1.5 text-xs font-semibold text-accent underline-offset-4 hover:underline active:bg-muted"
        >
          Lihat Semua Riwayat
        </ActionLink>
      </div>

      {displayed.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface p-5 text-sm text-ink-muted">
          Belum ada catatan pemeriksaan hari ini. Gunakan tombol Pencatatan Cepat di atas untuk mulai mencatat.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {displayed.map((entry) => (
            <HistoryItemCard
              key={`${entry.kind}-${entry.log.id}`}
              entry={entry}
              targetOverrides={targetOverrides}
              compact
            />
          ))}
        </div>
      )}
    </section>
  );
}
