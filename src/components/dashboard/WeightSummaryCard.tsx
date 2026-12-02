import { SourceBadge } from "@/components/ui/SourceBadge";
import type { WeightLog } from "@/db/schema";
import { formatDelta } from "@/lib/clinical-status";
import { EDEMA_LABELS, formatShortDateId } from "@/lib/formatters";

interface WeightSummaryCardProps {
  log: WeightLog | null;
  previousLog: WeightLog | null;
}

export function WeightSummaryCard({ log, previousLog }: WeightSummaryCardProps) {
  const delta = formatDelta(log?.weightKg, previousLog?.weightKg, 1);

  return (
    <article className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-ink-muted">Berat Badan</p>
        {delta ? (
          <span className="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-xs text-ink">
            {delta} kg
          </span>
        ) : null}
      </div>
      {log ? (
        <>
          <div>
            <p className="tabular-reading text-3xl font-medium text-ink">
              {Number(log.weightKg).toFixed(1)}{" "}
              <span className="text-sm text-ink-muted">kg</span>
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Bengkak: {EDEMA_LABELS[log.edemaLevel]}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
            <SourceBadge sourceType={log.sourceType} facilityName={log.facilityName} />
            <span>{formatShortDateId(log.recordedAt)}</span>
          </div>
        </>
      ) : (
        <p className="text-sm text-ink-muted">Belum ada catatan berat badan.</p>
      )}
    </article>
  );
}
