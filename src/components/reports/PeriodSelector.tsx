import { ActionLink } from "@/components/ui/ActionLink";
import type { ReportPeriod } from "@/lib/report-metrics";

const OPTIONS: { value: ReportPeriod; label: string }[] = [
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
  { value: "90d", label: "90 Hari" },
  { value: "all", label: "Semua" },
];

interface PeriodSelectorProps {
  period: ReportPeriod;
  basePath?: string;
  extraParams?: Record<string, string | undefined>;
}

export function PeriodSelector({
  period,
  basePath = "/reports",
  extraParams,
}: PeriodSelectorProps) {
  return (
    <nav aria-label="Pilih periode laporan" className="flex flex-wrap gap-2">
      {OPTIONS.map((option) => {
        const active = option.value === period;
        const query = new URLSearchParams();
        if (extraParams) {
          for (const [k, v] of Object.entries(extraParams)) {
            if (v) query.set(k, v);
          }
        }
        query.set("period", option.value);

        return (
          <ActionLink
            key={option.value}
            href={`${basePath}?${query.toString()}`}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 items-center rounded-full border px-4 text-xs font-semibold ${
              active
                ? "border-accent bg-accent text-accent-ink"
                : "border-line bg-surface text-ink hover:bg-muted active:bg-muted"
            }`}
          >
            {option.label}
          </ActionLink>
        );
      })}
    </nav>
  );
}
