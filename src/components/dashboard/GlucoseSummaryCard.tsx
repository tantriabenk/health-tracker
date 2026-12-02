import { SourceBadge } from "@/components/ui/SourceBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { BloodGlucoseLog, TargetOverrides } from "@/db/schema";
import { evaluateGlucoseStatus } from "@/lib/clinical-status";
import { GLUCOSE_CONTEXT_LABELS, formatDateTimeId } from "@/lib/formatters";

interface GlucoseSummaryCardProps {
  log: BloodGlucoseLog | null;
  targetOverrides?: TargetOverrides | null;
}

export function GlucoseSummaryCard({ log, targetOverrides }: GlucoseSummaryCardProps) {
  const status = log
    ? evaluateGlucoseStatus(log.valueMgDl, log.readingContext, targetOverrides)
    : null;

  return (
    <article className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-ink-muted">Gula Darah</p>
        {status ? <StatusBadge level={status.level} label={status.label} /> : null}
      </div>
      {log ? (
        <>
          <div>
            <p className="tabular-reading text-3xl font-medium text-ink">
              {log.valueMgDl} <span className="text-sm text-ink-muted">mg/dL</span>
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {GLUCOSE_CONTEXT_LABELS[log.readingContext]}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
            <SourceBadge sourceType={log.sourceType} facilityName={log.facilityName} />
            <span>{formatDateTimeId(log.recordedAt)}</span>
          </div>
        </>
      ) : (
        <p className="text-sm text-ink-muted">Belum ada catatan gula darah.</p>
      )}
    </article>
  );
}
