import { SourceBadge } from "@/components/ui/SourceBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { BloodPressureLog, TargetOverrides } from "@/db/schema";
import { evaluateBpStatus } from "@/lib/clinical-status";
import { formatDateTimeId } from "@/lib/formatters";

interface BpSummaryCardProps {
  log: BloodPressureLog | null;
  targetOverrides?: TargetOverrides | null;
}

export function BpSummaryCard({ log, targetOverrides }: BpSummaryCardProps) {
  const status = log
    ? evaluateBpStatus(log.systolic, log.diastolic, targetOverrides)
    : null;

  return (
    <article className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-ink-muted">Tekanan Darah</p>
        {status ? <StatusBadge level={status.level} label={status.label} /> : null}
      </div>
      {log ? (
        <>
          <div>
            <p className="tabular-reading text-3xl font-medium text-ink">
              {log.systolic}/{log.diastolic}{" "}
              <span className="text-sm text-ink-muted">mmHg</span>
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {log.pulse ? `Nadi ${log.pulse} bpm` : "Nadi tidak dicatat"}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
            <SourceBadge sourceType={log.sourceType} facilityName={log.facilityName} />
            <span>{formatDateTimeId(log.recordedAt)}</span>
          </div>
        </>
      ) : (
        <p className="text-sm text-ink-muted">Belum ada catatan tensi.</p>
      )}
    </article>
  );
}
