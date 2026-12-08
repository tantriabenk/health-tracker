import { ActionLink } from "@/components/ui/ActionLink";
import type { HistoryEntry } from "@/db/queries/history-queries";
import type { TargetOverrides } from "@/db/schema";
import { formatDateKey, formatDayHeadingId } from "@/lib/formatters";
import { HistoryItemCard } from "./HistoryItemCard";

interface HistoryFeedProps {
  entries: HistoryEntry[];
  hasActiveFilter: boolean;
  targetOverrides?: TargetOverrides | null;
}

export function HistoryFeed({
  entries,
  hasActiveFilter,
  targetOverrides,
}: HistoryFeedProps) {
  if (entries.length === 0) {
    return (
      <section className="rounded-xl border border-line bg-surface p-6 text-center">
        <h2 className="text-base font-semibold text-ink">
          {hasActiveFilter
            ? "Tidak ada catatan yang cocok dengan filter"
            : "Belum ada riwayat pemeriksaan"}
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted">
          {hasActiveFilter
            ? "Coba pilih kategori atau sumber pemeriksaan lain untuk melihat catatan tersimpan."
            : "Mulai catat hasil gula darah, tensi, berat badan, atau lab ginjal agar riwayat tercatat rapi."}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {hasActiveFilter ? (
            <ActionLink
              href="/history"
              className="inline-flex h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-muted active:bg-muted"
            >
              Reset Filter
            </ActionLink>
          ) : null}
          <ActionLink
            href="/log/glucose"
            className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
          >
            + Catat Pemeriksaan Baru
          </ActionLink>
        </div>
      </section>
    );
  }

  const grouped = new Map<string, { heading: string; items: HistoryEntry[] }>();
  for (const entry of entries) {
    const key = formatDateKey(entry.log.recordedAt);
    const bucket = grouped.get(key);
    if (bucket) {
      bucket.items.push(entry);
    } else {
      grouped.set(key, {
        heading: formatDayHeadingId(entry.log.recordedAt),
        items: [entry],
      });
    }
  }

  return (
    <div className="space-y-6">
      {Array.from(grouped.entries()).map(([key, group]) => (
        <section key={key} aria-label={group.heading} className="space-y-3">
          <h2 className="text-sm font-semibold text-ink-muted">{group.heading}</h2>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {group.items.map((entry) => (
              <HistoryItemCard
                key={`${entry.kind}-${entry.log.id}`}
                entry={entry}
                targetOverrides={targetOverrides}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
