import Link from "next/link";
import type { ReportPeriod } from "@/lib/report-metrics";

const OPTIONS: { value: ReportPeriod; label: string }[] = [
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
  { value: "90d", label: "90 Hari" },
  { value: "all", label: "Semua" },
];

interface PeriodSelectorProps {
  period: ReportPeriod;
}

export function PeriodSelector({ period }: PeriodSelectorProps) {
  return (
    <nav aria-label="Pilih periode laporan" className="flex flex-wrap gap-2">
      {OPTIONS.map((option) => {
        const active = option.value === period;
        return (
          <Link
            key={option.value}
            href={`/reports?period=${option.value}`}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 items-center rounded-full border px-4 text-xs font-semibold transition-colors ${
              active
                ? "border-accent bg-accent text-accent-ink"
                : "border-line bg-surface text-ink hover:bg-muted"
            }`}
          >
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}
