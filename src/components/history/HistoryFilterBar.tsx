import { ActionLink } from "@/components/ui/ActionLink";
import type { HistoryCategory, SourceFilter } from "@/db/queries/history-queries";
import type { HealthModule } from "@/db/schema";

interface HistoryFilterBarProps {
  category: HistoryCategory;
  source: SourceFilter;
  enabledModules: HealthModule[];
}

const CATEGORY_LABELS: Record<HistoryCategory, string> = {
  all: "Semua",
  glucose: "Gula Darah",
  bp: "Tensi",
  weight: "Berat Badan",
  kidney: "Lab Ginjal",
};

const SOURCE_OPTIONS: { value: SourceFilter; label: string }[] = [
  { value: "all", label: "Semua Lokasi" },
  { value: "home", label: "Mandiri (Rumah)" },
  { value: "clinic", label: "RS / Dokter" },
];

function buildHref(category: HistoryCategory, source: SourceFilter): string {
  const params = new URLSearchParams();
  if (category !== "all") params.set("category", category);
  if (source !== "all") params.set("source", source);
  const query = params.toString();
  return query ? `/history?${query}` : "/history";
}

export function HistoryFilterBar({
  category,
  source,
  enabledModules,
}: HistoryFilterBarProps) {
  const activeModules: HealthModule[] =
    enabledModules.length > 0 ? enabledModules : ["glucose", "bp", "weight", "kidney"];
  const categories: HistoryCategory[] = ["all", ...activeModules];

  return (
    <section aria-label="Filter riwayat" className="space-y-3 rounded-xl border border-line bg-surface p-4">
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-ink-muted">Kategori</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => {
            const active = item === category;
            return (
              <ActionLink
                key={item}
                href={buildHref(item, source)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-full border px-3.5 text-xs font-semibold ${
                  active
                    ? "border-accent bg-accent text-accent-ink"
                    : "border-line bg-canvas text-ink hover:bg-muted active:bg-muted"
                }`}
              >
                {CATEGORY_LABELS[item]}
              </ActionLink>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5 border-t border-line pt-3">
        <p className="text-xs font-medium text-ink-muted">Sumber Pemeriksaan</p>
        <div className="flex flex-wrap gap-2">
          {SOURCE_OPTIONS.map((item) => {
            const active = item.value === source;
            return (
              <ActionLink
                key={item.value}
                href={buildHref(category, item.value)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-full border px-3.5 text-xs font-semibold ${
                  active
                    ? "border-accent bg-accent text-accent-ink"
                    : "border-line bg-canvas text-ink hover:bg-muted active:bg-muted"
                }`}
              >
                {item.label}
              </ActionLink>
            );
          })}
        </div>
      </div>
    </section>
  );
}
